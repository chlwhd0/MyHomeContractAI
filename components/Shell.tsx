"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { update, useApp } from "../lib/app-state";
import { RETENTION_NOTICE } from "../lib/limits";
import { Icon } from "./Icon";
import { LoginModal, Modal } from "./Modal";

type Props = {
  title?: string;
  back?: () => void;
  tab: "home" | "analyze" | "contracts" | "settings";
  footer?: ReactNode;
  /** 저장하지 않은 해설처럼, 다른 메뉴로 가기 전에 물어볼 때 쓴다. */
  guard?: (go: () => void) => void;
  children: ReactNode;
};

export function Shell({ title, back, tab, footer, guard, children }: Props) {
  const router = useRouter();
  const app = useApp();
  const [modal, setModal] = useState<null | "login" | "contracts" | "logout">(null);
  const close = () => setModal(null);
  const move = (go: () => void) => (guard ? guard(go) : go());
  const tabs: [Props["tab"], string, () => void][] = [
    ["home", "홈", () => move(() => router.push("/"))],
    ["analyze", "계약 분석", () => move(() => router.push("/analyze"))],
    ["contracts", "내 계약서", () => (app.loggedIn ? move(() => router.push("/contracts")) : setModal("contracts"))],
    ["settings", "설정", () => move(() => router.push("/settings"))],
  ];

  return (
    <div className="shell">
      <header className="header">
        {back ? (
          <button className="icon" onClick={back} aria-label="뒤로">
            <Icon name="back" />
          </button>
        ) : title ? (
          <span />
        ) : (
          <span className="brand">내집계약 AI</span>
        )}
        <span className="title">{title}</span>
        <button className="text-button" onClick={() => setModal(app.loggedIn ? "logout" : "login")}>
          {app.loggedIn ? "로그아웃" : "로그인"}
        </button>
      </header>
      <main className="main">{children}</main>
      {footer && <div className="footer">{footer}</div>}
      <nav className="nav" aria-label="하단 메뉴">
        {tabs.map(([key, label, go]) => (
          <button key={key} aria-current={tab === key ? "page" : undefined} onClick={go}>
            <Icon name={key} />
            {label}
          </button>
        ))}
      </nav>
      {(modal === "login" || modal === "contracts") && (
        <LoginModal onClose={close} onDone={modal === "contracts" ? () => router.push("/contracts") : undefined} />
      )}
      {modal === "logout" && (
        <Modal title="로그아웃할까요?" onClose={close}>
          <p>로그아웃하면 저장한 계약과 이용권은 다시 로그인할 때 볼 수 있어요. {RETENTION_NOTICE}</p>
          <button
            className="btn primary"
            onClick={() => {
              update(() => ({ loggedIn: false }));
              close();
              router.push("/");
            }}
          >
            로그아웃
          </button>
          <button className="btn" onClick={close}>
            취소
          </button>
        </Modal>
      )}
    </div>
  );
}
