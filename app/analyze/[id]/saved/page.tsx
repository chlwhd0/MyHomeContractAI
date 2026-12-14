"use client";

import { useParams, useRouter } from "next/navigation";
import { Shell } from "../../../../components/Shell";
import { useApp } from "../../../../lib/app-state";
import { formatDeposit } from "../../../../lib/fields";

export default function SavedDone() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const record = useApp().saved.find((s) => s.id === id);
  return (
    <Shell tab="analyze" title="저장 완료" back={() => router.push(`/analyze/${id}/result`)}>
      <p className="note ok" role="status">
        저장했어요. 내 계약서에서 언제든 다시 볼 수 있고, 직접 삭제할 수도 있어요.
      </p>
      {record && (
        <div className="card">
          <strong>{record.fields.contract_type}</strong>
          <p className="sub">
            {record.date} 분석 · 보증금 {formatDeposit(record.fields.deposit!)}
          </p>
        </div>
      )}
      <button className="btn" onClick={() => router.push("/")}>
        홈으로
      </button>
      <button className="btn primary" onClick={() => router.push("/contracts")}>
        내 계약서 보기
      </button>
    </Shell>
  );
}
