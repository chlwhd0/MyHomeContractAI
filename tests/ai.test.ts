import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as explain } from "../app/api/contracts/[id]/explain/route";
import { parseExplanation, promptFor } from "../lib/server/ai";
import { allow, PER_CLIENT } from "../lib/server/rate";
import { SAMPLES } from "../lib/samples";
import { readSample } from "./helpers";

const fields = SAMPLES[0].fields;
const good = (body = "등기부등본에서 집주인을 확인하세요.") => ({
  checks: [{ title: "등기부 확인", body, basis_ids: ["housing_3", "없는근거"] }],
  clauses: [
    { easy: "세입자를 못 구하면 늦어질 수 있어요.", ask: "만료일에 돌려주시나요?", basis_ids: [] },
    { easy: "범위가 적혀 있지 않아요.", ask: "어디까지인가요?", basis_ids: ["civil_615"] },
  ],
});

afterEach(() => vi.unstubAllEnvs());

describe("AI 해설 검사", () => {
  it("목록에 없는 근거는 버리고 조항 원문은 우리 것을 쓴다", () => {
    const result = parseExplanation(good(), fields, true)!;
    expect(result.checks[0].basis).toHaveLength(1);
    expect(result.clauses[0].source).toContain("보증금");
  });

  it("안전 단정, 다른 금액, 개수가 다른 답은 버린다", () => {
    expect(parseExplanation(good("이 계약은 안전합니다."), fields, true)).toBeNull();
    expect(parseExplanation(good("보증금 2,000만원을 확인하세요."), fields, true)).toBeNull();
    expect(parseExplanation(good("보증금 1,500만원을 확인하세요."), fields, true)).not.toBeNull();
    expect(parseExplanation({ ...good(), clauses: [] }, fields, true)).toBeNull();
  });

  it("보내는 내용에는 확인한 값과 가상 조항만 있고, 직접 올린 것은 조항이 없다", () => {
    expect(JSON.parse(promptFor(fields, false)).조항).toEqual([]);
    expect(Object.keys(JSON.parse(promptFor(fields, true)).계약)).toHaveLength(5);
  });

  it("심층은 조항 4개의 주의할 점과 질문·특약까지 있어야 받는다", () => {
    const clause = { easy: "쉬운 말", note: "주의할 점", ask: "질문?", basis_ids: [] };
    const deep = { checks: good().checks, clauses: [clause, clause, clause, clause], links: ["영향"], questions: ["질문?"], terms: ["특약"] };
    expect(parseExplanation(deep, fields, true, "deep")!.clauses[3].note).toBe("주의할 점");
    expect(parseExplanation({ ...deep, terms: [] }, fields, true, "deep")).toBeNull();
    expect(parseExplanation({ ...deep, links: ["이 계약은 안전합니다."] }, fields, true, "deep")).toBeNull();
    expect(JSON.parse(promptFor(fields, true, "deep")).조항).toHaveLength(4);
  });

  it("상가에는 주택 근거를 붙이지 않는다", () => {
    const shop = { ...fields, contract_type: "상가 임대차" };
    expect(parseExplanation({ ...good(), clauses: [] }, shop, true)!.checks[0].basis).toEqual([]);
  });

  it("키가 없으면 AI를 부르지 않는다", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const { id, cookie } = await readSample();
    const response = await explain(new Request("http://localhost", { method: "POST", headers: { cookie } }), {
      params: Promise.resolve({ id }),
    });
    expect(response.status).toBe(503);
  });

  it("한 곳에서 너무 자주 부르면 막는다", () => {
    for (let i = 0; i < PER_CLIENT; i++) expect(allow("a")).toBe(true);
    expect(allow("a")).toBe(false);
    expect(allow("b")).toBe(true);
  });
});
