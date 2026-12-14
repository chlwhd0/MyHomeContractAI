import { randomUUID } from "node:crypto";
import { missingFields } from "../../../../../lib/fields";
import { json, notFound, recordFor, stateCookie, type RouteContext } from "../../../../../lib/server/http";
import { RETENTION_MS, singleFlight } from "../../../../../lib/server/store";

/** 해설 생성은 다음 범위(Sprint 2)다. 확인한 값을 받았다는 가짜 응답만 돌려준다. */
export async function POST(request: Request, context: RouteContext) {
  const record = await recordFor(request, context);
  if (!record) return notFound();

  const body = (await request.json().catch(() => null)) as { confirm?: unknown } | null;
  if (body?.confirm !== true) return json({ error: "값을 확인한 뒤 요청해 주세요." }, 400);
  if (record.status === "uploaded" || record.status === "reading") return json({ error: "아직 읽는 중이에요." }, 409);

  const fields = { ...record.confirmed };
  const missing = missingFields(fields);
  if (missing.length > 0) return json({ error: "빈 항목을 먼저 채워 주세요.", missing }, 422);

  const key = JSON.stringify(fields);
  const requestId = await singleFlight(`analysis:${record.id}:${key}`, async () => {
    if (record.analysis?.key !== key) record.analysis = { key, requestId: randomUUID() };
    record.expiresAt = Date.now() + RETENTION_MS;
    return record.analysis.requestId;
  });
  return json({ accepted: true, stub: true, requestId, fields }, 202, [stateCookie(request, record)]);
}
