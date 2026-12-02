import { operationalApi } from "../../../server/operationalApi";

export function GET() {
  return operationalApi("/dashboard/stats");
}
