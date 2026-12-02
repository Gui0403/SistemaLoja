import { BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-venda.dto';
import { SalesService } from './vendas.service';

describe('SalesService stock updates', () => {
  const sale = { id: 'sale-id' };
  const dto: CreateSaleDto = {
    clienteId: 'customer-id',
    usuarioId: 'user-id',
    formaPagamento: 'PIX',
    items: [
      { produtoId: 'product-id', quantidade: 3 },
      { produtoId: 'product-id', quantidade: 2 },
    ],
  };
  const tx = {
    produto: {
      findUnique: jest.fn(),
      updateMany: jest.fn(),
    },
    venda: { create: jest.fn() },
    fatura: { create: jest.fn() },
  };
  const service = new SalesService({
    $transaction: (callback: (transaction: typeof tx) => Promise<unknown>) =>
      callback(tx),
  } as unknown as PrismaService);

  beforeEach(() => {
    jest.resetAllMocks();
    tx.produto.findUnique.mockResolvedValue({
      id: 'product-id',
      nome: 'Produto',
      estoqueAtual: 5,
      precoVenda: 20,
      precoCusto: 10,
    });
    tx.produto.updateMany.mockResolvedValue({ count: 1 });
    tx.venda.create.mockResolvedValue(sale);
  });

  it('decrements the total for a repeated product and preserves the sale items', async () => {
    await expect(service.create(dto)).resolves.toBe(sale);
    expect(tx.produto.updateMany).toHaveBeenCalledTimes(1);
    expect(tx.produto.updateMany).toHaveBeenCalledWith({
      where: { id: 'product-id', estoqueAtual: { gte: 5 } },
      data: { estoqueAtual: { decrement: 5 }, itensVendidos: { increment: 5 } },
    });
    expect(tx.venda.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          itens: {
            create: [
              { produtoId: 'product-id', quantidade: 3, precoUnitario: 20 },
              { produtoId: 'product-id', quantidade: 2, precoUnitario: 20 },
            ],
          },
        }),
      }),
    );
  });

  it('rejects a total above the available stock', async () => {
    await expect(
      service.create({
        ...dto,
        items: [...dto.items, { produtoId: 'product-id', quantidade: 1 }],
      }),
    ).rejects.toThrow(BadRequestException);
    expect(tx.produto.updateMany).not.toHaveBeenCalled();
    expect(tx.venda.create).not.toHaveBeenCalled();
  });

  it('rejects the sale when stock falls before the conditional update', async () => {
    tx.produto.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    expect(tx.venda.create).not.toHaveBeenCalled();
    expect(tx.fatura.create).not.toHaveBeenCalled();
  });
});
