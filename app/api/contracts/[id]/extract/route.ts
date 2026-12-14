import { publicState, runExtraction } from "../../../../../lib/server/extraction";
import { json, notFound, recordFor, type RouteContext } from "../../../../../lib/server/http";
import { singleFlight } from "../../../../../lib/server/store";

export const maxDuration = 100;

export async function POST(request: Request, context: RouteContext) {
  const record = await recordFor(request, context);
  if (!record) return notFound();
  // 이미 읽은 것은 다시 읽지 않는다. 고친 값이 덮어써지지 않게 한다.
  if (record.status !== "done") await singleFlight(`extract:${record.id}`, () => runExtraction(record));
  return json(publicState(record));
}
