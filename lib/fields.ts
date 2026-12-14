export const CONTRACT_TYPES = [
  "전세 (아파트)",
  "월세 (아파트)",
  "전세 (빌라·다세대)",
  "월세 (빌라·다세대)",
  "전세 (오피스텔)",
  "월세 (오피스텔)",
  "전세 (단독·다가구)",
  "월세 (단독·다가구)",
  "반전세 (주택)",
  "월세 (원룸·고시원)",
  "단기 임대",
  "상가 임대차",
] as const;

export type Fields = {
  contract_type: string | null;
  deposit: number | null;
  monthly_rent: number | null;
  start_date: string | null;
  end_date: string | null;
};

export const FIELD_KEYS = ["contract_type", "deposit", "monthly_rent", "start_date", "end_date"] as const;

export type FieldKey = (typeof FIELD_KEYS)[number];

export const EMPTY_FIELDS: Fields = {
  contract_type: null,
  deposit: null,
  monthly_rent: null,
  start_date: null,
  end_date: null,
};

export const DATE_ORDER_MESSAGE = "종료일이 시작일보다 앞서요. 날짜를 다시 확인해 주세요.";

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function isDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
}

export function isAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

/** 고친 값 일부를 기존 확정값에 합친다. 하나라도 틀리면 아무것도 바꾸지 않는다. */
export function applyPatch(current: Fields, patch: unknown): { fields: Fields } | { error: string } {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) return { error: "바꿀 값이 없어요." };
  const entries = Object.entries(patch);
  if (entries.length === 0) return { error: "바꿀 값이 없어요." };

  const next: Fields = { ...current };
  for (const [key, value] of entries) {
    if (key === "contract_type") {
      if (!(CONTRACT_TYPES as readonly unknown[]).includes(value)) return { error: "계약 유형을 목록에서 골라 주세요." };
      next.contract_type = value as string;
    } else if (key === "deposit" || key === "monthly_rent") {
      if (!isAmount(value)) return { error: "금액은 0 이상의 정수여야 해요." };
      next[key] = value;
    } else if (key === "start_date" || key === "end_date") {
      if (!isDate(value)) return { error: "날짜 형식이 맞지 않아요." };
      next[key] = value;
    } else {
      return { error: "알 수 없는 항목이에요." };
    }
  }
  if (next.start_date && next.end_date && next.end_date < next.start_date) return { error: DATE_ORDER_MESSAGE };
  return { fields: next };
}

export function missingFields(fields: Fields): FieldKey[] {
  return FIELD_KEYS.filter((key) => fields[key] === null);
}

export function formatDeposit(won: number): string {
  return won % 10_000 === 0 ? `${(won / 10_000).toLocaleString("ko-KR")}만원` : `${won.toLocaleString("ko-KR")}원`;
}

export function formatRent(won: number): string {
  return `${won.toLocaleString("ko-KR")}원`;
}

export function formatDate(value: string): string {
  const [y, m, d] = value.split("-").map(Number);
  return `${y}.${m}.${d}`;
}
