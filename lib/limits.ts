export type UploadLimits = { maxFiles: number; maxFileBytes: number; types: string[] };

export const TYPE_LABEL = "JPG, PNG 사진 또는 PDF";

/** 형식·장수·용량 검사. 화면과 서버가 같은 함수를 쓴다. 통과하면 null. */
export function checkFiles(files: { type: string; size: number }[], limits: UploadLimits): string | null {
  if (files.length === 0) return "파일을 골라 주세요.";
  if (files.some((f) => !limits.types.includes(f.type))) return `지원하지 않는 형식이에요. ${TYPE_LABEL}만 올릴 수 있어요.`;
  if (files.length > limits.maxFiles) return `장수를 넘었어요. 한 번에 ${limits.maxFiles}장까지 올릴 수 있어요.`;
  if (files.some((f) => f.size > limits.maxFileBytes)) {
    return `용량을 넘었어요. 한 장은 ${Math.floor(limits.maxFileBytes / 1024 / 1024)}MB까지 올릴 수 있어요.`;
  }
  if (files.some((f) => f.size === 0)) return "비어 있는 파일이에요. 다른 파일을 골라 주세요.";
  return null;
}

/** 배포용 보관·파기(작업 2.6)를 적용하기 전까지, 삭제를 약속하지 않고 이 문장을 보여 준다. */
export const RETENTION_NOTICE = "시험판이라 24시간 자동 삭제는 아직 보장하지 않아요. 가상 계약서만 올려 주세요.";
