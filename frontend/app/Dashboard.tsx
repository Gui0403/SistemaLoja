"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart2, DollarSign, Package, Plus, ShoppingCart, TrendingUp } from "lucide-react";
import Link from "next/link";
import { DataTable } from "./components/Datatable";
import { PageLayout } from "./components/PageLayout";
import { QueryError } from "./components/QueryError";
import { StatCard } from "./components/StatCard";
import { formatCurrency, formatDate, formatNumber } from "./format";
import { apiErrorMessage, shouldRetryApiQuery } from "./services/api";
import { getDashboardStats } from "./services/dashboardService";

const saleStatuses: Record<string, string> = {
  PENDENTE: "Pendente",
  PROCESSANDO: "Processando",
  ENVIADA: "Enviada",
  ENTREGUE: "Entregue",
  CANCELADA: "Cancelada",
};

export default function DashboardPage() {
  const dashboard = useQuery({
    queryKey: ["dashboard-data"],
    queryFn: getDashboardStats,
    retry: shouldRetryApiQuery,
  });
  const stats = dashboard.data?.stats;
  const crescimento = stats?.faturamentoMes?.crescimento;
  const quantidade = stats?.vendasHoje?.quantidade;
  const products = Array.isArray(dashboard.data?.produtosRecentes) ? dashboard.data.produtosRecentes : undefined;
  const sales = Array.isArray(dashboard.data?.vendasRecentes) ? dashboard.data.vendasRecentes : undefined;

  return (
    <PageLayout title="Dashboard">
      {dashboard.isError && (
        <QueryError
          message={dashboard.data ? "Não foi possível atualizar o dashboard. Exibindo os últimos dados carregados." : apiErrorMessage(dashboard.error, "Não foi possível carregar o dashboard.")}
          retry={() => void dashboard.refetch()}
          isFetching={dashboard.isFetching}
        />
      )}

      <section aria-label="Indicadores" aria-busy={dashboard.isPending} className="mb-6 flex flex-wrap gap-4">
        <StatCard title="Vendas hoje" value={formatCurrency(stats?.vendasHoje?.valor)}
          subValue={typeof quantidade === "number" ? `${formatNumber(quantidade)} vendas` : undefined}
          icon={ShoppingCart} color="bg-blue-500" isLoading={dashboard.isPending} />
        <StatCard title="Faturamento do mês" value={formatCurrency(stats?.faturamentoMes?.valor)}
          subValue={typeof crescimento === "number" ? `${formatNumber(crescimento)}% vs. mês anterior` : crescimento === null ? "Sem base no mês anterior" : undefined}
          icon={TrendingUp} color="bg-emerald-500" isLoading={dashboard.isPending} />
        <StatCard title="Itens em estoque" value={formatNumber(stats?.estoque)}
          icon={Package} color="bg-purple-500" isLoading={dashboard.isPending} />
        <StatCard title="Lucro do mês" value={formatCurrency(stats?.lucro)}
          subValue={stats?.lucro === null ? "Custo histórico indisponível" : undefined}
          icon={DollarSign} color="bg-orange-500" isLoading={dashboard.isPending} />
        <StatCard title="Ticket médio" value={formatCurrency(stats?.ticketMedio)}
          icon={BarChart2} color="bg-sky-500" isLoading={dashboard.isPending} />
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <DataTable
          title="Produtos recentes"
          headers={["Código", "Produto", "Preço", "Estoque"]}
          actionButton={
            <Link href="/produtos/new" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
              <Plus size={16} aria-hidden="true" /> Novo produto
            </Link>
          }
        >
          {products?.length ? products.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.nome}</td>
              <td>{formatCurrency(product.precoVenda)}</td>
              <td>{formatNumber(product.estoqueAtual)}</td>
            </tr>
          )) : (
            <tr>
              <td colSpan={4} className="text-gray-600">
                {dashboard.isPending ? "Carregando produtos recentes…" : products ? "Nenhum produto recente." : "Produtos recentes indisponíveis."}
              </td>
            </tr>
          )}
        </DataTable>

        <DataTable title="Vendas recentes" headers={["Venda", "Data", "Total", "Status"]}>
          {sales?.length ? sales.map((sale) => (
            <tr key={sale.id}>
              <td>{sale.numeroVenda}</td>
              <td>{formatDate(sale.dataVenda)}</td>
              <td>{formatCurrency(sale.total)}</td>
              <td>{saleStatuses[sale.status] ?? sale.status}</td>
            </tr>
          )) : (
            <tr>
              <td colSpan={4} className="text-gray-600">
                {dashboard.isPending ? "Carregando vendas recentes…" : sales ? "Nenhuma venda recente." : "Vendas recentes indisponíveis."}
              </td>
            </tr>
          )}
        </DataTable>
      </div>
    </PageLayout>
  );
}
