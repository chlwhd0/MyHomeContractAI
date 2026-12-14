"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  title?: string;
  back?: () => void;
  tab: "home" | "analyze";
  footer?: ReactNode;
  children: ReactNode;
};

export function Shell({ title, back, tab, footer, children }: Props) {
  const router = useRouter();
  const [notice, setNotice] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const soon = () => {
    setNotice(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(false), 2000);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="shell">
      <header className="header">
        {back ? (
          <button className="icon" onClick={back} aria-label="뒤로">
            ←
          </button>
        ) : (
          <span className="brand">내집계약 AI</span>
        )}
        <span className="title">{title}</span>
        <button className="text-button" onClick={soon}>
          로그인
        </button>
      </header>
      <main className="main">{children}</main>
      {footer && <div className="footer">{footer}</div>}
      {notice && (
        <div className="toast" role="status">
          준비 중이에요
        </div>
      )}
      <nav className="nav" aria-label="하단 메뉴">
        <button aria-current={tab === "home" ? "page" : undefined} onClick={() => router.push("/")}>
          홈
        </button>
        <button aria-current={tab === "analyze" ? "page" : undefined} onClick={() => router.push("/analyze")}>
          계약 분석
        </button>
        <button onClick={soon}>내 계약서</button>
        <button onClick={soon}>설정</button>
      </nav>
    </div>
  );
}
