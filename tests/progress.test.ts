import { describe, expect, it } from "vitest";
import { estimate } from "../components/AiProgress";

describe("해설 로딩 게이지", () => {
  it("0에서 시작해 늘기만 하고, 답이 오기 전에는 95%를 넘지 않는다", () => {
    const values = [0, 5, 10, 20, 60, 600].map((s) => estimate(s, 20));
    expect(values[0]).toBe(0);
    expect(values).toEqual([...values].sort((a, b) => a - b));
    expect(values.at(-1)).toBe(95);
  });
});
