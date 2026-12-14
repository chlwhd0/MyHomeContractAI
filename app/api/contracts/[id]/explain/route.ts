import { missingFields } from "../../../../../lib/fields";
import { generate, type Explanation } from "../../../../../lib/server/ai";
import { json, notFound, recordFor, type RouteContext } from "../../../../../lib/server/http";
import { allow } from "../../../../../lib/server/rate";
import { singleFlight } from "../../../../../lib/server/store";

export const maxDuration = 100;

const done = new Map<string, Explanation>();

export async function POST(request: Request, context: RouteContext) {
  const record = await recordFor(request, context);
  if (!record) return notFound();
  const fields = { ...record.confirmed };
  if (missingFields(fields).length > 0) return json({ error: "빈 항목을 먼저 채워 주세요." }, 422);
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: "AI가 설정되지 않았어요." }, 503);

  const sample = record.sampleId !== null;
  const depth = new URL(request.url).searchParams.get("depth") === "deep" ? "deep" : "basic";
  const key = JSON.stringify([fields, sample, depth]);
  const cached = done.get(key);
  if (cached) return json(cached);

  const client = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const result = await singleFlight(`explain:${key}`, async () => {
    if (!allow(client)) return "limited" as const;
    try {
      return await generate(fields, sample, depth);
    } catch (error) {
      // 계약 내용은 기록하지 않고 오류 종류만 남긴다.
      const e = error as { status?: number; name?: string };
      console.error("explain failed", e.status ?? "", e.name ?? "");
      return null;
    }
  });
  if (result === "limited") return json({ error: "요청이 많아요. 잠시 후 다시 시도해 주세요." }, 429);
  if (!result) return json({ error: "AI 해설을 만들지 못했어요." }, 502);
  if (done.size >= 200) done.clear();
  done.set(key, result);
  return json(result);
}
