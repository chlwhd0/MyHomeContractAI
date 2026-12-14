"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { request } from "../../../components/api";
import { Modal } from "../../../components/Modal";
import { Shell } from "../../../components/Shell";
import { EXAMPLE, update, useApp } from "../../../lib/app-state";
import { changesFor } from "../../../lib/basis-updates";
import { formatDate, formatDeposit, formatRent } from "../../../lib/fields";

export default function ContractDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const app = useApp();
  const [confirm, setConfirm] = useState(false);
  const record = app.loggedIn ? (id === EXAMPLE.id ? EXAMPLE : app.saved.find((s) => s.id === id)) : undefined;
  const list = () => router.push("/contracts");
  const snapshot = record?.snapshots?.[app.paid.includes(id) ? "deep" : "basic"];
  const changes = snapshot ? changesFor(snapshot).length : 0;

  const remove = async () => {
    await request(`/api/contracts/${id}`, { method: "DELETE" }).catch(() => {});
    update((s) => ({ saved: s.saved.filter((x) => x.id !== id), paid: s.paid.filter((x) => x !== id) }));
    router.replace("/contracts");
  };

  return (
    <Shell tab="contracts" title="계약 기록 상세" back={list}>
      {record ? (
        <>
          <h1>
            {record.fields.contract_type}
            {record.example && " · 예시"}
          </h1>
          <dl className="card">
            {[
              ["보증금", formatDeposit(record.fields.deposit!)],
              ["월세", formatRent(record.fields.monthly_rent!)],
              ["계약 기간", `${formatDate(record.fields.start_date!)} ~ ${formatDate(record.fields.end_date!)}`],
              ["분석", `${app.paid.includes(id) ? "심층" : "기본"} · ${record.date}`],
            ].map(([k, v]) => (
              <div className="row" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="note">이 기록은 본인만 볼 수 있어요.</p>
          {changes > 0 && <p className="note warn">저장한 뒤 근거가 {changes}건 바뀌었어요. 해설에서 확인하세요.</p>}
          <button className="btn primary" onClick={() => router.push(`/analyze/${id}/${app.paid.includes(id) ? "deep" : "result"}`)}>
            {app.paid.includes(id) ? "심층 해설 다시 보기" : "해설 다시 보기"}
          </button>
          {!record.example && (
            <button className="btn" onClick={() => setConfirm(true)}>
              기록 삭제
            </button>
          )}
        </>
      ) : (
        <p className="note">기록을 볼 수 없어요. 로그인 상태를 확인해 주세요.</p>
      )}
      {confirm && (
        <Modal title="삭제 전에 다시 확인할게요" onClose={() => setConfirm(false)}>
          <p>본인 확인 후 삭제해요. 삭제하면 되돌릴 수 없어요.</p>
          <button className="btn primary" onClick={() => void remove()}>
            인증 후 삭제(모의)
          </button>
          <button className="btn" onClick={() => setConfirm(false)}>
            취소
          </button>
        </Modal>
      )}
    </Shell>
  );
}
