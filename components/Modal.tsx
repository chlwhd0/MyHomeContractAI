"use client";

import { useEffect, type ReactNode } from "react";
import { update } from "../lib/app-state";

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="scrim center">
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function LoginModal({ onDone, onClose }: { onDone?: () => void; onClose: () => void }) {
  return (
    <Modal title="로그인" onClose={onClose}>
      <p>로그인하면 저장, 내 계약서, 심층 분석을 이용할 수 있어요. 인증을 마치거나 취소하면 보던 화면으로 돌아가요.</p>
      <p className="note">미확정 · 인증 방식은 아직 정해지지 않았어요(시안).</p>
      <button
        className="btn primary"
        onClick={() => {
          update(() => ({ loggedIn: true }));
          onClose();
          onDone?.();
        }}
      >
        인증 완료(모의)
      </button>
      <button className="btn" onClick={onClose}>
        취소
      </button>
    </Modal>
  );
}
