import { rentTotal, type Basis, type Check, type Clause } from "../lib/explain";
import { formatDate, formatDeposit, type Fields } from "../lib/fields";

export function BasisLinks({ items }: { items: Basis[] }) {
  return items.map((b) => (
    <a className="basis" key={b.label} href={b.url} target="_blank" rel="noreferrer">
      근거: {b.label}
    </a>
  ));
}

export function Intro({ kind, ai }: { kind: string; ai?: boolean }) {
  return (
    <>
      <p className="note warn">먼저 알아두세요. 이 해설은 계약이 안전한지 판단한 결과가 아니에요.</p>
      <span className="badge">
        {kind} · {ai ? "AI 해설" : "예시 해설"}
      </span>
      <p className="note">
        {ai
          ? "AI가 확인한 값으로 만든 해설이에요. 틀릴 수 있으니 원문과 근거를 확인하세요. 계약서 파일은 AI에 보내지 않았어요."
          : "AI가 만든 해설이 아니라, 확인한 값에 맞춰 미리 써 둔 시연용 문장이에요."}
      </p>
    </>
  );
}

export function Summary({ fields }: { fields: Fields }) {
  const total = rentTotal(fields);
  return (
    <>
      <h2>내가 확인한 계약 내용</h2>
      <div className="card">
        <strong>{fields.contract_type}</strong>
        <p>보증금 {formatDeposit(fields.deposit!)}</p>
        <p>월세 {fields.monthly_rent ? formatDeposit(fields.monthly_rent) : "0원"}</p>
        <p>
          기간 {formatDate(fields.start_date!)} ~ {formatDate(fields.end_date!)}
        </p>
        {total && <p className="sub">기간 동안 월세 합계: {total}</p>}
      </div>
    </>
  );
}

type Changed = Record<string, string>;

const ChangedBadge = ({ date }: { date?: string }) =>
  date ? <span className="badge changed">근거 변경 {date}</span> : null;

export function Checks({ items: checks, changed }: { items: Check[]; changed?: Changed }) {
  return (
    <>
      <h2>먼저 확인할 것 {checks.length}가지</h2>
      {checks.map((check, i) => (
        <article className="card" key={check.title}>
          <strong>
            {i + 1}. {check.title}
          </strong>
          <ChangedBadge date={changed?.[check.title]} />
          <p>{check.body}</p>
          <BasisLinks items={check.basis} />
        </article>
      ))}
    </>
  );
}

export function ClauseCard({ clause, detailed, changed }: { clause: Clause; detailed?: boolean; changed?: Changed }) {
  return (
    <article className="card">
      <strong>{clause.title}</strong>
      <ChangedBadge date={changed?.[clause.title]} />
      {clause.source && <p className="sub">계약서: “{clause.source}” (예시 문구)</p>}
      <p>{clause.easy}</p>
      {detailed && clause.note && <p className="sub">알아둘 점: {clause.note}</p>}
      {clause.ask && <p>이렇게 물어보세요: “{clause.ask}”</p>}
      <BasisLinks items={clause.basis} />
    </article>
  );
}
