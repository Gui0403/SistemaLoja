import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { randomUUID } from 'crypto';

import { PrismaService } from '../../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-venda.dto';

@Injectable()
export class SalesService {
  constructor(private readonly prisma: PrismaService) { }

  async create(dto: CreateSaleDto) {
    return await this.prisma.$transaction(async (tx) => {
      let subtotal = 0;

      const estoquePorProduto = new Map<
        string,
        { quantidade: number; nome: string }
      >();
      const itemsProcessados: Array<{
        produtoId: string;
        quantidade: number;
        precoUnitario: number;
      }> = [];

      // =========================
      // 1. VALIDAR ITENS
      // =========================
      for (const item of dto.items) {
        const produto = await tx.produto.findUnique({
          where: { id: item.produtoId },
        });

        if (!produto) {
          throw new NotFoundException(
            `Produto ${item.produtoId} não encontrado`,
          );
        }

        const quantidade =
          (estoquePorProduto.get(produto.id)?.quantidade ?? 0) + item.quantidade;
        if (produto.estoqueAtual < quantidade) {
          throw new BadRequestException(
            `Estoque insuficiente para ${produto.nome}`,
          );
        }

        estoquePorProduto.set(produto.id, { quantidade, nome: produto.nome });
        const precoUnitario = Number(produto.precoVenda);

        subtotal += precoUnitario * item.quantidade;

        itemsProcessados.push({
          produtoId: produto.id,
          quantidade: item.quantidade,
          precoUnitario,
        });
      }

      const estoqueOrdenado = [...estoquePorProduto.entries()].sort(
        ([idA], [idB]) => idA.localeCompare(idB),
      );
      for (const [produtoId, { quantidade, nome }] of estoqueOrdenado) {
        const { count } = await tx.produto.updateMany({
          where: { id: produtoId, estoqueAtual: { gte: quantidade } },
          data: {
            estoqueAtual: { decrement: quantidade },
            itensVendidos: { increment: quantidade },
          },
        });

        if (count === 0) {
          throw new BadRequestException(`Estoque insuficiente para ${nome}`);
        }
      }

      const total = subtotal;

      // =========================
      // 2. CRIAR VENDA
      // =========================
      const venda = await tx.venda.create({
        data: {
          numeroVenda: `VENDA-${randomUUID()}`,

          clienteId: dto.clienteId,
          usuarioId: dto.usuarioId,

          subtotal,
          total,

          formaPagamento: dto.formaPagamento,
          observacoes: dto.observacoes,

          itens: {
            create: itemsProcessados,
          },
        },

        include: {
          itens: true,
        },
      });

      // =========================
      // 3. CRIAR FATURA
      // =========================
      await tx.fatura.create({
        data: {
          vendaId: venda.id,
          numeroFatura: `FAT-${randomUUID()}`,
          statusFatura: 'EMITIDA',
        },
      });

      return venda;
    });
  }

  // =========================
  // LISTAR VENDAS
  // =========================
  async findAll() {
    return await this.prisma.venda.findMany({
      include: {
        cliente: true,
        usuario: { omit: { password: true } },
        itens: {
          include: {
            produto: true,
          },
        },
        fatura: true,
      },
      orderBy: {
        criadoEm: 'desc',
      },
    });
  }

  // =========================
  // BUSCAR UMA VENDA
  // =========================
  async findOne(id: string) {
    const sale = await this.prisma.venda.findUnique({
      where: { id },
      include: {
        cliente: true,
        usuario: { omit: { password: true } },
        itens: {
          include: {
            produto: true,
          },
        },
        fatura: true,
      },
    });

    if (!sale) {
      throw new NotFoundException('Venda não encontrada');
    }

    return sale;
  }
}