const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const integer = new Intl.NumberFormat("pt-BR");

export function formatCurrency(value?: number | string | null) {
  return value == null || (typeof value === "string" && !value.trim()) || !Number.isFinite(Number(value))
    ? "—"
    : currency.format(Number(value));
}

export function formatNumber(value?: number) {
  return typeof value === "number" && Number.isFinite(value) ? integer.format(value) : "—";
}

export function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("pt-BR");
}
