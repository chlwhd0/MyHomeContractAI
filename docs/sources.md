# 프로젝트 기획 자료 원본 (Single Source of Truth)

## 1. Notion — 서비스 기획

- 프로젝트 메인 페이지: https://app.notion.com/p/42bdc9a9e90681ea9387e8a285b06900
- 문제 정의 및 사용자 리서치
  - 인터뷰 분석·문제 정의(Day 03): https://app.notion.com/p/428dc9a9e906819aad40c9a33e6a5090
  - 페르소나·고객 여정(Day 02): https://app.notion.com/p/425dc9a9e906813198c9d2d335ea0c47
- PRD & 서비스 정책서
  - PRD 마스터 시트: https://app.notion.com/p/430dc9a9e90681748507f2aa2d68ab9b
  - 서비스 운영 정책서: https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705
  - 기능 요구사항(FR): https://app.notion.com/p/431dc9a9e906811ba95ccb58f3e46754
  - 수용 기준(AC): https://app.notion.com/p/430dc9a9e90681c89c16d871e7bcf7db
  - 비기능 요구사항(NFR): https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc
  - AI 기능 명세: https://app.notion.com/p/435dc9a9e9068146a9f1e03e5a51ee4c
- IA & 사용자 시나리오
  - 정보구조도(IA): https://app.notion.com/p/42cdc9a9e90681acaff5c7748e8ed981
  - 사용자 시나리오·User Flow: https://app.notion.com/p/42cdc9a9e90681d18844c2c5585ff82d
  - 화면설계서: https://app.notion.com/p/42fdc9a9e906818ea64bcaea3a196ebc
- UT 결과 및 개선 사항(Before/After)
  - UT 결과 분석(가상): https://app.notion.com/p/430dc9a9e906811fbdd0e45b64db4da1
  - V2 수정 전·후 비교: https://app.notion.com/p/430dc9a9e9068101a778c433c26005fb
  - V3 개선: https://app.notion.com/p/432dc9a9e90681d2b437eeb43600556f

## 2. Figma — UX/UI 설계

- 와이어프레임
  - Low V2: https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=201-12
  - Mid V2: https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=201-13
- 프로토타입 (V3)
  - 편집 화면: https://www.figma.com/design/o8faA9UIIbkSiAQ2ibz9se?node-id=2240-2
  - 비로그인 실행: https://www.figma.com/proto/o8faA9UIIbkSiAQ2ibz9se?node-id=2240-3&starting-point-node-id=2240-3
  - 로그인 사용자 실행: https://www.figma.com/proto/o8faA9UIIbkSiAQ2ibz9se?node-id=2240-336&starting-point-node-id=2240-336
- 스토리보드 (5대 상태: Default·Loading·Error·Empty·Active)
  - 전체: https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=0-1
  - 상태별 배치 그림: https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=4-2
- 디자인 시스템 / 컬러 팔레트: 없음 (별도 파일을 찾지 못했고, 프로토타입·와이어프레임·스토리보드에 등록된 색상 스타일도 없습니다)

## 3. Jira — 프로젝트 관리

- 프로젝트 URL: https://chlwhd0.atlassian.net/jira/software/projects/CON/summary
- 프로젝트 Key: `CON`
- 백로그: https://chlwhd0.atlassian.net/jira/software/projects/CON/boards/2/backlog
- 개발 대상 스프린트: CON Sprint 1 (ID 1, 아직 시작 전) — 2026-12-14 확정
  - https://chlwhd0.atlassian.net/jira/software/projects/CON/list?jql=sprint%3D1

## 4. 자료 활용 원칙

- 서비스 정책 및 요구사항은 Notion을 기준으로 한다.
- 화면 구성 및 인터랙션은 Figma를 기준으로 한다.
- 개발 범위, 우선순위 및 진행 상태는 Jira를 기준으로 한다.
- 자료 간 불일치가 발생하면 임의로 결정하지 않고 담당자(사용자)에게 확인한다.
