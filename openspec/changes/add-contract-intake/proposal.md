# 제안: 계약서 올리기부터 읽은 정보 확인까지 (add-contract-intake)

## Why

계약 경험이 적은 임차인은 긴 계약서를 옮겨 적기 어렵고, AI가 잘못 읽은 값을 모른 채 해설을 받으면 틀린 판단을 할 수 있다. 해설(Sprint 2)을 만들기 전에 "계약서를 올리고, 주민등록번호를 가리고, 핵심 정보를 읽고, 사람이 확인·수정하는" 흐름이 먼저 필요하다.

## What Changes

- 홈 → 계약서 분석 → 촬영·업로드 화면과 파일 검사, 임시 보관
- 외부 AI로 보내기 전 주민등록번호 가림, 가리지 못하면 전송하지 않음
- 계약 유형·보증금·월세·계약 기간 읽기, 대기·실패·빈 결과 상태
- 읽은 값 확인·수정, 입력값 검사, 확인한 값으로만 분석 요청
- 예시 데이터와 오류 체험, 화면 틀·색·배포 설정 (저장소에 코드가 없음)

### 개발 범위 (Must)

| Jira | 내용 | 점수 | 하위 작업 |
|---|---|---|---|
| [CON-54](https://chlwhd0.atlassian.net/browse/CON-54) | 계약서 사진·PDF를 올린다 | 3 | CON-15, CON-23 |
| [CON-55](https://chlwhd0.atlassian.net/browse/CON-55) | 주민등록번호를 가리고 보낸다 | 5 | CON-24 |
| [CON-6](https://chlwhd0.atlassian.net/browse/CON-6) | 주요 정보를 읽어 준다 | 8 | CON-16, CON-25, CON-26 |
| [CON-7](https://chlwhd0.atlassian.net/browse/CON-7) | 읽은 값을 확인하고 고친다 | 5 | CON-17, CON-27, CON-28, CON-29 |

상위 에픽은 [CON-1](https://chlwhd0.atlassian.net/browse/CON-1), 대상은 [CON Sprint 1](https://chlwhd0.atlassian.net/jira/software/projects/CON/list?jql=sprint%3D1)이다.

### 범위 밖에서 먼저 만든 것 (2026-12-14, 사용자 요청)

- 확인한 값으로 만드는 AI 해설(CON-8·10 일부, Sprint 2 항목)
- 로그인·저장·내 계약서·심층 안내·결제·설정의 모의 화면과 저장 전 삭제 안내

### 제외 범위 (Won't)

- 공식 근거 저장소와 자동 검증(CON-9), AI 해설의 시험 50건 평가
- 실제 로그인·서버 저장·결제 (화면 흐름만 모의로 만들고 저장은 브라우저에만 둔다)
- 저장하지 않은 정보 삭제의 완성(CON-12, 백로그: 삭제 실패 재시도·기록). 구현 전에는 가상 계약서만 사용한다.
- 배포 환경 최종 확인 (CON-22·CON-57, Sprint 2)

### 정하지 않은 것 (미정)

- **G2** 주민등록번호를 가리는 방법 (법률 검토, 외부 AI 전송 고지 문구 포함)
- **G3** 지원 파일 형식·장수·용량 (제안값: 사진·PDF, 최대 10장, 장당 10MB)

## Capabilities

### New Capabilities

- `my_home_contract_ai`: 계약서를 올려 핵심 정보를 읽고, 사람이 확인·수정해 분석을 요청하기까지의 동작

### Modified Capabilities

없음

## Impact

- 새로 만드는 것: 웹 화면, 서버 API, AI 읽기 연동, 임시 파일 보관, 시험 계약서
- 외부 연동: AI 모델(`claude-sonnet-5-5` 제안, 확정 전), Vercel
- 비밀 값: AI 키는 서버 환경 변수로만 사용

## 원본 자료

**Notion**
- [PRD 마스터 시트](https://app.notion.com/p/430dc9a9e90681748507f2aa2d68ab9b)
- [서비스 운영 정책서](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705)
- [기능 요구사항(FR)](https://app.notion.com/p/431dc9a9e906811ba95ccb58f3e46754) · [수용 기준(AC)](https://app.notion.com/p/430dc9a9e90681c89c16d871e7bcf7db) · [비기능 요구사항(NFR)](https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc)
- [AI 기능 상세 명세서](https://app.notion.com/p/435dc9a9e9068146a9f1e03e5a51ee4c)
- [IA](https://app.notion.com/p/42cdc9a9e90681acaff5c7748e8ed981) · [사용자 시나리오·User Flow](https://app.notion.com/p/42cdc9a9e90681d18844c2c5585ff82d) · [화면설계서](https://app.notion.com/p/42fdc9a9e906818ea64bcaea3a196ebc)

**Figma**
- [스토리보드](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=0-1) · [와이어프레임 Mid V2](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=201-13) · [프로토타입 V3](https://www.figma.com/design/o8faA9UIIbkSiAQ2ibz9se?node-id=2240-2)

**추적표**: [docs/traceability.md](../../../docs/traceability.md)
