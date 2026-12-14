import { findRecord, restoreRecord, type ContractRecord, type Snapshot } from "./store";

export function json(body: unknown, status = 200, cookies: string[] = []) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return Response.json(body, { status, headers });
}

export function sessionId(request: Request): string | null {
  const match = /(?:^|;\s*)sid=([0-9a-f-]{36})(?:;|$)/.exec(request.headers.get("cookie") ?? "");
  return match ? match[1] : null;
}

export function cookie(request: Request, name: string, value: string, path: string, maxAge?: number) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const age = maxAge === undefined ? "" : `; Max-Age=${maxAge}`;
  return `${name}=${value}; Path=${path}; HttpOnly; SameSite=Strict${age}${secure}`;
}

/*
 * 배포 환경(Vercel)은 요청마다 다른 서버가 받을 수 있어 메모리만으로는 이어지지 않는다.
 * 그래서 파일을 뺀 상태를 그 접수 전용 쿠키에도 적는다. 배포용 저장소(작업 2.6)를 정하면 없앤다.
 */
const contractPath = (id: string) => `/api/contracts/${id}`;

export function stateCookie(request: Request, record: ContractRecord) {
  const { files: _files, ...snapshot } = record;
  const value = Buffer.from(JSON.stringify(snapshot)).toString("base64url");
  const maxAge = Math.max(0, Math.round((record.expiresAt - Date.now()) / 1000));
  return cookie(request, `c_${record.id}`, value, contractPath(record.id), maxAge);
}

export function clearStateCookie(request: Request, id: string) {
  return cookie(request, `c_${id}`, "", contractPath(id), 0);
}

function readSnapshot(request: Request, id: string): Snapshot | null {
  const prefix = `c_${id}=`;
  const part = (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(prefix));
  if (!part) return null;
  try {
    const snapshot = JSON.parse(Buffer.from(part.slice(prefix.length), "base64url").toString()) as Snapshot;
    return snapshot.id === id && snapshot.expiresAt > Date.now() ? snapshot : null;
  } catch {
    return null;
  }
}

export type RouteContext = { params: Promise<{ id: string }> };

export async function recordFor(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const sid = sessionId(request);
  const snapshot = readSnapshot(request, id);
  if (snapshot && sid && snapshot.sessionId === sid) restoreRecord(snapshot);
  return findRecord(id, sid);
}

export const notFound = () => json({ error: "찾을 수 없어요. 계약서를 다시 올려 주세요." }, 404);
