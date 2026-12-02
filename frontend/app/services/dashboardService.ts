import { api } from "./api";

import type { DashboardData } from "../types/dashboard";

export async function getDashboardStats({ signal }: { signal: AbortSignal }) {
  const { data } = await api.get<DashboardData>("/dashboard/stats", { signal });
  if (!data?.stats || typeof data.stats !== "object") {
    throw new Error("Resposta inválida para as métricas do dashboard.");
  }
  return data;
}
