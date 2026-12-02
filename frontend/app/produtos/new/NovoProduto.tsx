"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { PageLayout } from "../../components/PageLayout";
import { QueryError } from "../../components/QueryError";
import { apiErrorMessage, shouldRetryApiQuery } from "../../services/api";
import { categoriesKey, createProduct, getCategories, productsKey } from "../../services/productsService";

const fieldClass = "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";
const labelClass = "block text-sm font-semibold text-gray-800";
const numericFields = [
  { name: "precoCusto", label: "Preço de custo", min: 0.01, max: 99999999.99, step: 0.01 },
  { name: "precoVenda", label: "Preço de venda", min: 0.01, max: 99999999.99, step: 0.01 },
  { name: "estoqueAtual", label: "Estoque inicial", min: 0, max: 2147483647, step: 1 },
  { name: "estoqueMinimo", label: "Estoque mínimo para alerta", min: 0, max: 2147483647, step: 1 },
] as const;

export default function NovoProduto() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const submitLock = useRef(false);
  const [validationError, setValidationError] = useState("");
  const categories = useQuery({ queryKey: categoriesKey, queryFn: getCategories, retry: shouldRetryApiQuery });
  const save = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productsKey });
      void queryClient.invalidateQueries({ queryKey: ["dashboard-data"] });
      router.replace("/produtos");
    },
    onError: () => {
      submitLock.current = false;
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current) return;
    save.reset();
    const form = new FormData(event.currentTarget);
    const nome = String(form.get("nome") ?? "").trim();
    const skuCode = String(form.get("skuCode") ?? "").trim();
    const categoriaId = String(form.get("categoriaId") ?? "");

    if (!nome || !skuCode || !categories.data?.some((category) => category.id === categoriaId)) {
      setValidationError("Preencha o nome, o código SKU e selecione uma categoria.");
      return;
    }

    setValidationError("");
    submitLock.current = true;
    save.mutate({
      nome,
      skuCode,
      categoriaId,
      precoCusto: Number(form.get("precoCusto")),
      precoVenda: Number(form.get("precoVenda")),
      estoqueAtual: Number(form.get("estoqueAtual")),
      estoqueMinimo: Number(form.get("estoqueMinimo")),
    });
  }

  return (
    <PageLayout title="Cadastrar novo produto">
      <form onSubmit={submit} className="max-w-4xl space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
        {categories.isError && (
          <QueryError
            message={apiErrorMessage(categories.error, "Não foi possível carregar as categorias.")}
            retry={() => void categories.refetch()}
            isFetching={categories.isFetching}
          />
        )}
        {categories.data?.length === 0 && (
          <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            Cadastre uma categoria antes de salvar um produto.
          </p>
        )}
        <fieldset disabled={save.isPending || save.isSuccess} className="grid gap-6 md:grid-cols-2">
          <label className={`${labelClass} space-y-2 md:col-span-2`}>
            <span>Nome do produto</span>
            <input name="nome" type="text" required placeholder="Ex. Teclado mecânico RGB" className={fieldClass} />
          </label>
          <label className={`${labelClass} space-y-2`}>
            <span>Código SKU</span>
            <input name="skuCode" type="text" required placeholder="PROD-001" className={fieldClass} />
          </label>
          <label className={`${labelClass} space-y-2`}>
            <span>Categoria</span>
            <select name="categoriaId" required disabled={!categories.data?.length} defaultValue="" className={fieldClass}>
              <option value="" disabled>{categories.isPending ? "Carregando categorias…" : "Selecione uma categoria"}</option>
              {categories.data?.map((category) => (
                <option key={category.id} value={category.id}>{category.nome}</option>
              ))}
            </select>
          </label>
          {numericFields.map(({ name, label, min, max, step }) => (
            <label key={name} className={`${labelClass} space-y-2`}>
              <span>{label}</span>
              <input name={name} type="number" min={min} max={max} step={step} required className={fieldClass} />
            </label>
          ))}
        </fieldset>
        {(validationError || save.isError) && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {validationError || apiErrorMessage(save.error, "Não foi possível salvar o produto. Verifique a lista de produtos antes de tentar novamente.")}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <Link href="/produtos" className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">
            <X size={16} aria-hidden="true" /> Cancelar
          </Link>
          <button
            type="submit"
            disabled={save.isPending || save.isSuccess || !categories.data?.length}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={16} aria-hidden="true" /> {save.isPending ? "Salvando…" : "Salvar produto"}
          </button>
        </div>
      </form>
    </PageLayout>
  );
}