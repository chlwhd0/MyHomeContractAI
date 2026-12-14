import { CONTRACT_TYPES, EMPTY_FIELDS, isAmount, isDate, type Fields } from "../fields";
import { READING_LIMITS, type FailureReason } from "../reading";
import { SAMPLES } from "../samples";
import { exists, openFiles, type ContractRecord } from "./store";

export type ContractFile = { data: Buffer; type: string };

/** 가림에 성공했다고 확인한 경우에만 ok: true 와 가린 파일을 돌려준다. */
export type Masker = (files: ContractFile[]) => Promise<{ ok: true; files: ContractFile[] } | { ok: false }>;

/** 가린 파일만 받는다. 돌려준 값은 형식 검사를 거쳐야 쓴다. */
export type Extractor = (files: ContractFile[], signal: AbortSignal) => Promise<unknown>;

// G2 미정: 가림 방법이 없으므로 항상 "확인 못 함"이고, 그래서 밖으로 보내지 않는다.
export const blockedMasker: Masker = async () => ({ ok: false });

// 작업 4.3 전까지 AI 연동은 없다.
export const missingExtractor: Extractor = async () => {
  throw new Error("extractor not configured");
};

export type ExtractionDeps = {
  masker: Masker;
  extractor: Extractor;
  totalMs: number;
  retryDelaysMs: number[];
};

export const defaultDeps: ExtractionDeps = {
  masker: blockedMasker,
  extractor: missingExtractor,
  totalMs: READING_LIMITS.timeoutMs,
  retryDelaysMs: [1_000, 3_000],
};

/** AI 응답이 정해진 형식이 아니면 null. 못 읽은 값은 null 그대로 두고 지어내지 않는다. */
export function parseExtraction(raw: unknown): Fields | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  const ok = (v: unknown, test: (x: unknown) => boolean) => v === null || test(v);
  if (!ok(value.contract_type, (v) => (CONTRACT_TYPES as readonly unknown[]).includes(v))) return null;
  if (!ok(value.deposit, isAmount) || !ok(value.monthly_rent, isAmount)) return null;
  if (!ok(value.start_date, isDate) || !ok(value.end_date, isDate)) return null;
  return {
    contract_type: value.contract_type as string | null,
    deposit: value.deposit as number | null,
    monthly_rent: value.monthly_rent as number | null,
    start_date: value.start_date as string | null,
    end_date: value.end_date as string | null,
  };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** 재시도를 모두 합쳐 totalMs 안에 끝낸다. */
async function callExtractor(files: ContractFile[], deps: ExtractionDeps): Promise<Fields | FailureReason> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<FailureReason>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve("timeout");
    }, deps.totalMs);
  });

  const attempts = async (): Promise<Fields | FailureReason> => {
    for (let attempt = 0; attempt <= deps.retryDelaysMs.length; attempt++) {
      if (attempt > 0) await sleep(deps.retryDelaysMs[attempt - 1]);
      if (controller.signal.aborted) return "timeout";
      try {
        const parsed = parseExtraction(await deps.extractor(files, controller.signal));
        if (parsed) return parsed;
      } catch {
        // 다음 시도로 넘어간다. 계약 내용은 기록하지 않는다.
      }
    }
    return "server";
  };

  try {
    return await Promise.race([attempts(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export async function runExtraction(record: ContractRecord, deps: ExtractionDeps = defaultDeps): Promise<void> {
  record.status = "reading";
  record.reason = null;

  let result: Fields | FailureReason;
  const sample = SAMPLES.find((s) => s.id === record.sampleId);
  if (record.simulateError) {
    result = "blur";
  } else if (sample) {
    result = { ...sample.fields };
  } else {
    try {
      const masked = await deps.masker(openFiles(record));
      result = masked.ok ? await callExtractor(masked.files, deps) : "masking";
    } catch {
      result = "masking";
    }
  }

  if (!exists(record)) return; // 읽는 중에 취소했다.
  if (typeof result === "string") {
    record.status = "failed";
    record.reason = result;
  } else {
    record.status = "done";
    record.extracted = result;
    record.confirmed = { ...result };
  }
}

export function publicState(record: ContractRecord) {
  return {
    status: record.status,
    reason: record.reason,
    sample: record.sampleId !== null,
    // 읽는 중에는 값을 내보내지 않는다.
    extracted: record.status === "reading" ? EMPTY_FIELDS : record.extracted,
    confirmed: record.status === "reading" ? EMPTY_FIELDS : record.confirmed,
  };
}
