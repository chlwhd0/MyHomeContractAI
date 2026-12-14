"use client";

/** COMMON-01: 어느 화면에서나 쓰는 연결 끊김 창. */
export function NetworkModal({ onRetry, onClose }: { onRetry: () => void; onClose: () => void }) {
  return (
    <div className="scrim center">
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="net-title">
        <h2 id="net-title">연결이 끊겼어요</h2>
        <p>네트워크를 확인해 주세요. 입력한 내용은 그대로 있어요.</p>
        <button className="btn primary" onClick={onRetry} autoFocus>
          다시 시도
        </button>
        <button className="btn" onClick={onClose}>
          닫기
        </button>
      </div>
    </div>
  );
}
