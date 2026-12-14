import { daysInMonth, formatDate, formatDeposit, formatRent, type Fields } from "./fields";

/**
 * 시연용 예시 해설. AI가 만든 것이 아니라 피그마 V3의 문장에 확인한 값을 채운다.
 * AI 해설(AI-02)을 연결하면 이 파일을 대신한다. 안전 여부나 법률 결론은 말하지 않는다.
 */
export type Basis = { label: string; url: string };
export type Check = { title: string; body: string; basis: Basis[] };
export type Clause = { title: string; source?: string; easy: string; note?: string; ask?: string; basis: Basis[] };

export const CHECKED = "2026.12.13 원문 확인";
const law = (name: string, articles: string): Basis => ({
  label: `${name} ${articles} (${CHECKED})`,
  url: `https://www.law.go.kr/법령/${name.replaceAll(" ", "")}`,
});
const HOUSING = "주택임대차보호법";
const CIVIL = "민법";

export function isHousing(fields: Fields) {
  return fields.contract_type !== "상가 임대차" && fields.contract_type !== "단기 임대";
}

/** 마지막 날까지 포함해 꽉 찬 개월 수. */
export function monthsBetween(start: string, end: string) {
  const [y, m, d] = start.split("-").map(Number);
  const next = new Date(Date.parse(end) + 86_400_000);
  const months = (next.getUTCFullYear() - y) * 12 + (next.getUTCMonth() + 1 - m);
  return next.getUTCDate() < d ? months - 1 : months;
}

export function monthsBefore(date: string, count: number) {
  const [y, m, d] = date.split("-").map(Number);
  const total = y * 12 + (m - 1) - count;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return `${year}.${month}.${Math.min(d, daysInMonth(year, month))}`;
}

export function termLabel(fields: Fields) {
  const months = monthsBetween(fields.start_date!, fields.end_date!);
  return months > 0 && months % 12 === 0 ? `${months / 12}년` : `${months}개월`;
}

export function rentTotal(fields: Fields) {
  const months = monthsBetween(fields.start_date!, fields.end_date!);
  if (!fields.monthly_rent || months <= 0) return null;
  return `${months}개월 × ${formatRent(fields.monthly_rent)} = ${formatDeposit(months * fields.monthly_rent)}`;
}

export function checksFor(fields: Fields): Check[] {
  if (!isHousing(fields)) {
    return [
      {
        title: "등기부에서 집주인과 빚(근저당)을 확인하세요",
        body: "계약 전과 잔금 날에 등기부등본에서 소유자 이름, 대출(근저당), 압류를 확인하세요.",
        basis: [],
      },
      {
        title: "이 계약 유형에 적용되는 규정을 확인하세요",
        body: "상가나 단기 임대는 주택과 적용되는 규정이 달라요. 공식 근거를 아직 확보하지 못했으니 원문을 들고 전문가에게 확인하세요.",
        basis: [],
      },
    ];
  }
  const long = monthsBetween(fields.start_date!, fields.end_date!) >= 24;
  const report = (fields.deposit ?? 0) > 60_000_000 || (fields.monthly_rent ?? 0) > 300_000;
  return [
    {
      title: long ? `계약 기간이 2년 이상이에요 (${termLabel(fields)})` : `계약 기간이 2년보다 짧아요 (${termLabel(fields)})`,
      body: long
        ? "적힌 만료일까지 살 수 있어요. 만료일을 달력에 적어 두세요."
        : "주택은 2년 미만으로 정해도 세입자는 2년을 주장할 수 있어요. 특약의 기간 조건을 확인하세요.",
      basis: [law(HOUSING, "제4조")],
    },
    {
      title: "보증금을 지키려면 확인하세요",
      body: "계약 전과 잔금 날에 등기부등본에서 집주인 이름, 대출(근저당), 압류를 확인하세요. 보증금 반환보증에 가입할 수 있는지도 알아보세요.",
      basis: [],
    },
    {
      title: "입주하면 바로 신고하세요",
      body:
        "이사한 뒤 전입신고를 하면 다음 날부터 보증금을 지킬 힘이 생기고, 확정일자까지 받으면 경매 때 뒷순위보다 먼저 돌려받을 수 있어요." +
        (report
          ? " 보증금 6천만원이나 월세 30만원이 넘으면 계약 후 30일 안에 임대차 신고도 해야 해요(경기도를 뺀 도의 군 지역은 제외)."
          : ""),
      basis: [law(HOUSING, "제3조·제3조의2"), ...(report ? [law("부동산 거래신고 등에 관한 법률", "제6조의2")] : [])],
    },
  ];
}

/** 가상 계약서에만 있는 예시 문구. 직접 올린 계약서의 조항은 아직 읽지 못한다. */
export function clausesFor(fields: Fields): Clause[] {
  if (!isHousing(fields)) return [];
  const rent = fields.monthly_rent
    ? [
        {
          title: "월세 연체와 해지",
          source: "월세를 1회라도 연체하면 즉시 계약을 해지한다.",
          easy: "한 번만 늦어도 바로 나가라고 할 수 있다는 문구예요.",
          note: "법은 밀린 월세가 2번 치에 이를 때 집주인이 해지할 수 있다고 정해요. 이보다 세입자에게 불리한 약속은 효력이 없어요. 월세는 계좌이체로 보내 기록을 남기세요.",
          ask: "법에 맞게 '2기 이상 연체하면 해지할 수 있다'로 고칠 수 있을까요?",
          basis: [law(CIVIL, "제640조·제652조")],
        },
      ]
    : [];
  return [
    {
      title: "보증금 반환 시기",
      source: "보증금은 새 임차인이 입주한 뒤 돌려준다.",
      easy: "다음 세입자가 들어와야 돈을 돌려주겠다는 뜻이에요. 세입자를 못 구하면 날짜가 계속 밀릴 수 있어요.",
      note: "계약이 끝나도 보증금을 돌려받을 때까지는 임대차가 이어지는 것으로 봐요. 돈을 못 받은 채 이사해야 하면, 먼저 법원에 임차권등기명령을 신청하고 등기된 것을 확인한 뒤 옮기세요.",
      ask: "계약이 끝나는 날 보증금 전액을 돌려주는 것으로 고칠 수 있을까요?",
      basis: [law(HOUSING, "제3조의3, 제4조")],
    },
    {
      title: "원상복구 범위",
      source: "퇴거 시 모든 시설을 원상복구한다.",
      easy: "나갈 때 집을 처음 상태로 돌려놓으라는 뜻이에요. 어디까지가 '모든 시설'인지는 적혀 있지 않아요.",
      note: "빌린 것은 원래 상태로 돌려주는 것이 원칙이에요. 다만 살면서 자연스럽게 낡은 부분은 보통 세입자 부담으로 보지 않아요. 입주 날 벽지·바닥·욕실·주방을 날짜가 보이게 찍어 두세요.",
      ask: "도배·장판처럼 자연스럽게 낡는 부분은 뺀다고 적을 수 있을까요?",
      basis: [law(CIVIL, "제615조·제654조")],
    },
    {
      title: "고장 수리 책임",
      source: "모든 수리비는 임차인이 부담한다.",
      easy: "어떤 고장이든 세입자가 돈을 내라는 뜻으로 읽혀요.",
      note: "원칙적으로 집주인은 세입자가 집을 쓸 수 있는 상태를 유지해야 해요. 집을 지키는 데 꼭 필요한 수리비를 먼저 냈다면 돌려달라고 할 수 있어요. 특약에 따라 달라질 수 있으니 범위를 정해 두세요.",
      ask: "보일러·누수 같은 큰 고장은 임대인, 전구 같은 작은 소모품은 임차인으로 나눠 적을까요?",
      basis: [law(CIVIL, "제623조·제626조")],
    },
    ...rent,
    {
      title: "계약 갱신과 자동 연장",
      easy: `계약이 끝나기 6개월 전부터 2개월 전 사이에 갱신을 요구하세요. 1번만 할 수 있고, 갱신되면 2년이에요. 집주인이 직접 살려는 경우처럼 거절할 수 있는 사유도 있어요. ${formatDate(fields.end_date!)}에 끝난다고 보면 ${monthsBefore(fields.end_date!, 6)} ~ ${monthsBefore(fields.end_date!, 2)}.`,
      note: "서로 아무 말 없이 그 기간이 지나가면 같은 조건으로 다시 계약한 것으로 봐요(2년). 이때 세입자는 언제든 해지를 알릴 수 있고, 집주인이 알림을 받은 날부터 3개월 뒤에 효력이 생겨요.",
      basis: [law(HOUSING, "제6조·제6조의2·제6조의3")],
    },
    {
      title: "월세·보증금을 올릴 때",
      easy: "계약 중에 집주인이 금액을 올려 달라고 할 때의 규칙이에요.",
      note: "올려 달라는 금액은 지금 금액의 20분의 1(5%)을 넘을 수 없고, 계약하거나 올린 지 1년 안에는 요구할 수 없어요. 지역 조례로 상한이 더 낮을 수 있어요.",
      basis: [law(HOUSING, "제7조")],
    },
  ];
}

/** 무료 기본: 보증금 반환, 원상복구, 갱신 3가지. */
export function basicClausesFor(fields: Fields): Clause[] {
  return clausesFor(fields).filter((c) =>
    ["보증금 반환 시기", "원상복구 범위", "계약 갱신과 자동 연장"].includes(c.title),
  );
}

export const LINKS = [
  "원상복구 범위가 넓으면, 나갈 때 보증금에서 비용을 빼겠다고 할 수 있어요. 무엇을 어떻게 뺄지 함께 적어 두세요.",
  "반환 시기가 '새 세입자 입주 후'인데 복구 다툼까지 생기면 돌려받는 날이 더 늦어질 수 있어요.",
  "월세를 2번 치 밀리면 해지뿐 아니라 갱신 요구도 거절될 수 있어요.",
];

export const STAGES: [string, string[]][] = [
  ["① 계약 전", ["등기부등본에서 집주인 이름, 근저당, 압류 확인", "계약하는 사람이 집주인 본인인지 신분증 확인", "납세증명서와 확정일자·보증금 정보 요청하기"]],
  ["② 잔금·입주 날", ["등기부등본 다시 확인", "전입신고와 확정일자 받기", "집 상태를 사진으로 남기기"]],
  ["③ 사는 동안", ["월세는 계좌이체로 기록 남기기", "고장은 발견하면 바로 문자로 알리기"]],
  ["④ 나갈 때", ["끝나기 6~2개월 전에 갱신 또는 퇴거 의사 알리기", "보증금을 못 받았으면 이사 전에 임차권등기명령 신청하기"]],
];

export function questionsFor(fields: Fields): string[] {
  return [
    "보증금은 계약이 끝나는 날 돌려주시나요?",
    "집에 대출(근저당)이 있나요? 얼마인가요?",
    "원상복구는 어디까지 해야 하나요?",
    "보일러·누수 고장은 누가 고치나요?",
    fields.monthly_rent ? "관리비에는 무엇이 들어 있나요?" : "보증금 반환보증에 가입할 수 있는 집인가요?",
    "계약 기간 중에 집을 팔 계획이 있나요?",
  ];
}

export const SPECIAL_TERMS = [
  "임대인은 계약 종료일에 보증금 전액을 반환한다.",
  "자연적인 마모와 노후는 원상복구 범위에서 제외한다.",
  "임대인은 잔금일 다음 날까지 근저당 등 새 권리를 설정하지 않으며, 어기면 임차인은 계약을 해제할 수 있다.",
];
