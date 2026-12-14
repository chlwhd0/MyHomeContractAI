import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from "node:crypto";
import { EMPTY_FIELDS, type Fields } from "../fields";
import type { FailureReason } from "../reading";

/**
 * 로컬 개발용 임시 보관. 서버 메모리에만 두고 암호화한다.
 * 배포용 저장소는 작업 2.6에서 정한다. 서버가 여러 대면 이 방식은 쓸 수 없다.
 */
export const RETENTION_MS = 24 * 60 * 60 * 1000;

type Sealed = { iv: Buffer; tag: Buffer; data: Buffer; type: string };

export type ContractRecord = {
  id: string;
  sessionId: string;
  files: Sealed[];
  sampleId: string | null;
  simulateError: boolean;
  status: "uploaded" | "reading" | "done" | "failed";
  reason: FailureReason | null;
  extracted: Fields;
  confirmed: Fields;
  expiresAt: number;
  analysis: { key: string; requestId: string } | null;
};

type State = {
  key: Buffer;
  records: Map<string, ContractRecord>;
  flights: Map<string, Promise<unknown>>;
  uploads: Map<string, { id: string; expiresAt: number }>;
};

// 개발 서버에서 파일이 다시 읽혀도 내용이 남도록 전역에 둔다.
const holder = globalThis as unknown as { __contractStore?: State };
const state: State = (holder.__contractStore ??= {
  key: randomBytes(32),
  records: new Map(),
  flights: new Map(),
  uploads: new Map(),
});

export function purgeExpired(now = Date.now()) {
  for (const [id, record] of state.records) if (record.expiresAt <= now) state.records.delete(id);
  for (const [key, upload] of state.uploads) if (upload.expiresAt <= now) state.uploads.delete(key);
}

function seal(data: Buffer, type: string): Sealed {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", state.key, iv);
  const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
  return { iv, tag: cipher.getAuthTag(), data: encrypted, type };
}

export function openFiles(record: ContractRecord): { data: Buffer; type: string }[] {
  return record.files.map((file) => {
    const decipher = createDecipheriv("aes-256-gcm", state.key, file.iv);
    decipher.setAuthTag(file.tag);
    return { data: Buffer.concat([decipher.update(file.data), decipher.final()]), type: file.type };
  });
}

export function createRecord(input: {
  sessionId: string;
  files: { data: Buffer; type: string }[];
  sampleId: string | null;
  simulateError: boolean;
}): ContractRecord {
  purgeExpired();
  const record: ContractRecord = {
    id: randomUUID(),
    sessionId: input.sessionId,
    files: input.files.map((f) => seal(f.data, f.type)),
    sampleId: input.sampleId,
    simulateError: input.simulateError,
    status: "uploaded",
    reason: null,
    extracted: { ...EMPTY_FIELDS },
    confirmed: { ...EMPTY_FIELDS },
    expiresAt: Date.now() + RETENTION_MS,
    analysis: null,
  };
  state.records.set(record.id, record);
  return record;
}

/** 브라우저가 돌려준 상태. 파일은 담지 않는다. */
export type Snapshot = Omit<ContractRecord, "files">;

/** 이 서버가 모르는 접수면 되살리고, 알면 더 새것인 브라우저 쪽 상태를 따른다. */
export function restoreRecord(snapshot: Snapshot): ContractRecord {
  const known = state.records.get(snapshot.id);
  if (known) {
    if (known.status === "reading") return known;
    return Object.assign(known, snapshot);
  }
  const record: ContractRecord = { ...snapshot, files: [] };
  state.records.set(record.id, record);
  return record;
}

/** 만든 브라우저 세션만 찾을 수 있다. */
export function findRecord(id: string, sessionId: string | null): ContractRecord | null {
  purgeExpired();
  const record = state.records.get(id);
  return record && sessionId && record.sessionId === sessionId ? record : null;
}

export function removeRecord(id: string) {
  state.records.delete(id);
}

export function exists(record: ContractRecord) {
  return state.records.get(record.id) === record;
}

/** 같은 열쇠의 일이 진행 중이면 새로 시작하지 않고 그 결과를 함께 받는다. */
export function singleFlight<T>(key: string, work: () => Promise<T>): Promise<T> {
  const running = state.flights.get(key);
  if (running) return running as Promise<T>;
  const promise = work().finally(() => state.flights.delete(key));
  state.flights.set(key, promise);
  return promise;
}

export function rememberedUpload(key: string): string | null {
  purgeExpired();
  return state.uploads.get(key)?.id ?? null;
}

export function rememberUpload(key: string, id: string) {
  state.uploads.set(key, { id, expiresAt: Date.now() + 10 * 60 * 1000 });
}
