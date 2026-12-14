"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { LoginModal } from "../../../../components/Modal";
import { Shell } from "../../../../components/Shell";
import { useApp } from "../../../../lib/app-state";

const ITEMS = [
  ["조항별 상세 해설 6가지", "보증금 반환 시기, 원상복구, 수리 책임, 월세 연체, 갱신·자동 연장, 금액 인상 (무료는 3가지)"],
  ["조항 간 연결 보기", "보증금·원상복구처럼 서로 영향을 주는 조항을 함께 설명"],
  ["단계별 할 일", "계약 전 · 잔금·입주 날 · 사는 동안 · 나갈 때"],
  ["임대인께 물어볼 질문 6개", "계약 전에 확인하면 좋은 질문을 정리"],
  ["특약 예시 문장 3개", "계약서에 적어 볼 수 있는 문장 (전문가 확인 필요)"],
];

export default function DeepIntro() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const app = useApp();
  const [login, setLogin] = useState(false);
  const back = () => router.push(`/analyze/${id}/result`);
  const pay = () => router.push(`/analyze/${id}/pay`);
  return (
    <Shell
      tab="analyze"
      title="심층 분석 안내"
      back={back}
      footer={
        <>
          <button className="btn" onClick={back}>
            돌아가기
          </button>
          <button className="btn primary" onClick={() => (app.loggedIn ? pay() : setLogin(true))}>
            심층 분석 이용
          </button>
        </>
      }
    >
      <h1>더 깊이 이해하는 계약</h1>
      <p className="sub">심층 분석은 같은 계약을 더 자세히 풀어드리는 유료 옵션(시안)이에요.</p>
      <p className="note">심층은 설명이 더 깊고 항목이 더 많아요. 정확도와 안전 기준은 무료 기본 분석과 같아요.</p>
      {ITEMS.map(([name, text]) => (
        <div className="card" key={name}>
          <strong>{name}</strong>
          <span className="sub">{text}</span>
        </div>
      ))}
      <p className="note warn">미확정 · 가격·결제 방식·인증 방식은 아직 정해지지 않았어요(시안).</p>
      {login && <LoginModal onClose={() => setLogin(false)} onDone={pay} />}
    </Shell>
  );
}
