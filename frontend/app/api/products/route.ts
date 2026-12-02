import { operationalApi } from "../../server/operationalApi";

export function GET() {
  return operationalApi("/products");
}

export function POST(request: Request) {
  return operationalApi("/products", request);
}
