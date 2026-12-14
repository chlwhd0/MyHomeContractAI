import { randomUUID } from "node:crypto";
import { checkFiles } from "../../../../lib/limits";
import { SAMPLES } from "../../../../lib/samples";
import { uploadLimits } from "../../../../lib/server/config";
import { cookie, json, sessionId, stateCookie } from "../../../../lib/server/http";
import { createRecord, findRecord, rememberedUpload, rememberUpload, singleFlight } from "../../../../lib/server/store";

/** 이름표(type)가 아니라 파일 앞부분으로 형식을 확인한다. */
function detectType(data: Buffer): string {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (data.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  return "unknown";
}

export async function POST(request: Request) {
  const limits = uploadLimits();
  const tooLarge = limits.maxFiles * limits.maxFileBytes + 1024 * 1024;
  if (Number(request.headers.get("content-length") ?? 0) > tooLarge) {
    return json({ error: "전체 용량이 한도를 넘었어요." }, 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "올린 내용을 읽지 못했어요." }, 400);
  }

  const existing = sessionId(request);
  const sid = existing ?? randomUUID();
  const cookies = existing ? [] : [cookie(request, "sid", sid, "/")];

  const sample = form.get("sample");
  const sampleId = typeof sample === "string" ? sample : null;
  if (sampleId !== null && !SAMPLES.some((s) => s.id === sampleId)) return json({ error: "없는 예시예요." }, 400);

  const uploaded = sampleId ? [] : form.getAll("files").filter((f): f is File => typeof f !== "string");
  const requestKey = `${sid}:${request.headers.get("x-request-key") ?? randomUUID()}`;

  return singleFlight(`upload:${requestKey}`, async () => {
    const done = rememberedUpload(requestKey);
    if (done) return { status: 201, body: { id: done } };

    const files: { data: Buffer; type: string }[] = [];
    if (!sampleId) {
      const sizeError = checkFiles(uploaded, limits);
      if (sizeError) return { status: 400, body: { error: sizeError } };
      for (const file of uploaded) {
        const data = Buffer.from(await file.arrayBuffer());
        files.push({ data, type: detectType(data) });
      }
      const typeError = checkFiles(
        files.map((f) => ({ type: f.type, size: f.data.length })),
        limits,
      );
      if (typeError) return { status: 400, body: { error: typeError } };
    }

    const record = createRecord({
      sessionId: sid,
      files,
      sampleId,
      simulateError: form.get("simulateError") === "1",
    });
    rememberUpload(requestKey, record.id);
    return { status: 201, body: { id: record.id } };
  }).then(({ status, body }) => {
    const record = "id" in body && typeof body.id === "string" ? findRecord(body.id, sid) : null;
    return json(body, status, record ? [...cookies, stateCookie(request, record)] : cookies);
  });
}
