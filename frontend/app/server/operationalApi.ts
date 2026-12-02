import "server-only";
import { NextResponse } from "next/server";
import { backendFetch, clearSession, isSameOrigin, privateHeaders, sessionResponse, sessionToken } from "./session";

type Endpoint = "/categories" | "/dashboard/stats" | "/products";

export async function operationalApi(endpoint: Endpoint, request?: Request) {
  if (request && !isSameOrigin(request)) return sessionResponse("Origem inválida.", 403);

  const token = await sessionToken();
  if (!token) return sessionResponse("Sessão expirada. Entre novamente.", 401);

  const input = request ? await request.json().catch(() => null) : undefined;
  if (request && (!input || typeof input !== "object" || Array.isArray(input))) {
    return sessionResponse("Informe os dados do produto.", 400);
  }

  try {
    const response = await backendFetch(endpoint, {
      token,
      method: request ? "POST" : "GET",
      body: request ? JSON.stringify(input) : undefined,
    });

    if (response.status === 401) {
      const expired = sessionResponse("Sessão expirada. Entre novamente.", 401);
      clearSession(expired);
      return expired;
    }

    if (response.status >= 500) return sessionResponse("O serviço está indisponível.", 502);
    const content = await response.json();
    if (response.ok) return NextResponse.json(content, { status: response.status, headers: privateHeaders });

    const message = content?.message;
    return NextResponse.json(
      { message: typeof message === "string" || (Array.isArray(message) && message.every((item) => typeof item === "string")) ? message : "Não foi possível concluir a solicitação." },
      { status: response.status, headers: privateHeaders },
    );
  } catch {
    return sessionResponse("O serviço está indisponível.", 502);
  }
}
