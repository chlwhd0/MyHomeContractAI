"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "../../../../components/Modal";
import { Shell } from "../../../../components/Shell";
import { update } from "../../../../lib/app-state";

export default function Pay() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [outcome, setOutcome] = useState<null | "ok" | "fail">(null);
  const basic = () => router.push(`/analyze/${id}/result`);
  const succeed = () => {
    // 같은 계약의 결제는 한 번만 남긴다.
    update((s) => ({ paid: s.paid.includes(id) ? s.paid : [...s.paid, id] }));
    setOutcome("ok");
  };
  return (
    <Shell tab="analyze" title="결제·이용권" back={() => router.push(`/analyze/${id}/deep-intro`)}>
      <h1>심층 분석 이용권</h1>
      <div className="card">
        <strong>심층 분석에서 더 볼 수 있는 것</strong>
        <p>• 조항별 상세 해설 6가지</p>
        <p>• 조항 간 연결 보기</p>
        <p>• 단계별 할 일</p>
        <p>• 임대인께 물어볼 질문 6개</p>
        <p>• 특약 예시 문장 3개</p>
      </div>
      <dl className="card">
        {[
          ["상품", "심층 분석 · 미확정"],
          ["가격", "미확정"],
          ["결제 수단", "미확정"],
          ["환불·재분석", "미확정"],
        ].map(([k, v]) => (
          <div className="row" key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="note warn">위 항목은 정책 확정 전 자리표시자예요. 실제 결제는 일어나지 않아요(시안).</p>
      <p className="note">결제에 실패하거나 취소해도 무료 기본 결과는 그대로 남아요. 같은 결제가 두 번 빠지지 않도록 막아요.</p>
      <button className="btn primary" onClick={succeed}>
        결제 진행(모의)
      </button>
      <button className="btn" onClick={() => setOutcome("fail")}>
        결제 실패 예시
      </button>
      <button className="btn" onClick={basic}>
        취소 · 기본 결과로
      </button>

      {outcome === "ok" && (
        <Modal title="결제가 완료됐어요(모의)." onClose={() => setOutcome(null)}>
          <p>심층 해설을 바로 볼 수 있어요. 같은 결제가 중복 처리되지 않았는지도 확인했어요.</p>
          <button className="btn primary" onClick={() => router.push(`/analyze/${id}/deep`)}>
            심층 해설 보기
          </button>
        </Modal>
      )}
      {outcome === "fail" && (
        <Modal title="결제를 완료하지 못했어요." onClose={() => setOutcome(null)}>
          <p>무료 기본 결과는 그대로 남아 있어요. 요금이 중복으로 빠지지 않았는지 확인하고 있어요(모의).</p>
          <button className="btn primary" onClick={() => setOutcome(null)}>
            다시 시도
          </button>
          <button className="btn" onClick={basic}>
            기본 결과 보기
          </button>
        </Modal>
      )}
    </Shell>
  );
}
