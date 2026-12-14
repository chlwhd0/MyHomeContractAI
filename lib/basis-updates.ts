import type { Snapshot } from "./snapshot";

/**
 * 근거(법 조문)가 바뀌면 여기에 한 건씩 적는다. 저장한 해설의 원문은 고치지 않고, 이 변경 내용을 덧붙여 보여 준다.
 * 법령 개정을 자동으로 감지하지 않는다. 사람이 원문을 확인해 적고, 새 해설에 쓰는 문장(explain.ts, ai.ts)도 함께 고친다.
 */
export type BasisUpdate = {
  law: string; // 예: 주택임대차보호법
  article: string; // 예: 제4조
  changedOn: string; // 근거의 날짜, YYYY.MM.DD
  before: string;
  after: string;
  url: string;
  example?: boolean;
};

export const BASIS_UPDATES: BasisUpdate[] = [];

export type Change = { update: BasisUpdate; items: string[] };

const articlesIn = (label: string): string[] => label.match(/제\d+조(의\d+)?/g) ?? [];

/** 해설을 만든 날 이후에 바뀐 근거 가운데, 이 해설이 쓴 것만 고른다. */
export function changesFor(snapshot: Snapshot, updates: BasisUpdate[] = BASIS_UPDATES): Change[] {
  return updates
    .filter((u) => u.changedOn >= snapshot.createdOn)
    .map((update) => ({
      update,
      items: [...snapshot.checks, ...snapshot.clauses]
        .filter((item) => item.basis.some((b) => b.label.startsWith(update.law) && articlesIn(b.label).includes(update.article)))
        .map((item) => item.title),
    }))
    .filter((change) => change.items.length > 0);
}

/** 발표 시연용 가상 변경. 실제 법 개정이 아니며 화면에도 그렇게 표시한다. */
export function exampleUpdate(snapshot: Snapshot, changedOn: string): BasisUpdate | null {
  const basis = [...snapshot.checks, ...snapshot.clauses].flatMap((item) => item.basis)[0];
  if (!basis) return null;
  return {
    law: basis.label.slice(0, basis.label.indexOf(" 제")),
    article: articlesIn(basis.label)[0],
    changedOn,
    before: "(가상) 이 조항의 이전 내용이 여기에 표시돼요.",
    after: "(가상) 바뀐 내용이 여기에 표시돼요.",
    url: basis.url,
    example: true,
  };
}
