import { afterEach, describe, expect, it, vi } from "vitest";
import { findRecord, openFiles, RETENTION_MS } from "../lib/server/store";
import { api, file, JPEG, send } from "./helpers";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

const sid = (cookie: string) => cookie.split("=")[1];

describe("올리기 (CON-54)", () => {
  it("사진을 접수하고 추측 못 할 번호와 보호된 세션 쿠키를 준다", async () => {
    const r = await send({ files: [file()] });
    expect(r.status).toBe(201);
    expect(r.body.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(r.setCookie).toContain("HttpOnly");
    expect(r.setCookie).toContain("SameSite=Strict");
  });

  it("원본을 암호화해 두고 열면 같은 내용이다", async () => {
    const r = await send({ files: [file()] });
    const record = findRecord(r.body.id, sid(r.cookie))!;
    expect(record.files[0].data.equals(Buffer.from(JPEG))).toBe(false);
    expect(openFiles(record)[0].data.equals(Buffer.from(JPEG))).toBe(true);
  });

  it("다른 세션은 볼 수 없다", async () => {
    const r = await send({ files: [file()] });
    const other = await send({ files: [file()] });
    expect((await api.get(r.body.id, other.cookie)).status).toBe(404);
    expect((await api.get(r.body.id, "")).status).toBe(404);
  });

  it("이름만 사진인 다른 형식은 거부한다", async () => {
    const r = await send({ files: [file(new Uint8Array([1, 2, 3, 4]))] });
    expect(r.status).toBe(400);
    expect(r.body.error).toContain("지원하지 않는 형식");
  });

  it("장수 한도: 같으면 통과, 넘으면 원인을 알려 거부", async () => {
    vi.stubEnv("CONTRACT_MAX_FILES", "2");
    expect((await send({ files: [file(), file()] })).status).toBe(201);
    const over = await send({ files: [file(), file(), file()] });
    expect(over.status).toBe(400);
    expect(over.body.error).toContain("장수");
  });

  it("용량 한도: 같으면 통과, 1바이트 넘으면 거부", async () => {
    vi.stubEnv("CONTRACT_MAX_FILE_MB", "0.001");
    const limit = Math.floor(0.001 * 1024 * 1024);
    const sized = (n: number) => {
      const bytes = new Uint8Array(n);
      bytes.set([0xff, 0xd8, 0xff]);
      return file(bytes);
    };
    expect((await send({ files: [sized(limit)] })).status).toBe(201);
    const over = await send({ files: [sized(limit + 1)] });
    expect(over.status).toBe(400);
    expect(over.body.error).toContain("용량");
  });

  it("같은 요청을 동시에 여러 번 보내도 접수는 1건", async () => {
    const first = await send({ files: [file()] });
    const all = await Promise.all([1, 2, 3].map(() => send({ files: [file()], cookie: first.cookie, key: "k1" })));
    expect(new Set(all.map((r) => r.body.id)).size).toBe(1);
  });

  it("「취소」하면 올린 파일이 지워진다", async () => {
    const r = await send({ files: [file()] });
    expect((await api.remove(r.body.id, r.cookie)).status).toBe(200);
    expect((await api.get(r.body.id, r.cookie)).status).toBe(404);
  });

  it("보관 시간이 지나면 읽을 수 없다", async () => {
    vi.useFakeTimers();
    const r = await send({ files: [file()] });
    vi.advanceTimersByTime(RETENTION_MS + 1);
    expect((await api.get(r.body.id, r.cookie)).status).toBe(404);
  });
});
