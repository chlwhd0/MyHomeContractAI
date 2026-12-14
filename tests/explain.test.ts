import { describe, expect, it } from "vitest";
import { checksFor, questionsFor, sampleClauses } from "../lib/explain";
import { CONTRACT_TYPES } from "../lib/fields";
import { SAMPLES } from "../lib/samples";

const base = SAMPLES[0].fields;

describe("시연용 예시 해설", () => {
  it("어떤 값이어도 안전하다고 말하지 않는다", () => {
    for (const contract_type of CONTRACT_TYPES) {
      for (const monthly_rent of [0, 650_000]) {
        const fields = { ...base, contract_type, monthly_rent };
        const text = JSON.stringify([checksFor(fields), sampleClauses(fields), questionsFor(fields)]);
        expect(text).not.toMatch(/안전(합니다|해요|한 계약)|문제(가)? 없/);
        expect(checksFor(fields).length).toBeLessThanOrEqual(3);
      }
    }
  });

  it("2년 계약이면 기간 안내를 넣지 않고, 하루라도 짧으면 넣는다", () => {
    const has = (end_date: string) =>
      checksFor({ ...base, start_date: "2027-01-15", end_date }).some((c) => c.title.includes("2년"));
    expect(has("2029-01-14")).toBe(false);
    expect(has("2029-01-13")).toBe(true);
  });

  it("상가는 주택 법을 근거로 달지 않는다", () => {
    const checks = checksFor({ ...base, contract_type: "상가 임대차" });
    expect(JSON.stringify(checks)).not.toContain("주택임대차보호법");
  });
});
