import { NextResponse } from "next/server";
import { clearSession, privateHeaders, readAccount, sessionResponse } from "../../../server/session";

export async function GET() {
  try {
    const account = await readAccount();
    if (account) return NextResponse.json(account, { headers: privateHeaders });

    const response = sessionResponse("Sessão expirada. Entre novamente.", 401);
    clearSession(response);
    return response;
  } catch {
    return sessionResponse("Não foi possível verificar a sessão.", 502);
  }
}
