import { findRecord } from "./store";

export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export function sessionId(request: Request): string | null {
  const match = /(?:^|;\s*)sid=([0-9a-f-]{36})(?:;|$)/.exec(request.headers.get("cookie") ?? "");
  return match ? match[1] : null;
}

export type RouteContext = { params: Promise<{ id: string }> };

export async function recordFor(request: Request, context: RouteContext) {
  const { id } = await context.params;
  return findRecord(id, sessionId(request));
}

export const notFound = () => json({ error: "찾을 수 없어요. 계약서를 다시 올려 주세요." }, 404);
