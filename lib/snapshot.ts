import { basicClausesFor, checksFor, clausesFor, isHousing, LINKS, questionsFor, SPECIAL_TERMS, type Check, type Clause } from "./explain";
import type { Fields } from "./fields";

/** 저장한 해설의 원본. 한 번 저장하면 다시 만들지 않고 이대로 보여 준다. */
export type Snapshot = {
  createdOn: string;
  ai: boolean;
  checks: Check[];
  clauses: Clause[];
  links?: string[];
  questions?: string[];
  terms?: string[];
};
export type Snapshots = { basic?: Snapshot; deep?: Snapshot };
export type Generated = Omit<Snapshot, "createdOn" | "ai">;

/** AI가 쓴 조항 뒤에, 값으로 계산하는 안내(갱신 시기 등)를 붙인다. */
const withComputed = (generated: Clause[], template: Clause[]) => [...generated, ...template.filter((c) => !c.source)];

export function basicView(fields: Fields, sample: boolean, ai: Generated | null, createdOn: string): Snapshot {
  const template = sample ? basicClausesFor(fields) : [];
  return {
    createdOn,
    ai: ai !== null,
    checks: ai?.checks ?? checksFor(fields),
    clauses: ai ? withComputed(ai.clauses, template) : template,
  };
}

/** 심층은 기본에서 이미 보여 준 설명을 그대로 두고 내용만 더한다. 두 해설의 방향이 달라지지 않게 한다. */
export function deepView(
  fields: Fields,
  sample: boolean,
  ai: Generated | null,
  basic: Snapshot,
  createdOn: string,
): Snapshot {
  const template = sample ? clausesFor(fields) : [];
  const clauses = (ai ? withComputed(ai.clauses, template) : template).map((clause) => {
    const shown = basic.clauses.find((c) => c.title === clause.title);
    return shown ? { ...clause, easy: shown.easy, ask: shown.ask, basis: shown.basis } : clause;
  });
  const housing = isHousing(fields);
  return {
    createdOn,
    ai: ai !== null,
    checks: basic.checks,
    clauses,
    links: ai?.links ?? (housing ? LINKS.slice(0, fields.monthly_rent ? 3 : 2) : []),
    questions: ai?.questions ?? (housing ? questionsFor(fields) : []),
    terms: ai?.terms ?? (housing ? SPECIAL_TERMS : []),
  };
}
