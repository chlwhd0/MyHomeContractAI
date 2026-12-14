"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoginModal } from "../components/Modal";
import { Shell } from "../components/Shell";
import { useApp } from "../lib/app-state";

export default function Home() {
  const router = useRouter();
  const app = useApp();
  const [login, setLogin] = useState(false);
  return (
    <Shell tab="home">
      <h1>계약서, 어렵지 않게 확인하세요</h1>
      <p className="sub">{app.loggedIn ? "로그인됨 · 저장한 계약은 내 계약서에서 볼 수 있어요." : "가입 없이 바로 시작할 수 있어요."}</p>
      <button className="card" onClick={() => router.push("/analyze")}>
        <strong>계약 분석</strong>
        <span className="sub">계약서를 올리면 핵심 조항을 쉬운 말로 풀어드려요.</span>
      </button>
      <button className="card" onClick={() => (app.loggedIn ? router.push("/contracts") : setLogin(true))}>
        <strong>내 계약서</strong>
        <span className="sub">{app.loggedIn ? "저장한 기록 보기" : "저장 기록 · 로그인 필요"}</span>
      </button>
      {app.loggedIn && (
        <button className="card" onClick={() => router.push("/settings")}>
          <strong>설정</strong>
          <span className="sub">내 계정 · 알림 · 앱 설정</span>
        </button>
      )}
      <p className="note">
        AI는 이 계약이 안전한지 판단하지 않아요. 계약서에 적힌 내용을 쉬운 말로 풀어 확인할 항목을 알려드려요.
      </p>
      {login && <LoginModal onClose={() => setLogin(false)} onDone={() => router.push("/contracts")} />}
    </Shell>
  );
}
