"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Shell } from "../../../components/Shell";
import { update, useApp } from "../../../lib/app-state";
import { RETENTION_NOTICE } from "../../../lib/limits";

const Info = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="card">
    <strong>{name}</strong>
    <span className="sub">{children}</span>
  </div>
);

export default function SettingPage() {
  const { page } = useParams<{ page: string }>();
  const router = useRouter();
  const app = useApp();
  const [notice, setNotice] = useState(false);

  const toggle = (key: "renew" | "expiry", name: string) => (
    <button
      className="card"
      aria-pressed={app.alerts[key]}
      onClick={() => update((s) => ({ alerts: { ...s.alerts, [key]: !s.alerts[key] } }))}
    >
      <strong>{name}</strong>
      <span className="sub">{app.alerts[key] ? "켜짐 · 눌러서 끄기" : "꺼짐 · 눌러서 켜기"}</span>
    </button>
  );

  const pages: Record<string, [string, ReactNode]> = {
    account: [
      "내 계정",
      app.loggedIn ? (
        <>
          <Info name="로그인 방식">미확정</Info>
          <Info name="이용권">{app.paid.length ? `심층 분석 ${app.paid.length}건 (모의)` : "없음"} · 미확정</Info>
          <Info name="저장한 계약">{app.saved.length + 1}건 (예시 1건 포함)</Info>
          <button className="btn" onClick={() => setNotice(true)}>
            계정 삭제 (미확정)
          </button>
          {notice && <p className="note warn">계정 삭제 방법은 아직 정해지지 않았어요(시안).</p>}
        </>
      ) : (
        <p className="note">로그인 후 볼 수 있어요.</p>
      ),
    ],
    alerts: [
      "알림 설정",
      <>
        {toggle("renew", "계약 갱신 요청 시기 알림")}
        {toggle("expiry", "계약 만료일 알림")}
        <p className="note warn">미확정 · 알림 방법(앱 알림·문자)은 아직 정해지지 않았어요. 시안이라 실제 알림은 오지 않아요.</p>
      </>,
    ],
    "text-size": [
      "글자 크기",
      <>
        {[false, true].map((large) => (
          <button className="card" key={String(large)} aria-pressed={app.large === large} onClick={() => update(() => ({ large }))}>
            <strong>{large ? "크게" : "보통"}</strong>
            <span className="sub">{app.large === large ? "선택됨" : "눌러서 선택"}</span>
          </button>
        ))}
        <p className="note">시안이라 화면의 글자 크기는 실제로 바뀌지 않아요.</p>
      </>,
    ],
    privacy: [
      "개인정보·데이터",
      <>
        <Info name="올린 계약서와 분석 결과">{RETENTION_NOTICE}</Info>
        <Info name="AI에 보내는 것">확인한 계약 유형·금액·기간만 보내요. 계약서 파일은 보내지 않아요.</Info>
        <Info name="저장한 계약">내 계약서에서 직접 삭제할 수 있어요.</Info>
        <Info name="보관 기간">미확정</Info>
        <Info name="개인정보 처리방침">미확정 · 준비 중</Info>
      </>,
    ],
    guide: [
      "이용 안내",
      <>
        <Info name="AI 해설은 참고용이에요">AI는 계약이 안전한지 판단하지 않아요.</Info>
        <Info name="중요한 내용은 직접 확인">공식 자료나 전문가에게 확인하세요.</Info>
        <Info name="이용약관">미확정 · 준비 중</Info>
      </>,
    ],
    contact: [
      "문의하기",
      <>
        <Info name="문의 창구">미확정</Info>
        <p className="note warn">문의 방법은 아직 정해지지 않았어요(시안).</p>
      </>,
    ],
  };
  const [title, body] = pages[page] ?? ["설정", <p className="note" key="x">없는 화면이에요.</p>];

  return (
    <Shell tab="settings" title={title} back={() => router.push("/settings")}>
      {body}
    </Shell>
  );
}
