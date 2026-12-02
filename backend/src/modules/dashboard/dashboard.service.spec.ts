import {
  Prisma,
  StatusFaturaEnum,
  StatusVendaEnum,
} from '../../generated/prisma/client';
import type { PrismaService } from '../../prisma/prisma.service';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  const prisma = {
    venda: { aggregate: jest.fn(), findMany: jest.fn() },
    produto: { aggregate: jest.fn(), findMany: jest.fn() },
    $transaction: jest.fn((queries: unknown[]) => Promise.all(queries)),
  };
  const dashboard = new DashboardService(prisma as unknown as PrismaService);

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.venda.aggregate.mockReset();
    prisma.venda.aggregate
      .mockReturnValue({ _sum: { total: null } })
      .mockReturnValueOnce({ _sum: { total: null }, _count: { _all: 0 } });
    prisma.produto.aggregate.mockReturnValue({ _sum: { estoqueAtual: null } });
    prisma.produto.findMany.mockReturnValue([]);
    prisma.venda.findMany.mockReturnValue([]);
  });

  it('uses store dates across a UTC day and year rollover', async () => {
    await dashboard.getStats(new Date('2026-01-01T03:59:59.999Z'));
    expect(prisma.venda.aggregate).toHaveBeenNthCalledWith(1, {
      where: {
        status: { not: StatusVendaEnum.CANCELADA },
        dataVenda: {
          gte: new Date('2025-12-31T04:00:00.000Z'),
          lt: new Date('2026-01-01T04:00:00.000Z'),
        },
      },
      _sum: { total: true },
      _count: { _all: true },
    });
    expect(prisma.venda.aggregate).toHaveBeenNthCalledWith(2, {
      where: {
        status: { not: StatusVendaEnum.CANCELADA },
        fatura: {
          statusFatura: StatusFaturaEnum.PAGA,
          dataPagamento: {
            gte: new Date('2025-12-01T04:00:00.000Z'),
            lt: new Date('2026-01-01T04:00:00.000Z'),
          },
        },
      },
      _sum: { total: true },
    });
    expect(prisma.venda.aggregate).toHaveBeenNthCalledWith(3, {
      where: {
        status: { not: StatusVendaEnum.CANCELADA },
        fatura: {
          statusFatura: StatusFaturaEnum.PAGA,
          dataPagamento: {
            gte: new Date('2025-11-01T04:00:00.000Z'),
            lt: new Date('2025-12-01T04:00:00.000Z'),
          },
        },
      },
      _sum: { total: true },
    });
  });

  it('returns zeros and unavailable metrics for an empty store', async () => {
    await expect(dashboard.getStats()).resolves.toEqual({
      stats: {
        vendasHoje: { valor: 0, quantidade: 0 },
        faturamentoMes: { valor: 0, crescimento: null },
        estoque: 0,
        lucro: null,
        ticketMedio: 0,
      },
      produtosRecentes: [],
      vendasRecentes: [],
    });
  });

  it('calculates totals for eligible records and returns minimal recent rows', async () => {
    const dataVenda = new Date('2026-01-01T04:00:00.000Z');
    prisma.venda.aggregate
      .mockReset()
      .mockReturnValueOnce({
        _sum: { total: new Prisma.Decimal('11.00') },
        _count: { _all: 3 },
      })
      .mockReturnValueOnce({ _sum: { total: new Prisma.Decimal('65.10') } })
      .mockReturnValueOnce({ _sum: { total: new Prisma.Decimal('84.00') } });
    prisma.produto.aggregate.mockReturnValue({ _sum: { estoqueAtual: 7 } });
    prisma.produto.findMany.mockReturnValue([
      {
        id: 'p',
        nome: 'Produto',
        estoqueAtual: 7,
        precoVenda: new Prisma.Decimal('4.50'),
      },
    ]);
    prisma.venda.findMany.mockReturnValue([
      {
        id: 'v',
        numeroVenda: '01',
        total: new Prisma.Decimal('4.50'),
        dataVenda,
        status: StatusVendaEnum.CANCELADA,
      },
    ]);

    await expect(dashboard.getStats(dataVenda)).resolves.toEqual({
      stats: {
        vendasHoje: { valor: 11, quantidade: 3 },
        faturamentoMes: { valor: 65.1, crescimento: -22.5 },
        estoque: 7,
        lucro: null,
        ticketMedio: 3.67,
      },
      produtosRecentes: [
        { id: 'p', nome: 'Produto', estoqueAtual: 7, precoVenda: 4.5 },
      ],
      vendasRecentes: [
        {
          id: 'v',
          numeroVenda: '01',
          total: 4.5,
          dataVenda,
          status: StatusVendaEnum.CANCELADA,
        },
      ],
    });
    expect(prisma.produto.aggregate).toHaveBeenCalledWith({
      where: { deletadoEm: null },
      _sum: { estoqueAtual: true },
    });
    expect(prisma.produto.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { deletadoEm: null }, take: 5 }),
    );
    expect(prisma.venda.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 5 }),
    );
  });
});
