import { describe, expect, it } from "vitest";
import { api, file, readSample, send } from "./helpers";

describe("확인·수정 (CON-7)", () => {
  it("고친 값은 확정값에만 반영되고 읽은 값은 남는다", async () => {
    const { id, cookie } = await readSample();
    const r = await api.patch(id, cookie, { deposit: 20_000_000 });
    expect(r.body.confirmed.deposit).toBe(20_000_000);
    expect(r.body.extracted.deposit).toBe(15_000_000);
  });

  it("종료일이 앞서면 저장하지 않고 이유를 알린다", async () => {
    const { id, cookie } = await readSample();
    const r = await api.patch(id, cookie, { start_date: "2027-05-01", end_date: "2027-04-30" });
    expect(r.status).toBe(422);
    expect(r.body.error).toContain("종료일");
    expect((await api.get(id, cookie)).body.confirmed.end_date).toBe("2029-01-14");
  });

  it("월세 0원(전세)은 저장한다", async () => {
    const { id, cookie } = await readSample();
    expect((await api.patch(id, cookie, { monthly_rent: 0 })).body.confirmed.monthly_rent).toBe(0);
  });

  it("잘못된 값이 섞이면 아무것도 바꾸지 않는다", async () => {
    const { id, cookie } = await readSample();
    for (const patch of [{ deposit: -1 }, { deposit: 1.5 }, { deposit: null }, { contract_type: "x" }, { a: 1 }, {}]) {
      expect((await api.patch(id, cookie, { monthly_rent: 1, ...patch })).status).toBe(
        Object.keys(patch).length ? 422 : 200,
      );
    }
  });

  it("빈 필수 항목이 있으면 분석을 요청하지 않는다", async () => {
    const { id, cookie } = await readSample("partial");
    const r = await api.analyze(id, cookie);
    expect(r.status).toBe(422);
    expect(r.body.missing).toEqual(["monthly_rent"]);
  });

  it("확인 표시가 없으면 요청을 받지 않는다", async () => {
    const { id, cookie } = await readSample();
    expect((await api.analyze(id, cookie, {})).status).toBe(400);
  });

  it("분석 요청에는 고친 값이 담기고 해설 같은 내용은 없다", async () => {
    const { id, cookie } = await readSample();
    await api.patch(id, cookie, { deposit: 20_000_000 });
    const r = await api.analyze(id, cookie);
    expect(r.status).toBe(202);
    expect(Object.keys(r.body).sort()).toEqual(["accepted", "fields", "requestId", "stub"]);
    expect(r.body.fields.deposit).toBe(20_000_000);
  });

  it("동시에 여러 번 요청해도 처리는 1건", async () => {
    const { id, cookie } = await readSample();
    const all = await Promise.all([1, 2, 3, 4].map(() => api.analyze(id, cookie)));
    expect(new Set(all.map((r) => r.body.requestId)).size).toBe(1);
  });

  it("다시 읽기를 요청해도 고친 값을 덮어쓰지 않는다", async () => {
    const { id, cookie } = await readSample();
    await api.patch(id, cookie, { deposit: 1 });
    expect((await api.extract(id, cookie)).body.confirmed.deposit).toBe(1);
  });

  it("읽기 요청이 닿지 않았어도 직접 입력할 수 있다", async () => {
    const r = await send({ files: [file()] });
    expect((await api.patch(r.body.id, r.cookie, { deposit: 1 })).body.status).toBe("failed");
  });

  it("읽기에 실패해도 직접 입력해 분석을 요청할 수 있다", async () => {
    const r = await send({ files: [file()] });
    await api.extract(r.body.id, r.cookie);
    await api.patch(r.body.id, r.cookie, { contract_type: "단기 임대", deposit: 0, monthly_rent: 300_000 });
    await api.patch(r.body.id, r.cookie, { start_date: "2027-01-01", end_date: "2027-06-30" });
    expect((await api.analyze(r.body.id, r.cookie)).status).toBe(202);
  });
});
