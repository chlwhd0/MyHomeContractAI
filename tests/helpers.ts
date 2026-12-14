import { PATCH } from "../app/api/contracts/[id]/fields/route";
import { POST as analyze } from "../app/api/contracts/[id]/analysis/route";
import { POST as extract } from "../app/api/contracts/[id]/extract/route";
import { GET as extraction } from "../app/api/contracts/[id]/extraction/route";
import { DELETE } from "../app/api/contracts/[id]/route";
import { POST as upload } from "../app/api/contracts/upload/route";

const URL_BASE = "http://localhost/api";
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const req = (cookie: string, method = "GET", body?: unknown) =>
  new Request(URL_BASE, {
    method,
    headers: { cookie, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

export const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
export const file = (bytes: Uint8Array = JPEG, type = "image/jpeg") => new File([bytes as BlobPart], "a", { type });

export async function send(input: {
  files?: File[];
  sample?: string;
  simulateError?: boolean;
  cookie?: string;
  key?: string;
}) {
  const form = new FormData();
  input.files?.forEach((f) => form.append("files", f));
  if (input.sample) form.append("sample", input.sample);
  if (input.simulateError) form.append("simulateError", "1");
  const headers: Record<string, string> = {};
  if (input.cookie) headers.cookie = input.cookie;
  if (input.key) headers["x-request-key"] = input.key;
  const response = await upload(new Request(URL_BASE, { method: "POST", body: form, headers }));
  const body = await response.json();
  const cookie = input.cookie ?? response.headers.get("set-cookie")?.split(";")[0] ?? "";
  return { status: response.status, body, cookie, setCookie: response.headers.get("set-cookie") };
}

const result = async (response: Response) => ({ status: response.status, body: await response.json() });

export const api = {
  extract: async (id: string, cookie: string) => result(await extract(req(cookie, "POST"), ctx(id))),
  get: async (id: string, cookie: string) => result(await extraction(req(cookie), ctx(id))),
  patch: async (id: string, cookie: string, body: unknown) => result(await PATCH(req(cookie, "PATCH", body), ctx(id))),
  analyze: async (id: string, cookie: string, body: unknown = { confirm: true }) =>
    result(await analyze(req(cookie, "POST", body), ctx(id))),
  remove: async (id: string, cookie: string) => result(await DELETE(req(cookie, "DELETE"), ctx(id))),
};

export async function readSample(sample = "monthly") {
  const { body, cookie } = await send({ sample });
  await api.extract(body.id, cookie);
  return { id: body.id as string, cookie };
}
