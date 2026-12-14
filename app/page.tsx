"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "../components/Icon";
import { LoginModal } from "../components/Modal";
import { Shell } from "../components/Shell";
import { useApp } from "../lib/app-state";

export default function Home() {
  const router = useRouter();
  const app = useApp();
  const [login, setLogin] = useState(false);
  return (
    <Shell tab="home">
      <div className="intro">
        <h1>계약서, 어렵지 않게 확인하세요</h1>
        <p className="sub">{app.loggedIn ? "로그인됨 · 저장한 계약은 내 계약서에서 볼 수 있어요." : "가입 없이 바로 시작할 수 있어요."}</p>
      </div>
      <button className="hero" onClick={() => router.push("/analyze")}>
        <Icon name="analyze" size={32} />
        <strong>계약 분석</strong>
        <span>계약서를 올리면 핵심 조항을 쉬운 말로 풀어드려요.</span>
        <svg className="art" viewBox="0 0 120 90" aria-hidden="true">
          <circle cx="68" cy="84" r="44" fill="#ffffff" opacity="0.14" />
          <g transform="rotate(14 72 54)">
            <rect x="44" y="20" width="56" height="74" rx="6" fill="#ffffff" />
            <path d="M54 36h34M54 46h36M54 56h28M54 66h32" stroke="#9fc0d6" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
        <span className="go" aria-hidden="true">
          <Icon name="next" />
        </span>
      </button>
      <div className="list separate">
        <button onClick={() => (app.loggedIn ? router.push("/contracts") : setLogin(true))}>
          <Icon name="contracts" />
          <span>
            <strong>내 계약서</strong>
            <span className="sub">{app.loggedIn ? "저장한 기록 보기" : "저장 기록 · 로그인 필요"}</span>
          </span>
          <Icon name="next" size={18} />
        </button>
        {app.loggedIn && (
          <button onClick={() => router.push("/settings")}>
            <Icon name="settings" />
            <span>
              <strong>설정</strong>
              <span className="sub">내 계정 · 알림 · 앱 설정</span>
            </span>
            <Icon name="next" size={18} />
          </button>
        )}
      </div>
      <p className="note">
        AI는 이 계약이 안전한지 판단하지 않아요. 계약서에 적힌 내용을 쉬운 말로 풀어 확인할 항목을 알려드려요.
      </p>
      {login && <LoginModal onClose={() => setLogin(false)} onDone={() => router.push("/contracts")} />}
    </Shell>
  );
}
