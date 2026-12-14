"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Checks, ClauseCard, Intro, Summary } from "../../../../components/Explain";
import { Shell } from "../../../../components/Shell";
import { useAiExplanation } from "../../../../components/useAiExplanation";
import { useContract } from "../../../../components/useContract";
import { today, update, useApp } from "../../../../lib/app-state";
import { clausesFor, isHousing, LINKS, questionsFor, SPECIAL_TERMS, STAGES } from "../../../../lib/explain";

export default function Deep() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const app = useApp();
  const { contract, saved, fallback } = useContract(id);
  const [failed, setFailed] = useState(false);
  const allowed = app.loggedIn && app.paid.includes(id);
  const ai = useAiExplanation(id, allowed ? contract?.fields : undefined, "deep");

  useEffect(() => {
    // 저장 상태를 읽은 뒤에 판단한다.
    const timer = setTimeout(() => !allowed && router.replace(`/analyze/${id}/deep-intro`), 300);
    return () => clearTimeout(timer);
  }, [allowed, id, router]);

  if (!contract || !allowed) return fallback;
  const { fields, sample } = contract;
  const basic = () => router.push(`/analyze/${id}/result`);
  // 저장한 계약은 기본 해설로 돌아가지 않고 기록으로 돌아간다.
  const record = () => router.push(`/contracts/${id}`);

  if (failed) {
    return (
      <Shell tab="analyze" title="심층 실패 · 기본 유지" back={() => setFailed(false)}>
        <p className="note error" role="alert">
          심층 해설을 불러오지 못했어요. 자동으로 최대 2번 다시 시도했어요.
        </p>
        <div className="card">
          <strong>{saved ? "저장한 기록은 그대로 있어요" : "기본 결과는 그대로 있어요"}</strong>
          <span className="sub">{saved ? "" : "기본 해설은 계속 볼 수 있어요. "}이용권은 차감되지 않았어요(모의).</span>
        </div>
        <button className="btn" onClick={saved ? record : basic}>
          {saved ? "계약 기록으로" : "기본 결과 보기"}
        </button>
        <button className="btn primary" onClick={() => setFailed(false)}>
          다시 시도
        </button>
      </Shell>
    );
  }

  const generated = ai.status === "ai" ? ai.data : null;
  // AI가 쓴 조항 해설 뒤에, 값으로 계산하는 갱신·증액 안내를 붙인다.
  const template = sample ? clausesFor(fields) : [];
  const clauses = generated ? [...generated.clauses, ...template.filter((c) => !c.source)] : template;
  const links = generated?.links ?? LINKS.slice(0, fields.monthly_rent ? 3 : 2);
  const questions = generated?.questions ?? questionsFor(fields);
  const terms = generated?.terms ?? SPECIAL_TERMS;
  const save = () => {
    update((s) => ({ saved: [{ id, fields, sample, date: today() }, ...s.saved.filter((x) => x.id !== id)] }));
    router.push(`/analyze/${id}/saved`);
  };

  return (
    <Shell
      tab="analyze"
      title="계약 해설 · 심층"
      back={saved ? record : basic}
      footer={
        <>
          <button className="btn" onClick={() => setFailed(true)}>
            오류 예시 보기
          </button>
          {saved ? (
            <button className="btn primary" onClick={() => router.push("/contracts")}>
              내 계약서로
            </button>
          ) : (
            <button className="btn primary" onClick={save}>
              저장하기
            </button>
          )}
        </>
      }
    >
      <Intro kind="심층 분석" ai={ai.status === "ai"} />
      <Summary fields={fields} />
      {ai.status === "loading" ? (
        <>
          <p className="note" role="status">
            AI가 심층 해설을 만들고 있어요. 1분 가까이 걸릴 수 있어요.
          </p>
          {[0, 1, 2].map((n) => (
            <div className="skeleton" key={n} aria-hidden="true" />
          ))}
        </>
      ) : (
        <>
          {ai.status === "fallback" && (
            <p className="note warn" role="status">
              AI 해설을 불러오지 못해 예시 해설을 보여드려요.
            </p>
          )}
        <Checks fields={fields} items={generated?.checks} />
        {clauses.length > 0 && (
          <>
            <h2>조항별 상세 해설 {clauses.length}가지</h2>
            {clauses.map((c) => (
              <ClauseCard key={c.title} clause={c} detailed />
            ))}
          </>
        )}
        {isHousing(fields) ? (
          <>
            <h2>조항끼리 서로 영향을 줘요</h2>
            <div className="card">
              {links.map((l) => (
                <p key={l}>• {l}</p>
              ))}
            </div>
            <h2>단계별로 할 일</h2>
            <p className="sub">이 단계 안내는 누구에게나 같은 고정 문장이에요.</p>
            {STAGES.map(([stage, items]) => (
              <div className="card" key={stage}>
                <strong>{stage}</strong>
                {items.map((i) => (
                  <p key={i}>• {i}</p>
                ))}
              </div>
            ))}
            <h2>임대인께 물어볼 질문</h2>
            <ol className="card questions">
              {questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
            <h2>특약으로 적어 볼 문장 (예시)</h2>
            <div className="card">
              {terms.map((t) => (
                <p key={t}>• “{t}”</p>
              ))}
              <p className="sub">집주인과 합의해야 넣을 수 있어요. 넣기 전에 전문가에게 확인하세요.</p>
            </div>
          </>
        ) : (
          <p className="note">이 계약 유형의 상세 해설은 공식 근거를 아직 확보하지 못했어요.</p>
        )}
        </>
      )}
      <p className="note">AI는 이 계약이 안전한지 판단하지 않아요. 계약서에 적힌 내용을 쉬운 말로 풀어 확인할 항목을 알려드려요.</p>
    </Shell>
  );
}
