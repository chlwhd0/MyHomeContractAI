import { publicState } from "../../../../../lib/server/extraction";
import { json, notFound, recordFor, type RouteContext } from "../../../../../lib/server/http";

export async function GET(request: Request, context: RouteContext) {
  const record = await recordFor(request, context);
  return record ? json(publicState(record)) : notFound();
}
