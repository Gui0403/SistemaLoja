import { Injectable } from '@nestjs/common';
import {
  Prisma,
  StatusFaturaEnum,
  StatusVendaEnum,
} from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

const recentLimit = 5;
const storeCalendar = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Cuiaba',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZoneName: 'longOffset',
});

function storeOffset(instant: Date): string {
  return storeCalendar
    .formatToParts(instant)
    .find((part) => part.type === 'timeZoneName')!.value
    .replace('GMT', '');
}

function storeMidnight(year: number, month: number, day: number): Date {
  const nominalMidnight = new Date(Date.UTC(year, month - 1, day));
  const localDate = nominalMidnight.toISOString().slice(0, 10);
  const noonOffset = storeOffset(new Date(Date.UTC(year, month - 1, day, 12)));
  const midnight = new Date(`${localDate}T00:00:00${noonOffset}`);

  // A historical shift could skip midnight. In that case the offset before
  // the shift maps midnight to the first valid instant of the local day.
  return storeOffset(midnight) === noonOffset
    ? midnight
    : new Date(`${localDate}T00:00:00${storeOffset(nominalMidnight)}`);
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(now = new Date()) {
    const dateParts = storeCalendar.formatToParts(now);
    const year = Number(dateParts.find((part) => part.type === 'year')?.value);
    const month = Number(dateParts.find((part) => part.type === 'month')?.value);
    const day = Number(dateParts.find((part) => part.type === 'day')?.value);
    const today = storeMidnight(year, month, day);
    const tomorrow = storeMidnight(year, month, day + 1);
    const previousMonth = storeMidnight(year, month - 1, 1);
    const thisMonth = storeMidnight(year, month, 1);
    const nextMonth = storeMidnight(year, month + 1, 1);
    const validSale = { status: { not: StatusVendaEnum.CANCELADA } };
    const activeProduct = { deletadoEm: null };

    // Fatura carries the payment date and status. The associated sale carries
    // the amount, with at most one invoice per sale.
    const paidRevenue = (gte: Date, lt: Date) =>
      this.prisma.venda.aggregate({
        where: {
          ...validSale,
          fatura: {
            statusFatura: StatusFaturaEnum.PAGA,
            dataPagamento: { gte, lt },
          },
        },
        _sum: { total: true },
      });

    const [sales, revenue, priorRevenue, inventory, products, recentSales] =
      await this.prisma.$transaction(
        [
          this.prisma.venda.aggregate({
            where: { ...validSale, dataVenda: { gte: today, lt: tomorrow } },
            _sum: { total: true },
            _count: { _all: true },
          }),
          paidRevenue(thisMonth, nextMonth),
          paidRevenue(previousMonth, thisMonth),
          this.prisma.produto.aggregate({
            where: activeProduct,
            _sum: { estoqueAtual: true },
          }),
          this.prisma.produto.findMany({
            where: activeProduct,
            orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }],
            take: recentLimit,
            select: { id: true, nome: true, estoqueAtual: true, precoVenda: true },
          }),
          this.prisma.venda.findMany({
            orderBy: [{ dataVenda: 'desc' }, { id: 'desc' }],
            take: recentLimit,
            select: {
              id: true,
              numeroVenda: true,
              total: true,
              dataVenda: true,
              status: true,
            },
          }),
        ],
        { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
      );

    const salesTotal = sales._sum.total ?? new Prisma.Decimal(0);
    const salesCount = sales._count._all;
    const monthTotal = revenue._sum.total ?? new Prisma.Decimal(0);
    const priorTotal = priorRevenue._sum.total;

    return {
      stats: {
        vendasHoje: { valor: salesTotal.toNumber(), quantidade: salesCount },
        faturamentoMes: {
          valor: monthTotal.toNumber(),
          // Compare the calendar month in progress with the full previous month.
          crescimento:
            priorTotal && !priorTotal.isZero()
              ? monthTotal
                  .minus(priorTotal)
                  .div(priorTotal)
                  .times(100)
                  .toDecimalPlaces(2)
                  .toNumber()
              : null,
        },
        estoque: inventory._sum.estoqueAtual ?? 0,
        // ItemVenda stores the selling price. Product cost is mutable.
        lucro: null,
        ticketMedio: salesCount
          ? salesTotal.div(salesCount).toDecimalPlaces(2).toNumber()
          : 0,
      },
      produtosRecentes: products.map((product) => ({
        ...product,
        precoVenda: product.precoVenda.toNumber(),
      })),
      vendasRecentes: recentSales.map((sale) => ({
        ...sale,
        total: sale.total.toNumber(),
      })),
    };
  }
}
