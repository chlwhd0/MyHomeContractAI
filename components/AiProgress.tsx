"use client";

import { useEffect, useState } from "react";

/**
 * AI 해설을 기다리는 동안의 게이지. 실제 진행률은 알 수 없어 지난 시간으로 계산한 예상값이며,
 * 답이 오기 전에는 95%를 넘지 않는다.
 */
export const estimate = (seconds: number, usual: number) => Math.min(95, Math.round(95 * (1 - Math.exp((-2 * seconds) / usual))));

export function AiProgress({ title, usual }: { title: string; usual: number }) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => setPercent(estimate((Date.now() - start) / 1000, usual)), 300);
    return () => clearInterval(timer);
  }, [usual]);

  return (
    <div className="card progress">
      <p role="status">
        <strong>{title}</strong>
      </p>
      <div
        className="bar"
        role="progressbar"
        aria-label="해설 작성 예상 진행률"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="percent">{percent}%</p>
      <p className="sub">
        {percent >= 90
          ? "거의 다 됐어요. 조금만 더 기다려 주세요."
          : `보통 ${usual}초 안팎 걸려요. 퍼센트는 예상값이에요.`}
      </p>
    </div>
  );
}
