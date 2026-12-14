import type { Fields } from "./fields";

/** 개인정보가 없는 가상 계약서. 외부 AI를 부르지 않고 이 값을 그대로 쓴다. */
export const SAMPLES: { id: string; label: string; fields: Fields }[] = [
  {
    id: "monthly",
    label: "월세 · 빌라",
    fields: {
      contract_type: "월세 (빌라·다세대)",
      deposit: 15_000_000,
      monthly_rent: 650_000,
      start_date: "2027-01-15",
      end_date: "2029-01-14",
    },
  },
  {
    id: "jeonse",
    label: "전세 · 아파트",
    fields: {
      contract_type: "전세 (아파트)",
      deposit: 230_000_000,
      monthly_rent: 0,
      start_date: "2027-03-01",
      end_date: "2029-02-28",
    },
  },
  {
    id: "partial",
    label: "월세를 못 읽은 경우",
    fields: {
      contract_type: "반전세 (주택)",
      deposit: 80_000_000,
      monthly_rent: null,
      start_date: "2027-02-01",
      end_date: "2029-01-31",
    },
  },
];
