import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { Account } from "../types/account";

const cookieName = "loja_session";
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export const privateHeaders = { "Cache-Control": "no-store" };

export function sessionResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: privateHeaders });
}

export function setSession(response: NextResponse, token: string, maxAge: number) {
  response.cookies.set(cookieName, token, { ...cookieOptions, maxAge });
}

export function clearSession(response: NextResponse) {
  setSession(response, "", 0);
}

export async function sessionToken() {
  return (await cookies()).get(cookieName)?.value;
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const configuredOrigin = process.env.APP_ORIGIN?.trim();
  if (configuredOrigin) return origin === new URL(configuredOrigin).origin;
  if (!host || !origin) return false;
  return origin === `${new URL(request.url).protocol}//${host}`;
}

export function backendFetch(
  path: "/auth/signin" | "/auth/me" | "/dashboard/stats" | "/products" | "/categories",
  { method = "GET", token, body }: { method?: "GET" | "POST"; token?: string; body?: string } = {},
) {
  const base = (process.env.API_URL?.trim() || "http://127.0.0.1:3000").replace(/\/+$/, "");
  const headers = new Headers();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (body !== undefined) headers.set("Content-Type", "application/json");

  return fetch(`${base}${path}`, {
    method,
    headers,
    body,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8_000),
  });
}

export async function readAccount(): Promise<Account | null> {
  const token = await sessionToken();
  if (!token) return null;
  const response = await backendFetch("/auth/me", { token });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Não foi possível verificar a sessão.");

  const { id, name, email } = await response.json();
  if (typeof id !== "string" || typeof name !== "string" || typeof email !== "string") {
    throw new Error("Resposta inválida ao verificar a sessão.");
  }
  return { id, name, email };
}
