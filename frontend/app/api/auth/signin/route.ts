import { NextResponse } from "next/server";
import { backendFetch, isSameOrigin, privateHeaders, sessionResponse, setSession } from "../../../server/session";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return sessionResponse("Origem inválida.", 403);

  const credentials = await request.json().catch(() => null);
  const email = typeof credentials?.email === "string" ? credentials.email.trim() : "";
  const password = credentials?.password;
  if (!email || typeof password !== "string" || !password) {
    return sessionResponse("Informe o e-mail e a senha.", 400);
  }

  try {
    const response = await backendFetch("/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (response.status === 401 || response.status === 403) {
      return sessionResponse("E-mail ou senha inválidos.", 401);
    }

    if (response.status === 400) return sessionResponse("Confira o e-mail e a senha informados.", 400);
    if (response.status === 429) return sessionResponse("Muitas tentativas. Tente novamente mais tarde.", 429);
    if (!response.ok) return sessionResponse("O serviço de login está indisponível.", 502);

    const { acesssToken: token, expiresIn } = await response.json();
    if (typeof token !== "string" || !token || !Number.isInteger(expiresIn) || expiresIn <= 0) {
      return sessionResponse("O serviço de login está indisponível.", 502);
    }

    const result = new NextResponse(null, { status: 204, headers: privateHeaders });
    setSession(result, token, expiresIn);
    return result;
  } catch {
    return sessionResponse("O serviço de login está indisponível.", 502);
  }
}
