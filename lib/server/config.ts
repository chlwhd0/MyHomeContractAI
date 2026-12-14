import type { UploadLimits } from "../limits";

function positive(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

// G3 미정: 제안값을 기본으로 쓰고 환경 변수로 바꾼다.
export function uploadLimits(): UploadLimits {
  return {
    maxFiles: Math.floor(positive(process.env.CONTRACT_MAX_FILES, 10)),
    maxFileBytes: Math.floor(positive(process.env.CONTRACT_MAX_FILE_MB, 10) * 1024 * 1024),
    types: ["image/jpeg", "image/png", "application/pdf"],
  };
}
