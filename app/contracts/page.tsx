"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "../../components/Icon";
import { LoginModal } from "../../components/Modal";
import { Shell } from "../../components/Shell";
import { EXAMPLE, useApp } from "../../lib/app-state";
import { formatDeposit } from "../../lib/fields";

export default function Contracts() {
  const router = useRouter();
  const app = useApp();
  const [login, setLogin] = useState(false);
  return (
    <Shell tab="contracts">
      <h1>내 계약서</h1>
      {app.loggedIn ? (
        <>
          <p className="sub">저장한 계약 기록이에요. 본인 계정에서만 보여요.</p>
          <div className="list">
            {[...app.saved, EXAMPLE].map((r) => (
              <button key={r.id} onClick={() => router.push(`/contracts/${r.id}`)}>
                <Icon name="analyze" />
                <span>
                  <strong>
                    {r.fields.contract_type}
                    {r.example && " · 예시"}
                  </strong>
                  <span className="sub">
                    {r.date} 분석 · 보증금 {formatDeposit(r.fields.deposit!)}
                  </span>
                </span>
                <em className={app.paid.includes(r.id) ? "pill deep" : "pill"}>{app.paid.includes(r.id) ? "심층" : "기본"}</em>
              </button>
            ))}
          </div>
          <p className="note warn">미확정 · 기록 보관 기간은 정해지지 않았어요. 삭제는 직접 할 수 있어요.</p>
        </>
      ) : (
        <>
          <p className="sub">로그인하면 저장한 계약을 볼 수 있어요.</p>
          <button className="btn primary" onClick={() => setLogin(true)}>
            로그인
          </button>
        </>
      )}
      {login && <LoginModal onClose={() => setLogin(false)} />}
    </Shell>
  );
}
