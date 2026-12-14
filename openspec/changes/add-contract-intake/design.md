# 설계: 계약서 올리기부터 읽은 정보 확인까지

관련 Jira: CON-54·55·6·7 (하위 CON-15·16·17·23~29). 배경은 [proposal.md](proposal.md), 동작 기준은 [spec.md](specs/my_home_contract_ai/spec.md)를 본다.

## Context

- 저장소에는 문서와 OpenSpec 설정만 있고 코드는 없다.
- `CLAUDE.md` 제약: 모바일 우선(최대 440px), 60:30:10 색, 서버·AI 포함, 키는 환경 변수, Vercel 배포, `npm run build` 통과.
- 주민등록번호 가림 방법(G2)과 파일 한도(G3)는 정해지지 않았다.
- 정책·시간 기준은 [정책서](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705)와 [NFR](https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc)의 가설 값이며 측정한 적이 없다.

## Goals / Non-Goals

**Goals**
- 미정 사항(G2·G3, 모델)이 바뀌어도 화면과 API를 다시 만들지 않는 경계를 둔다.
- AI와 저장소 없이 예시 데이터로 전체 흐름을 시험할 수 있게 한다.

**Non-Goals**
- 해설 생성, 로그인, 데이터베이스에 영구 저장, 결제

## Decisions

### 1. Next.js(TypeScript) 하나로 화면과 서버 API를 만든다
Vercel 배포와 서버 키 보관이 한 번에 해결된다. 화면과 서버를 따로 만드는 방법은 배포와 설정이 두 벌이 되어 고르지 않았다.

### 2. 색과 글꼴

| 쓰임 | 값 |
|---|---|
| 배경 60% | `#F8FAFC` |
| 카드 30% | `#FFFFFF` |
| 주요 버튼 10% | `#235F80` |
| 본문 / 보조 글자 | `#173042` / `#536B7B` |
| 성공 / 경고 / 오류 | `#1E6B3A` / `#8A5200` / `#B3261E` |
| 글꼴 | Pretendard |

Figma V3는 배경 `#F3F7FA`, 글꼴 Noto Sans KR이다. 프로젝트 규칙인 `CLAUDE.md` 값을 따른다. 누르는 영역은 44×44px 이상이다.

### 3. 화면과 Figma 연결

| 화면 | 와이어프레임 Mid V2 | 스토리보드 | 프로토타입 V3 |
|---|---|---|---|
| D0-01 홈 | [221-12](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=221-12) | [1-2](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-2) | [2240-3](https://www.figma.com/design/o8faA9UIIbkSiAQ2ibz9se?node-id=2240-3) |
| D1-01 계약서 분석 | [221-51](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=221-51) | [1-70](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-70) | [2240-39](https://www.figma.com/design/o8faA9UIIbkSiAQ2ibz9se?node-id=2240-39) |
| D2-01 촬영·업로드 | [221-101](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=221-101) | [1-150](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-150) | [2240-89](https://www.figma.com/design/o8faA9UIIbkSiAQ2ibz9se?node-id=2240-89) |
| D2-02 확인·수정 | [221-141](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=221-141) | [1-219](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-219) | [2240-128](https://www.figma.com/design/o8faA9UIIbkSiAQ2ibz9se?node-id=2240-128) |
| 읽는 중 / 항목 없음 / 실패 | 없음 | [1-523](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-523) / [1-590](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-590) / [1-647](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-647) | 없음 |
| M-EDIT-01 수정 창 | [230-17](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=230-17) · [230-39](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=230-39) · [230-61](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=230-61) · [230-83](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=230-83) | [COMMON-01](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-875) | — |

- 읽는 중·항목 없음·실패 화면과 「직접 입력」은 스토리보드의 설계 제안이며 프로토타입에 없다.
- 헤더의 「로그인」과 하단 메뉴의 내 계약서·설정은 이번 범위 밖이다. 누르면 「준비 중」을 안내한다.
- 와이어프레임에 없는 상태(올리는 중, 올리기 오류, 빈 필수 항목, 날짜 오류)는 위 색과 기존 화면 구성을 따라 만든다.

### 4. 서버 API
[화면설계서 06절](https://app.notion.com/p/42fdc9a9e906818ea64bcaea3a196ebc)의 초안을 따른다.

| 요청 | 하는 일 | Jira |
|---|---|---|
| `GET /api/analysis/config` | 지원 형식·장수·용량 | CON-23 |
| `POST /api/contracts/upload` | 검사, 임시 보관, 요청 번호 | CON-23 |
| `POST /api/contracts/{id}/extract` | 가림 → AI 읽기 | CON-24·25 |
| `GET /api/contracts/{id}/extraction` | 읽은 값, 상태 | CON-25 |
| `PATCH /api/contracts/{id}/fields` | 확정값 저장 | CON-27 |
| `POST /api/contracts/{id}/analysis` | 분석 요청(가짜 응답) | CON-28 |

요청 번호는 추측할 수 없는 값으로 만들고, 만든 브라우저 세션만 접근할 수 있게 한다. 로그인이 없어도 남의 계약 정보를 볼 수 없어야 한다 (NFR-05).

### 5. 데이터 형식
AI-01 출력 형식을 그대로 쓴다.

```
{ contract_type: string|null, deposit: int|null, monthly_rent: int|null,
  start_date: string|null, end_date: string|null, needs_check: string[] }
```

금액은 원 단위 정수, 날짜는 `YYYY-MM-DD`다. 읽은 값(`extracted`)과 확정값(`confirmed`)을 따로 둔다.

### 6. 바뀔 수 있는 것은 교체 가능한 부분으로 둔다

| 부분 | 지금 | 나중 |
|---|---|---|
| 가림(`Masker`) | 구현 없음 → 항상 "확인 못 함"을 돌려줘 전송 차단 | G2 결정 후 구현 |
| 읽기(`Extractor`) | 예시 데이터 | `claude-sonnet-5-5` 연동(모델 확정 후) |
| 임시 보관(`TempStore`) | 로컬 개발용 | 배포용 저장소 선택 후 |
| 파일 한도 | 설정값(제안값을 기본으로) | G3 결정 값 |

기본값이 "차단"이므로 가림 구현을 빠뜨려도 실제 계약서가 밖으로 나가지 않는다.

### 7. 시간과 재시도
[AI 명세](https://app.notion.com/p/435dc9a9e9068146a9f1e03e5a51ee4c)의 재시도 2회(1초·3초)를 쓰되, 재시도를 모두 포함해 90초가 지나면 중단한다. 시도마다 90초를 주면 사용자가 4분 넘게 기다릴 수 있어 고르지 않았다. 60초는 성능 목표이며 기록만 한다.

## Risks / Trade-offs

- [가림이 미정이면 CON-25·26을 실제 AI로 끝낼 수 없다] → G2를 Sprint 1 초반에 결정한다. 그전에는 화면과 API를 예시 데이터로 만든다.
- [가리려면 먼저 글자를 읽어야 한다] → 기기 안 처리와 서버 처리를 비교한다 (CON-24).
- [Vercel 서버 요청 본문 한도(약 4.5MB)보다 제안 파일 한도가 크다] → G3 결정 때 저장소 직접 올리기 또는 압축을 함께 정한다.
- [서버 함수는 요청 사이에 메모리를 보장하지 않는다] → 배포 전에 임시 저장소를 정해야 한다. 메모리 보관은 로컬 개발에서만 쓴다.
- 임시 조치(2026-12-14, 시연 배포용): 파일을 뺀 읽기 상태를 접수별 HttpOnly 쿠키에도 적어, 다른 서버가 요청을 받아도 이어지게 했다. 올린 파일은 배포 환경에서 서버 메모리에만 잠시 남으며 지금은 어디에도 보내지 않는다. 배포용 저장소(작업 2.6)를 정하면 이 쿠키를 없앤다. 배포 서버의 요청 용량 한도(약 4MB)가 파일 한도 제안값(장당 10MB)보다 작은 점도 2.6에서 함께 정한다.
- [AI 원가·정확도를 측정한 적이 없다] → CON-26에서 모델·지시문 버전과 점수를 기록한다.
- [PDF·사진 속 문장이 AI에게 지시처럼 작용할 수 있다] → 출력은 정해진 형식만 받고 나머지는 버린다.

## Migration Plan

새 서비스라 옮길 데이터는 없다. Vercel 미리보기 배포로 확인하고, 문제가 있으면 이전 배포로 되돌린다. 최종 배포 확인은 Sprint 2 (CON-22·CON-57)에서 한다.

## Open Questions

구현 도중 정해도 요구사항과 구조가 바뀌지 않는 것만 적는다.

| 질문 | 막히는 작업 | 관련 |
|---|---|---|
| G2 가림 방법, 외부 AI 전송 고지 문구 | 3.2, 4.3 | CON-24, P-05 |
| G3 형식·장수·용량 | 2.6 | CON-23, T-01 |
| 모델 확정 | 4.3 | CON-25 |
| 시험 계약서 확보와 정답 표시자 | 4.6 | CON-26, T-03 |
| 임시 저장소 종류 | 2.6 | CON-23 |
| 1초·60초 기준 확정 | 5.6 | CON-29 |

## 범위 밖 추가: 피그마 V3 나머지 화면 (2026-12-14, 사용자 요청)

로그인(M-AUTH-01·03), 해설 기본·심층(D2-03), 심층 안내·결제(D2-04·05), 저장·내 계약서·기록 상세(D1-02, D2-06), 설정과 하위 화면(D1-03, D2-07~12)을 시안 수준으로 만들었다.

- 로그인·저장·이용권은 모의이고 브라우저(localStorage)에만 둔다. 실제 인증·결제는 없고 결제 정보를 입력받지 않는다.
- 해설은 AI가 아니라 피그마 문장에 확인한 값을 채운 것이며 화면에 「예시 해설」로 표시한다. 분석 API의 응답은 바꾸지 않았다.
- 예시 조항 문구는 가상 계약서(예시 데이터)에만 보여 준다.
- 피그마와 다른 점: 배포용 보관·파기(작업 2.6) 전이라 24시간 삭제를 약속하지 않고 가상 계약서만 올리라고 안내하며, 월세는 모든 화면에서 원 단위로 쓰고, 상가·단기 임대는 주택 법을 근거로 달지 않는다.

## 범위 밖 추가: AI 해설(AI-02) 연결 (2026-12-14, 사용자 요청)

`POST /api/contracts/[id]/explain`이 확인한 값 5개(예시 데이터는 가상 조항 포함)를 `claude-sonnet-5-5`에 보낸다. 계약서 파일은 보내지 않으므로 주민등록번호 가림 규칙(G2)과 무관하다. 근거는 확인해 둔 목록에서만 고르고, 안전 단정·다른 금액·형식 위반은 버린다. 실패·키 없음·요청 과다면 예시 해설을 보인다. 호출 제한은 서버별 10분 10회·하루 200회로 불완전하므로 Console의 사용 한도가 필요하다. AI-02의 시험 50건 평가(Eval)는 하지 않았다. 심층 해설도 같은 API(`?depth=deep`)로 AI가 만든다. 단계별 할 일과 갱신·증액 안내는 고정 문장이다. 결제가 모의라 심층 호출은 서버에서 막지 않으며 호출 제한만 적용된다.

## 범위 밖 추가: 저장한 해설 고정과 근거 변경 표시 (2026-12-14, 사용자 요청)

- 저장한 계약은 처음 저장한(또는 처음 AI로 만든) 해설을 기록에 남기고 다시 만들지 않는다. 저장 전에 만든 옛 기록은 다음에 열 때 만든 AI 해설로 고정한다. AI 실패 때의 예시 해설은 저장 버튼을 누른 경우에만 고정한다.
- 심층은 기본에서 보여 준 확인 항목과 조항 설명을 그대로 쓰고 내용만 더한다.
- 근거 변경은 `lib/basis-updates.ts`에 사람이 적는다(자동 감지 없음). 원문은 두고 바뀐 근거·날짜·전후 내용·영향 항목을 덧붙인다. 화면의 「근거 변경 예시 보기」는 가상 예시다.
- 원본은 이 브라우저에만 있다. 분쟁 대비 증빙이 되려면 서버에 작성 시각과 함께 보관해야 하며 아직 하지 않았다.
