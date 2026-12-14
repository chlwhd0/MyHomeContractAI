import { describe, expect, it, vi } from "vitest";
import { readingPhase } from "../lib/reading";
import { SAMPLES } from "../lib/samples";
import { defaultDeps, parseExtraction, runExtraction, type ExtractionDeps } from "../lib/server/extraction";
import { findRecord } from "../lib/server/store";
import { api, file, send } from "./helpers";

const GOOD = {
  contract_type: "월세 (아파트)",
  deposit: 10_000_000,
  monthly_rent: null,
  start_date: "2027-01-01",
  end_date: "2028-12-31",
  needs_check: ["monthly_rent"],
};

async function uploaded() {
  const r = await send({ files: [file()] });
  return { ...r, record: findRecord(r.body.id, r.cookie.split("=")[1])! };
}

const deps = (over: Partial<ExtractionDeps>): ExtractionDeps => ({
  masker: async (files) => ({ ok: true, files }),
  extractor: async () => GOOD,
  totalMs: 500,
  retryDelaysMs: [5, 5],
  ...over,
});

describe("주민등록번호 가림 (CON-55)", () => {
  it("가림 방법이 없는 기본 설정에서는 AI를 한 번도 부르지 않는다", async () => {
    const { record } = await uploaded();
    const extractor = vi.fn();
    await runExtraction(record, { ...defaultDeps, extractor });
    expect(extractor).not.toHaveBeenCalled();
    expect([record.status, record.reason]).toEqual(["failed", "masking"]);
  });

  it("가림이 오류를 내도 보내지 않는다", async () => {
    const { record } = await uploaded();
    const extractor = vi.fn();
    await runExtraction(record, deps({ extractor, masker: async () => Promise.reject(new Error("x")) }));
    expect(extractor).not.toHaveBeenCalled();
    expect(record.reason).toBe("masking");
  });

  it("AI는 가린 파일만 받는다", async () => {
    const { record } = await uploaded();
    const extractor = vi.fn(async () => GOOD);
    const masked = [{ data: Buffer.from("masked"), type: "image/jpeg" }];
    await runExtraction(record, deps({ extractor, masker: async () => ({ ok: true, files: masked }) }));
    expect(extractor).toHaveBeenCalledWith(masked, expect.anything());
  });
});

describe("정보 읽기 (CON-6)", () => {
  it("예시는 외부 호출 없이 정해진 값을 돌려주고 같은 입력에 같은 결과", async () => {
    for (const sample of SAMPLES) {
      const a = await send({ sample: sample.id });
      const b = await send({ sample: sample.id });
      const first = await api.extract(a.body.id, a.cookie);
      const second = await api.extract(b.body.id, b.cookie);
      expect(first.body.extracted).toEqual(sample.fields);
      expect(second.body).toEqual(first.body);
    }
  });

  it("오류 체험은 읽기 실패를 만든다", async () => {
    const r = await send({ sample: "monthly", simulateError: true });
    expect((await api.extract(r.body.id, r.cookie)).body).toMatchObject({ status: "failed", reason: "blur" });
  });

  it("못 읽은 값은 비워 두고, 형식이 어긋난 응답은 버린다", () => {
    expect(parseExtraction(GOOD)?.monthly_rent).toBeNull();
    expect(parseExtraction({ ...GOOD, deposit: "1000" })).toBeNull();
    expect(parseExtraction({ ...GOOD, start_date: "2027-02-30" })).toBeNull();
    expect(parseExtraction({ ...GOOD, contract_type: "안전한 계약" })).toBeNull();
    expect(parseExtraction({})).toBeNull();
  });

  it("실패하면 2번까지만 다시 시도한다", async () => {
    const { record } = await uploaded();
    const extractor = vi.fn(async () => ({ broken: true }));
    await runExtraction(record, deps({ extractor }));
    expect(extractor).toHaveBeenCalledTimes(3);
    expect(record.reason).toBe("server");
  });

  it("재시도를 합친 전체 시간이 지나면 중단한다", async () => {
    const { record } = await uploaded();
    const extractor = vi.fn(() => new Promise<unknown>(() => {}));
    await runExtraction(record, deps({ extractor, totalMs: 50 }));
    expect(record.reason).toBe("timeout");
    expect(extractor).toHaveBeenCalledTimes(1);
  });

  it("읽는 중에는 값을 내보내지 않고, 취소한 뒤의 결과는 버린다", async () => {
    const { record, body, cookie } = await uploaded();
    let finish!: (v: unknown) => void;
    const running = runExtraction(record, deps({ extractor: () => new Promise((r) => (finish = r)) }));
    await vi.waitFor(() => expect(finish).toBeDefined());
    expect((await api.get(body.id, cookie)).body.extracted.deposit).toBeNull();
    await api.remove(body.id, cookie);
    finish(GOOD);
    await running;
    expect((await api.get(body.id, cookie)).status).toBe(404);
  });

  it("단계 문구, 2초 취소, 30초 안내, 90초 중단", () => {
    expect(readingPhase(0)).toEqual({ step: 0, showCancel: false, slow: false, timedOut: false });
    expect(readingPhase(1_999).showCancel).toBe(false);
    expect(readingPhase(2_000).showCancel).toBe(true);
    expect(readingPhase(60_000).step).toBe(2);
    expect(readingPhase(29_999).slow).toBe(false);
    expect(readingPhase(30_000).slow).toBe(true);
    expect(readingPhase(89_999).timedOut).toBe(false);
    expect(readingPhase(90_000).timedOut).toBe(true);
  });
});

describe("읽기 중복 요청 (CON-16)", () => {
  it("동시에 여러 번 요청해도 읽기는 1번", async () => {
    const { body, cookie } = await uploaded();
    const original = defaultDeps.masker;
    const masker = vi.fn(async () => {
      await new Promise((r) => setTimeout(r, 20));
      return { ok: false as const };
    });
    defaultDeps.masker = masker;
    try {
      await Promise.all([1, 2, 3].map(() => api.extract(body.id, cookie)));
      expect(masker).toHaveBeenCalledTimes(1);
    } finally {
      defaultDeps.masker = original;
    }
  });
});
