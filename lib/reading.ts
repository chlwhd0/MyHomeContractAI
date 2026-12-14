export const READING_STEPS = ["파일 확인 중", "글자 읽는 중", "항목 정리 중"] as const;

export type ReadingLimits = {
  stepMs: number;
  cancelAfterMs: number;
  slowAfterMs: number;
  timeoutMs: number;
};

export const READING_LIMITS: ReadingLimits = {
  stepMs: 1_500,
  cancelAfterMs: 2_000,
  slowAfterMs: 30_000,
  timeoutMs: 90_000,
};

/** 읽기를 시작한 뒤 지난 시간에 따라 화면에 무엇을 보여 줄지 정한다. */
export function readingPhase(elapsedMs: number, limits: ReadingLimits = READING_LIMITS) {
  return {
    step: Math.min(Math.floor(elapsedMs / limits.stepMs), READING_STEPS.length - 1),
    showCancel: elapsedMs >= limits.cancelAfterMs,
    slow: elapsedMs >= limits.slowAfterMs,
    timedOut: elapsedMs >= limits.timeoutMs,
  };
}

export type FailureReason = "blur" | "network" | "timeout" | "server" | "masking";

export const FAILURE_MESSAGES: Record<FailureReason, string> = {
  blur: "사진이 흐려 글자를 알아볼 수 없었어요. 밝은 곳에서 다시 찍어 주세요.",
  network: "연결이 끊겼어요. 네트워크를 확인해 주세요.",
  timeout: "읽는 데 너무 오래 걸렸어요.",
  server: "읽는 중에 서버에서 문제가 생겼어요.",
  masking: "주민등록번호를 가렸는지 확인할 수 없어, 계약서를 밖으로 보내지 않았어요.",
};
