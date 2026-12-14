"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Shell } from "../components/Shell";

export default function Home() {
  const router = useRouter();
  const [soon, setSoon] = useState(false);
  return (
    <Shell tab="home">
      <h1>계약서, 어렵지 않게 확인하세요</h1>
      <p className="sub">가입 없이 바로 시작할 수 있어요.</p>
      <button className="card" onClick={() => router.push("/analyze")}>
        <strong>계약 분석</strong>
        <span className="sub">계약서를 올리면 핵심 조항을 쉬운 말로 풀어드려요.</span>
      </button>
      <button className="card" onClick={() => setSoon(true)}>
        <strong>내 계약서</strong>
        <span className="sub">{soon ? "준비 중이에요" : "저장 기록 · 로그인 필요"}</span>
      </button>
      <p className="note">
        AI는 이 계약이 안전한지 판단하지 않아요. 계약서에 적힌 내용을 쉬운 말로 풀어 확인할 항목을 알려드려요.
      </p>
    </Shell>
  );
}
