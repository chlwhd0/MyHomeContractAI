"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "../../components/Icon";
import { LoginModal } from "../../components/Modal";
import { Shell } from "../../components/Shell";
import { useApp } from "../../lib/app-state";

export default function Settings() {
  const router = useRouter();
  const app = useApp();
  const [login, setLogin] = useState(false);
  const items: [string, string, string][] = [
    ["account", "내 계정", "로그인 방식 · 이용권 · 저장한 계약"],
    ["alerts", "알림 설정", "계약 갱신 · 만료일 알림"],
    ["text-size", "글자 크기", app.large ? "크게" : "보통"],
    ["privacy", "개인정보·데이터", "저장 · 삭제 · 보관 안내"],
    ["guide", "이용 안내", "AI 해설을 볼 때 알아둘 점"],
    ["contact", "문의하기", "미확정"],
  ];
  const open = (key: string) =>
    key === "account" && !app.loggedIn ? setLogin(true) : router.push(`/settings/${key}`);
  return (
    <Shell tab="settings">
      <h1>설정</h1>
      <p className="sub">계정과 앱 설정을 관리해요.</p>
      <div className="list">
        {items.map(([key, name, text]) => (
          <button key={key} onClick={() => open(key)}>
            <span>
              <strong>{name}</strong>
              <span className="sub">{text}</span>
            </span>
            <Icon name="next" size={18} />
          </button>
        ))}
      </div>
      <p className="sub">앱 버전 · 시안 (출시 전)</p>
      {login && <LoginModal onClose={() => setLogin(false)} onDone={() => router.push("/settings/account")} />}
    </Shell>
  );
}
