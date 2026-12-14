import { formatDate, formatDeposit, formatRent, type Fields } from "./fields";

/**
 * 시연용 예시 해설. AI가 만든 것이 아니라 확인한 값에 따라 정해진 문장을 고른다.
 * AI 해설(AI-02)을 연결하면 이 파일을 대신한다. 안전 여부나 법률 결론은 말하지 않는다.
 */
export type Basis = { label: string; url: string };
export type Check = { title: string; reason: string; action: string; basis: Basis | null };
export type Clause = { source: string; easy: string };

const law = (name: string, article: string): Basis => ({
  label: `${name} ${article}`,
  url: `https://www.law.go.kr/법령/${name.replaceAll(" ", "")}`,
});
const HOUSING = "주택임대차보호법";
const REPORT = "부동산 거래신고 등에 관한 법률";

export function isHousing(fields: Fields) {
  return fields.contract_type !== "상가 임대차" && fields.contract_type !== "단기 임대";
}

function underTwoYears(start: string, end: string) {
  const [y, m, d] = start.split("-").map(Number);
  // 2년 계약의 마지막 날은 시작일 2년 뒤의 전날이다.
  return Date.parse(end) < Date.UTC(y + 2, m - 1, d - 1);
}

export function checksFor(fields: Fields): Check[] {
  const registry: Check = {
    title: "등기부에서 집주인과 빚(근저당)을 확인하세요",
    reason: "계약 상대가 실제 소유자인지, 내 보증금보다 먼저 돌려받을 빚이 있는지 알 수 있어요.",
    action: "계약 당일과 잔금 날에 등기부등본을 새로 떼어 보세요.",
    basis: { label: "확인할 곳: 대법원 인터넷등기소", url: "https://www.iros.go.kr" },
  };
  if (!isHousing(fields)) {
    return [
      registry,
      {
        title: "이 계약 유형에 적용되는 법을 확인하세요",
        reason: "상가나 단기 임대는 주택과 적용되는 규정이 달라요. 공식 근거를 아직 확보하지 못했어요.",
        action: "계약서 원문을 들고 전문가에게 확인해 주세요.",
        basis: null,
      },
    ];
  }

  const checks: Check[] = [
    {
      title: "이사한 날 전입신고와 확정일자를 받으세요",
      reason: "집을 넘겨받고 전입신고를 하면 다음 날부터 제3자에게 주장할 수 있고, 확정일자가 있으면 보증금을 순서대로 돌려받을 근거가 돼요.",
      action: "주민센터나 정부24에서 같은 날 함께 처리하세요.",
      basis: law(HOUSING, "제3조·제3조의2"),
    },
    registry,
  ];
  if (fields.start_date && fields.end_date && underTwoYears(fields.start_date, fields.end_date)) {
    checks.push({
      title: "계약 기간이 2년보다 짧아요",
      reason: "주택은 2년 미만으로 정해도 임차인은 2년을 주장할 수 있어요.",
      action: "더 살 생각이 있는지 정하고, 특약에 적힌 기간 조건을 확인하세요.",
      basis: law(HOUSING, "제4조"),
    });
  }
  if ((fields.deposit ?? 0) > 60_000_000 || (fields.monthly_rent ?? 0) > 300_000) {
    checks.push({
      title: "30일 안에 임대차 신고를 하세요",
      reason: "보증금 6천만원 또는 월세 30만원을 넘는 주택 계약은 신고 대상이에요. 일부 군 지역은 제외돼요.",
      action: "주민센터나 부동산거래관리시스템에서 신고하세요.",
      basis: law(REPORT, "제6조의2"),
    });
  }
  checks.push({
    title: "끝나기 전 알려야 하는 때를 적어 두세요",
    reason: "끝나기 2개월 전까지 아무 말이 없으면 같은 조건으로 다시 계약한 것으로 볼 수 있어요.",
    action: `${fields.end_date ? formatDate(fields.end_date) : "만료일"}에서 2개월 전 날짜를 달력에 표시하세요.`,
    basis: law(HOUSING, "제6조"),
  });
  return checks.slice(0, 3);
}

/** 가상 계약서에만 있는 예시 조항. 직접 올린 계약서의 조항은 아직 읽지 못한다. */
export function sampleClauses(fields: Fields): Clause[] {
  const rent = fields.monthly_rent ? ` 차임은 매월 ${formatRent(fields.monthly_rent)}으로 한다.` : "";
  return [
    {
      source: `보증금은 ${formatDeposit(fields.deposit ?? 0)}으로 한다.${rent}`,
      easy: fields.monthly_rent
        ? "맡기는 돈(보증금)과 매달 내는 돈(월세)이에요. 관리비가 따로인지, 내는 날이 언제인지도 확인하세요."
        : "맡기는 돈(보증금)이에요. 계약금과 잔금을 언제 누구 계좌로 보내는지 확인하세요.",
    },
    {
      source: "임차인은 퇴거 시 목적물을 원상으로 회복하여 반환한다.",
      easy: "나갈 때 처음 상태로 돌려놓는다는 뜻이에요. 도배·장판이나 생활하며 생긴 흠집까지인지 범위를 적어 달라고 하세요.",
    },
    {
      source: "임차인의 사정으로 중도 해지할 경우 중개보수는 임차인이 부담한다.",
      easy: "기간을 못 채우고 나가면 다음 세입자를 구하는 중개 수수료를 내가 낸다는 뜻이에요.",
    },
  ];
}

export function questionsFor(fields: Fields): string[] {
  return [
    "잔금 날까지 새로 대출을 받지 않는다는 특약을 넣을 수 있을까요?",
    fields.monthly_rent ? "관리비에는 무엇이 포함되나요?" : "보증금 반환보증에 가입할 수 있는 집인가요?",
    "원상회복은 어디까지인지 특약에 적어 주실 수 있나요?",
  ];
}
