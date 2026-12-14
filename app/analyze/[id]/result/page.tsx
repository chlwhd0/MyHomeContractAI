"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { request, NetworkError } from "../../../../components/api";
import { NetworkModal } from "../../../../components/NetworkModal";
import { Shell } from "../../../../components/Shell";
import { checksFor, isHousing, questionsFor, sampleClauses } from "../../../../lib/explain";
import { formatDate, formatDeposit, formatRent, missingFields, type Fields } from "../../../../lib/fields";

type State = { sample: boolean; confirmed: Fields };

export default function Result() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [saveNotice, setSaveNotice] = useState(false);
  const back = () => router.push(`/analyze/${id}`);

  const load = useCallback(async () => {
    try {
      const state = await request<State>(`/api/contracts/${id}/extraction`);
      if (missingFields(state.confirmed).length > 0) router.replace(`/analyze/${id}`);
      else setData(state);
    } catch (e) {
      if (e instanceof NetworkError) setOffline(true);
      else setError((e as Error).message);
    }
  }, [id, router]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!data) {
    return (
      <Shell tab="analyze" title="계약 해설" back={back}>
        {error ? (
          <div className="center-block">
            <p className="mark">!</p>
            <p role="alert">{error}</p>
            <button className="btn primary" onClick={() => router.push("/analyze/upload")}>
              다시 올리기
            </button>
          </div>
        ) : (
          [0, 1, 2].map((i) => <div className="skeleton" key={i} aria-hidden="true" />)
        )}
        {offline && (
          <NetworkModal
            onClose={() => setOffline(false)}
            onRetry={() => {
              setOffline(false);
              void load();
            }}
          />
        )}
      </Shell>
    );
  }

  const fields = data.confirmed;
  return (
    <Shell
      tab="analyze"
      title="계약 해설"
      back={back}
      footer={
        <>
          <button className="btn" onClick={() => router.push("/")}>
            저장 없이 나가기
          </button>
          <button className="btn primary" onClick={() => setSaveNotice(true)}>
            저장하기
          </button>
        </>
      }
    >
      <span className="badge">예시 해설</span>
      <p className="note">
        AI가 만든 해설이 아니라, 확인한 값에 맞춰 미리 써 둔 시연용 문장이에요. 계약이 안전한지는 판단하지 않아요.
      </p>
      {saveNotice && (
        <p className="note warn" role="status">
          저장은 로그인 기능과 함께 준비 중이에요.
        </p>
      )}

      <h2>내 계약 요약</h2>
      <div className="card">
        <strong>{fields.contract_type}</strong>
        <p className="sub">
          보증금 {formatDeposit(fields.deposit!)} · 월세 {formatRent(fields.monthly_rent!)}
          <br />
          {formatDate(fields.start_date!)} ~ {formatDate(fields.end_date!)}
        </p>
      </div>

      <h2>먼저 확인할 것</h2>
      {checksFor(fields).map((check, i) => (
        <article className="card" key={check.title}>
          <strong>
            {i + 1}. {check.title}
          </strong>
          <p>{check.reason}</p>
          <p className="sub">할 일: {check.action}</p>
          {check.basis ? (
            <a className="basis" href={check.basis.url} target="_blank" rel="noreferrer">
              {check.basis.label}
            </a>
          ) : (
            <span className="badge">공식 근거 미확보</span>
          )}
        </article>
      ))}

      <h2>조항별 쉬운 해설</h2>
      {data.sample && isHousing(fields) ? (
        sampleClauses(fields).map((clause) => (
          <article className="card" key={clause.source}>
            <p className="sub">예시 조항: {clause.source}</p>
            <p>{clause.easy}</p>
          </article>
        ))
      ) : (
        <p className="note">계약서 조항을 읽는 기능은 아직 연결되지 않았어요. 원문을 직접 확인해 주세요.</p>
      )}

      <h2>임대인에게 물어볼 말</h2>
      <ul className="card questions">
        {questionsFor(fields).map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </Shell>
  );
}
