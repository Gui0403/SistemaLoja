import { NextResponse } from "next/server";
import { clearSession, isSameOrigin, privateHeaders, sessionResponse } from "../../../server/session";

export function POST(request: Request) {
  if (!isSameOrigin(request)) return sessionResponse("Origem inválida.", 403);
  const response = new NextResponse(null, { status: 204, headers: privateHeaders });
  clearSession(response);
  return response;
}
