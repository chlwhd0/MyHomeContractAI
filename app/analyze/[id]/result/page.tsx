"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { request } from "../../../../components/api";
import { Checks, ClauseCard, Intro, Summary } from "../../../../components/Explain";
import { LoginModal, Modal } from "../../../../components/Modal";
import { Shell } from "../../../../components/Shell";
import { useAiExplanation } from "../../../../components/useAiExplanation";
import { AiProgress } from "../../../../components/AiProgress";
import { useContract } from "../../../../components/useContract";
import { useChanges } from "../../../../components/Changes";
import { keep, today, update, useApp } from "../../../../lib/app-state";
import { basicView } from "../../../../lib/snapshot";
import { RETENTION_NOTICE } from "../../../../lib/limits";

export default function Result() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const app = useApp();
  const { contract, saved, fallback } = useContract(id);
  const [login, setLogin] = useState<null | (() => void)>(null);
  const [leaving, setLeaving] = useState<null | (() => void)>(null);
  // 결제해서 저장한 계약은 심층 해설로만 보여 준다.
  const deepOnly = Boolean(saved) && app.paid.includes(id);
  // 저장한 해설이 있으면 AI를 다시 부르지 않는다.
  const frozen = saved?.snapshots?.basic;
  const ai = useAiExplanation(id, deepOnly || frozen ? undefined : contract?.fields);
  const { notice, changed } = useChanges(frozen);
  useEffect(() => {
    if (!saved || saved.example || frozen || ai.status !== "ai" || !contract) return;
    keep(id, { basic: basicView(saved.fields, saved.sample, ai.data, today()) });
  }, [saved, frozen, ai, contract, id]);
  useEffect(() => {
    if (deepOnly) router.replace(`/analyze/${id}/deep`);
  }, [deepOnly, id, router]);

  if (!contract || deepOnly) return fallback;
  const { sample } = contract;
  const fields = frozen && saved ? saved.fields : contract.fields;
  const loading = !frozen && ai.status === "loading";
  const view = frozen ?? basicView(fields, sample, ai.status === "ai" ? ai.data : null, today());

  const needLogin = (then: () => void) => (app.loggedIn ? then() : setLogin(() => then));
  const save = () =>
    needLogin(() => {
      update((s) => ({ saved: [{ id, fields, sample, date: today(), snapshots: { basic: view } }, ...s.saved.filter((x) => x.id !== id)] }));
      router.push(`/analyze/${id}/saved`);
    });
  const guard = saved ? undefined : (go: () => void) => setLeaving(() => go);
  return (
    <Shell
      tab="analyze"
      title="계약 해설 · 기본"
      back={() => router.push(saved ? (saved.example ? "/contracts/example" : `/contracts/${id}`) : `/analyze/${id}`)}
      guard={guard}
      footer={
        <>
          <button className="btn" onClick={() => router.push(app.paid.includes(id) ? `/analyze/${id}/deep` : `/analyze/${id}/deep-intro`)}>
            심층 분석 (유료)
          </button>
          {saved ? (
            <button className="btn primary" onClick={() => router.push("/contracts")}>
              내 계약서로
            </button>
          ) : (
            <button className="btn primary" disabled={loading} onClick={save}>
              저장하기
            </button>
          )}
        </>
      }
    >
      <Intro kind="무료 기본 분석" ai={loading || view.ai} />
      {notice}
      <Summary fields={fields} />
      {loading ? (
        <>
          <AiProgress title="AI가 해설을 만들고 있어요" usual={10} />
          {[0, 1, 2].map((n) => (
            <div className="skeleton" key={n} aria-hidden="true" />
          ))}
        </>
      ) : (
        <>
          {!frozen && ai.status === "fallback" && (
            <p className="note warn" role="status">
              AI 해설을 불러오지 못해 예시 해설을 보여드려요.
            </p>
          )}
          <Checks items={view.checks} changed={changed} />
          <h2>조항별 쉬운 해설</h2>
          {view.clauses.length ? (
            view.clauses.map((c) => <ClauseCard key={c.title} clause={c} changed={changed} />)
          ) : (
            <p className="note">이 계약의 조항을 읽는 기능은 아직 연결되지 않았어요. 원문을 직접 확인해 주세요.</p>
          )}
        </>
      )}
      <p className="note">AI는 이 계약이 안전한지 판단하지 않아요. 중요한 내용은 공식 자료나 전문가에게 확인하세요.</p>
      <p className="sub">저장하면 내 계약서에 보관돼요. {RETENTION_NOTICE}</p>
      {!saved && (
        <button className="btn" onClick={() => setLeaving(() => () => router.push("/"))}>
          저장 없이 나가기
        </button>
      )}

      {login && <LoginModal onClose={() => setLogin(null)} onDone={login} />}
      {leaving && !login && (
        <Modal title="저장하지 않고 나갈까요?" onClose={() => setLeaving(null)}>
          <p>나가면 올린 계약서와 분석 결과(임시 데이터)가 삭제돼요. 삭제 후에는 되돌릴 수 없어요.</p>
          <button
            className="btn primary"
            onClick={() => {
              setLeaving(null);
              save();
            }}
          >
            저장하기 (로그인 필요)
          </button>
          <button
            className="btn"
            onClick={async () => {
              await request(`/api/contracts/${id}`, { method: "DELETE" }).catch(() => {});
              leaving();
            }}
          >
            삭제하고 나가기
          </button>
          <button className="btn" onClick={() => setLeaving(null)}>
            계속 보기
          </button>
        </Modal>
      )}
    </Shell>
  );
}
