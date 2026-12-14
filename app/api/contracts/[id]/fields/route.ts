import { applyPatch } from "../../../../../lib/fields";
import { publicState } from "../../../../../lib/server/extraction";
import { json, notFound, recordFor, stateCookie, type RouteContext } from "../../../../../lib/server/http";

export async function PATCH(request: Request, context: RouteContext) {
  const record = await recordFor(request, context);
  if (!record) return notFound();
  if (record.status === "reading") return json({ error: "아직 읽는 중이에요." }, 409);

  const patch = await request.json().catch(() => null);
  const result = applyPatch(record.confirmed, patch);
  if ("error" in result) return json({ error: result.error }, 422);
  record.confirmed = result.fields;
  // 읽기 요청이 서버에 닿지 않은 채 직접 입력을 시작한 경우.
  if (record.status === "uploaded") {
    record.status = "failed";
    record.reason = "network";
  }
  return json(publicState(record), 200, [stateCookie(request, record)]);
}
