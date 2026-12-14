import { rentTotal, type Basis, type Check, type Clause } from "../lib/explain";
import { formatDate, formatDeposit, type Fields } from "../lib/fields";
import { Icon } from "./Icon";

export function BasisLinks({ items }: { items: Basis[] }) {
  if (!items.length) return null;
  return (
    <ul className="basis-list">
      {items.map((b) => (
        <li key={b.label}>
          <a className="basis" href={b.url} target="_blank" rel="noreferrer">
            <span>근거: {b.label}</span>
            <Icon name="link" size={14} />
          </a>
        </li>
      ))}
    </ul>
  );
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
      <div className="card summary">
        <p className="kind">{fields.contract_type}</p>
        <dl>
          <div className="deposit">
            <dt>보증금</dt>
            <dd>{formatDeposit(fields.deposit!)}</dd>
          </div>
          <div>
            <dt>월세</dt>
            <dd>{fields.monthly_rent ? formatDeposit(fields.monthly_rent) : "0원"}</dd>
          </div>
          <div>
            <dt>기간</dt>
            <dd>
              {formatDate(fields.start_date!)} ~ {formatDate(fields.end_date!)}
            </dd>
          </div>
        </dl>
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
        <article className="card check" key={check.title}>
          <b className="num" aria-hidden="true">
            {i + 1}
          </b>
          <h3>{check.title}</h3>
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
    <article className="card clause">
      <h3>{clause.title}</h3>
      <ChangedBadge date={changed?.[clause.title]} />
      {clause.source && <p className="quote">계약서: “{clause.source}” (예시 문구)</p>}
      <p>{clause.easy}</p>
      {detailed && clause.note && <p className="sub">알아둘 점: {clause.note}</p>}
      {clause.ask && (
        <p className="ask">
          <span>이렇게 물어보세요</span>“{clause.ask}”
        </p>
      )}
      <BasisLinks items={clause.basis} />
    </article>
  );
}
