import { clearStateCookie, json, notFound, recordFor, type RouteContext } from "../../../../lib/server/http";
import { removeRecord } from "../../../../lib/server/store";

/** 읽는 중 「취소」: 올린 파일을 지운다. */
export async function DELETE(request: Request, context: RouteContext) {
  const record = await recordFor(request, context);
  if (!record) return notFound();
  removeRecord(record.id);
  return json({ deleted: true }, 200, [clearStateCookie(request, record.id)]);
}
