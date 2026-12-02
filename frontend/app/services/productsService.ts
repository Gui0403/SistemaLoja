import { api } from "./api";

interface ProductInput {
  nome: string;
  skuCode: string;
  categoriaId: string;
  precoCusto: number;
  precoVenda: number;
  estoqueAtual: number;
  estoqueMinimo: number;
}

type Product = Omit<ProductInput, "precoCusto" | "precoVenda"> & {
  id: string;
  precoCusto: number | string;
  precoVenda: number | string;
};

interface Category {
  id: string;
  nome: string;
}

export const productsKey = ["products"];
export const categoriesKey = ["categories"];

export async function getProducts({ signal }: { signal: AbortSignal }) {
  const { data } = await api.get<Product[]>("/products", { signal });
  if (!Array.isArray(data)) throw new Error("Resposta inválida para a lista de produtos.");
  return data;
}

export async function getCategories({ signal }: { signal: AbortSignal }) {
  const { data } = await api.get<Category[]>("/categories", { signal });
  if (!Array.isArray(data)) throw new Error("Resposta inválida para a lista de categorias.");
  return data;
}

export async function createProduct(product: ProductInput) {
  const { data } = await api.post<Product>("/products", product);
  return data;
}
