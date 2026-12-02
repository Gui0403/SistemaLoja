"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import Link from "next/link";
import { DataTable } from "../components/Datatable";
import { PageLayout } from "../components/PageLayout";
import { QueryError } from "../components/QueryError";
import { formatCurrency, formatNumber } from "../format";
import { apiErrorMessage, shouldRetryApiQuery } from "../services/api";
import { getProducts, productsKey } from "../services/productsService";

export default function ProdutosPage() {
  const products = useQuery({ queryKey: productsKey, queryFn: getProducts, retry: shouldRetryApiQuery });
  const headers = ["Código", "Produto", "Preço de venda", "Estoque atual", "Estoque mínimo"];

  return (
    <PageLayout title="Produtos">
      {products.isError && (
        <QueryError
          message={products.data ? "Não foi possível atualizar os produtos. Exibindo a última lista carregada." : apiErrorMessage(products.error, "Não foi possível carregar os produtos.")}
          retry={() => void products.refetch()}
          isFetching={products.isFetching}
        />
      )}
      <DataTable
        title="Produtos cadastrados"
        headers={headers}
        actionButton={
          <Link href="/produtos/new" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <Plus size={16} aria-hidden="true" /> Novo produto
          </Link>
        }
      >
        {products.data?.length ? products.data.map((product) => (
          <tr key={product.id}>
            <td>{product.skuCode}</td>
            <td>{product.nome}</td>
            <td>{formatCurrency(product.precoVenda)}</td>
            <td>{formatNumber(product.estoqueAtual)}</td>
            <td>{formatNumber(product.estoqueMinimo)}</td>
          </tr>
        )) : (
          <tr>
            <td colSpan={headers.length} className="text-gray-600">
              {products.isPending ? "Carregando produtos…" : products.data ? "Nenhum produto cadastrado." : "Lista indisponível."}
            </td>
          </tr>
        )}
      </DataTable>
    </PageLayout>
  );
}
