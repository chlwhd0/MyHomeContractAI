import { describe, expect, it } from "vitest";
import * as explain from "../lib/explain";
import { CONTRACT_TYPES } from "../lib/fields";
import { SAMPLES } from "../lib/samples";

const base = SAMPLES[0].fields;

describe("시연용 예시 해설", () => {
  it("어떤 값이어도 안전하다고 말하지 않는다", () => {
    for (const contract_type of CONTRACT_TYPES) {
      for (const monthly_rent of [0, 650_000]) {
        const fields = { ...base, contract_type, monthly_rent };
        const text = JSON.stringify([explain.checksFor(fields), explain.clausesFor(fields), explain.questionsFor(fields)]);
        expect(text).not.toMatch(/안전(합니다|해요|한 계약)|문제(가)? 없/);
      }
    }
  });

  it("피그마 예시와 같은 기간·합계·갱신 시기를 계산한다", () => {
    expect(explain.rentTotal(base)).toBe("24개월 × 650,000원 = 1,560만원");
    expect(explain.monthsBefore("2029-01-14", 6)).toBe("2028.7.14");
    expect(explain.monthsBefore("2028-04-30", 2)).toBe("2028.2.29");
    expect(explain.monthsBetween("2027-01-15", "2029-01-13")).toBe(23);
  });

  it("월세가 없으면 연체 조항을 넣지 않고, 기본은 3가지다", () => {
    expect(explain.clausesFor(base)).toHaveLength(6);
    expect(explain.clausesFor({ ...base, monthly_rent: 0 })).toHaveLength(5);
    expect(explain.basicClausesFor(base)).toHaveLength(3);
  });

  it("상가는 주택 법을 근거로 달지 않는다", () => {
    const fields = { ...base, contract_type: "상가 임대차" };
    expect(JSON.stringify([explain.checksFor(fields), explain.clausesFor(fields)])).not.toContain("주택임대차보호법");
  });
});
