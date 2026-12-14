import { describe, expect, it } from "vitest";
import { changesFor, exampleUpdate } from "../lib/basis-updates";
import { SAMPLES } from "../lib/samples";
import { basicView, deepView } from "../lib/snapshot";

const fields = SAMPLES[0].fields;

describe("저장한 해설", () => {
  const basic = basicView(fields, true, null, "2026.12.14");

  it("심층은 기본에서 보여 준 설명을 바꾸지 않는다", () => {
    const changedAi = {
      checks: [{ title: "다른 방향", body: "다른 말", basis: [] }],
      clauses: [{ title: "보증금 반환 시기", easy: "다른 설명", note: "추가 안내", basis: [] }],
    };
    const deep = deepView(fields, true, changedAi, basic, "2026.12.20");
    expect(deep.checks).toEqual(basic.checks);
    const clause = deep.clauses.find((c) => c.title === "보증금 반환 시기")!;
    expect(clause.easy).toBe(basic.clauses[0].easy);
    expect(clause.note).toBe("추가 안내");
  });

  it("저장한 뒤 바뀐, 실제로 쓴 근거만 알린다", () => {
    const update = { law: "주택임대차보호법", article: "제4조", changedOn: "2027.01.01", before: "a", after: "b", url: "u" };
    expect(changesFor(basic, [update])[0].items.length).toBeGreaterThan(0);
    expect(changesFor(basic, [{ ...update, changedOn: "2026.01.01" }])).toEqual([]);
    expect(changesFor(basic, [{ ...update, article: "제4조의2" }])).toEqual([]);
    expect(changesFor(basic, [{ ...update, law: "민법" }])).toEqual([]);
  });

  it("예시 변경은 가상이라고 표시되고 원본은 그대로다", () => {
    const before = JSON.stringify(basic);
    const update = exampleUpdate(basic, "2026.12.14")!;
    expect(update.example).toBe(true);
    expect(changesFor(basic, [update]).length).toBe(1);
    expect(JSON.stringify(basic)).toBe(before);
  });
});
