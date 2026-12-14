import { describe, expect, it } from "vitest";
import { removeRecord } from "../lib/server/store";
import { api, send } from "./helpers";

/** 브라우저처럼 마지막으로 받은 상태 쿠키를 보낸다. */
async function started() {
  const r = await send({ sample: "monthly" });
  const state = r.setCookie!.split(/, (?=c_)/)[1].split(";")[0];
  return { id: r.body.id as string, sid: r.cookie, all: `${r.cookie}; ${state}`, setCookie: r.setCookie! };
}

describe("서버가 바뀌어도 이어진다", () => {
  it("상태 쿠키는 그 접수 주소로만 보내고 화면 코드에서 못 읽는다", async () => {
    const r = await started();
    expect(r.setCookie).toContain(`Path=/api/contracts/${r.id}; HttpOnly; SameSite=Strict`);
  });

  it("메모리에 없어도 읽고 분석을 요청할 수 있다", async () => {
    const r = await started();
    removeRecord(r.id); // 다른 서버가 받은 상황
    expect((await api.extract(r.id, r.all)).body.status).toBe("done");
  });

  it("다른 브라우저 세션의 쿠키로는 되살리지 않는다", async () => {
    const r = await started();
    const other = await send({ sample: "monthly" });
    removeRecord(r.id);
    const stolen = r.all.replace(r.sid, other.cookie);
    expect((await api.get(r.id, stolen)).status).toBe(404);
  });
});
