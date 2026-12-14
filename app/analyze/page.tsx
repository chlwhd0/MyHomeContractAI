"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Shell } from "../../components/Shell";
import { RETENTION_NOTICE } from "../../lib/limits";

const STEPS = [
  ["계약서 등록", "촬영하거나 파일 선택"],
  ["정보 확인", "AI가 읽은 내용을 직접 확인·수정"],
  ["해설 보기", "쉬운 말 해설과 공식 근거"],
];

export default function Analyze() {
  const router = useRouter();
  const moving = useRef(false);
  const [busy, setBusy] = useState(false);

  const start = () => {
    if (moving.current) return;
    moving.current = true;
    setBusy(true);
    router.push("/analyze/upload");
  };

  return (
    <Shell
      tab="analyze"
      title="계약서 분석"
      footer={
        <button className="btn primary" onClick={start} disabled={busy}>
          계약서 등록
        </button>
      }
    >
      <p className="sub">촬영하거나 파일을 올리면 핵심 조항을 쉬운 말로 풀어드려요.</p>
      <ol className="flow">
        {STEPS.map(([name, description], index) => (
          <li key={name}>
            <b aria-hidden="true">{index + 1}</b>
            <strong>{name}</strong>
            <span className="sub">{description}</span>
          </li>
        ))}
      </ol>
      <p className="note">로그인 없이 쓸 수 있어요. {RETENTION_NOTICE}</p>
    </Shell>
  );
}
