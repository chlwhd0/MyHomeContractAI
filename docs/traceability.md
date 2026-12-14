# 요구사항 추적표 (RTM)

요구사항이 어느 Jira 이슈, 원본 문서, 화면, OpenSpec 명세, 작업, 시험으로 이어지는지 적는 표다.

- 기준일: 2026-12-14
- 개발 범위: [CON Sprint 1](https://chlwhd0.atlassian.net/jira/software/projects/CON/list?jql=sprint%3D1) (CON-54·55·6·7, 21점)
- OpenSpec Change: [add-contract-intake](../openspec/changes/add-contract-intake/proposal.md)
- 상태: 일부 구현 (작업 31개 중 24개 완료). Vercel 배포 완료, AI 연동·주민번호 가림은 전
- 2026-12-14 승인안에서는 Change를 5개로 나눴으나, 이후 요청에 따라 한 Change로 작성하고 `tasks.md`의 묶음 번호로 구분한다.

## 추적표

| RTM | 요구사항 | Jira | 원본 | 화면 | spec.md 요구사항 | tasks.md | 검증 | 불일치 |
|---|---|---|---|---|---|---|---|---|
| R-01 | 촬영·파일 올리기 | [CON-54](https://chlwhd0.atlassian.net/browse/CON-54), [15](https://chlwhd0.atlassian.net/browse/CON-15), [23](https://chlwhd0.atlassian.net/browse/CON-23) | AC, NFR-07·20 | [WF](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=221-101), [SB](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-150) | 분석 시작 경로, 계약서 파일 올리기, 임시 보관과 파기 | 2 | 접수 확인 | G6 |
| R-02 | 형식·용량·장수 초과 안내 | CON-54, [23](https://chlwhd0.atlassian.net/browse/CON-23) | P-10, POL-02 | [SB](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-150) | 올리기 전 파일 검사 | 2 | 경계값 시험 | G3 (미정) |
| R-03 | 예시 계약서 선택 | CON-54, [15](https://chlwhd0.atlassian.net/browse/CON-15) | `CLAUDE.md` | 없음 | 예시 데이터와 오류 체험 | 1, 2 | 화면 시험 | G6 |
| R-04 | 주민번호 가린 뒤 전송, 실패 시 미전송 | [CON-55](https://chlwhd0.atlassian.net/browse/CON-55), [24](https://chlwhd0.atlassian.net/browse/CON-24) | P-05, NFR-20 | 없음 | 주민등록번호 가림 후 전송 | 3 | 전송 내역 점검 | G2 (미정) |
| R-05 | 유형·보증금·월세·기간 읽기 | [CON-6](https://chlwhd0.atlassian.net/browse/CON-6), [25](https://chlwhd0.atlassian.net/browse/CON-25), [26](https://chlwhd0.atlassian.net/browse/CON-26) | AC, AI-01, NFR-14 | [WF](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=221-141), [SB](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-219) | 계약 핵심 정보 읽기 | 4 | 시험 계약서 50건 | — |
| R-06 | 대기 표시·중복 요청 차단 | [CON-16](https://chlwhd0.atlassian.net/browse/CON-16) | NFR-13, P-10 | [SB](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-523) | 읽는 중 상태와 시간 제한, 중복 요청 차단 | 4 | 연속 누르기 | G4, G5 |
| R-07 | 읽기 실패 시 다시 시도·직접 입력 | CON-6 | AC, P-12 | [SB 실패](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-647), [SB 항목 없음](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-590) | 읽기 실패와 직접 입력 | 4 | 실패 토글 | G4 |
| R-08 | 빈 필수 항목이 있으면 진행 안 함 | CON-6 | AC | 화면 없음 | 필수 항목 확인 후 진행 | 5 | 경계 시험 | 화면 누락 |
| R-09 | 값 수정, 1초 안에 표시 | [CON-7](https://chlwhd0.atlassian.net/browse/CON-7), [17](https://chlwhd0.atlassian.net/browse/CON-17), [27](https://chlwhd0.atlassian.net/browse/CON-27) | AC, NFR-02 | [WF 보증금](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=230-39), [SB](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-219) | 읽은 값 확인과 수정 | 5 | [CON-29](https://chlwhd0.atlassian.net/browse/CON-29) | — |
| R-10 | 취소·실패 시 이전 값 유지 | CON-7, 27 | AC | [WF 월세](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=230-61) | 취소·실패 시 확정값 유지 | 5 | CON-29 | — |
| R-11 | 날짜 역전 저장 거부, 월세 0원 허용 | CON-7, 17, 27 | AC | [WF 기간](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=230-83) | 입력값 검사 | 5 | CON-29 | 오류 문구 누락 |
| R-12 | 확인한 값으로만 분석 요청 | [CON-28](https://chlwhd0.atlassian.net/browse/CON-28) | P-10, NFR-04 | [SB](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-219) | 확인한 값으로만 분석 요청 | 5 | 가짜 응답 시험 | G1 |

## 검증 결과 (2026-12-14)

자동 시험 31개 통과, `npm run build` 통과. 화면은 개발 서버에서 모바일(375px)과 데스크톱 너비로 눌러 확인했다. 연결 끊김 일부와 분석 실패, 30초·90초, 읽은 항목 0개는 브라우저에서 응답·시간을 흉내 내어 확인했다. 실제 휴대전화와 실제 AI로는 확인하지 않았다.

| RTM | 결과 | 남은 것 |
|---|---|---|
| R-01 | 부분 확인 | 휴대전화 촬영, 배포용 암호화 보관·파기(2.6) |
| R-02 | 통과 (제안 한도 기준) | 한도 확정(G3) |
| R-03 | 통과 | — |
| R-04 | 차단만 통과 | 가림 방법 결정·적용(3.2, 3.3) |
| R-05 | 예시 데이터만 통과 | AI 연동(4.3), 정확도 시험(4.6) |
| R-06 | 통과 | — |
| R-07 | 통과 (실패 체험·흉내) | 실제 AI 실패 확인 |
| R-08 | 통과 | — |
| R-09 | 통과 | 1초 기준은 눈으로 확인, 수치 측정 안 함 |
| R-10 | 통과 | — |
| R-11 | 통과 | — |
| R-12 | 통과 (가짜 응답) | 해설 반영은 Sprint 2 |

### 배포 확인 (2026-12-14, https://my-home-contract-ai.vercel.app)

- 예시 계약서 올리기 → 읽기 → 수정 → 분석 요청을 8번 반복해 모두 성공
- 오류 체험은 읽기 실패, 직접 올린 파일은 가림 확인 불가로 차단, 다른 브라우저에서는 조회 불가
- 자동 시험 34개, 빌드 통과. 실제 휴대전화와 4MB를 넘는 파일은 확인하지 않음

### 시안 화면 추가 (2026-12-14)

피그마 V3의 해설·심층·결제·저장·내 계약서·설정 화면을 모의 동작으로 추가했다. RTM R-01~R-12 범위 밖이며 AI 해설·인증·결제·서버 저장은 구현하지 않았다. 자동 시험 38개, 개발 서버에서 390px 너비로 눌러 확인.

## 원본 약어

| 약어 | 문서 |
|---|---|
| AC | [요구사항 계층 구조 및 수용 기준](https://app.notion.com/p/430dc9a9e90681c89c16d871e7bcf7db) |
| P | [서비스 운영 정책서](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705) |
| NFR | [AI 특화 비기능 요구사항](https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc) |
| AI-01 | [AI 기능 상세 명세서](https://app.notion.com/p/435dc9a9e9068146a9f1e03e5a51ee4c) |
| POL | [화면설계서 디스크립션](https://app.notion.com/p/42fdc9a9e906818ea64bcaea3a196ebc) |
| WF | [와이어프레임 Mid V2](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=201-13) |
| SB | [스토리보드](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=0-1) |

## 불일치와 처리

| # | 내용 | 처리 (2026-12-14 승인) |
|---|---|---|
| G1 | 고친 값의 해설 반영은 해설 생성(Sprint 2)이 있어야 확인 가능 | Sprint 1은 가짜 응답으로 요청·중복 차단만 확인, 반영 확인은 Sprint 2 |
| G2 | 주민등록번호 가림 방법 | **미정** |
| G3 | 파일 형식·장수·용량 (제안값 10장·장당 10MB) | **미정** |
| G4 | 중단 시간 60초(AC) / 90초(정책·NFR·스토리보드) | 90초 중단, 60초는 성능 목표 |
| G5 | 대기 문구 (CON-16 / 스토리보드) | 스토리보드 |
| G6 | 버튼 이름 (CON-15 / Figma) | Figma 이름, 예시는 「예시 데이터 채우기」 |
| G7 | PRD의 M1은 해설 포함 / Jira Sprint 1은 제외 | Jira 기준 |
| G8 | Vercel 배포 확인(CON-22)은 Sprint 2 | 배포 설정은 처음에, 최종 확인은 Sprint 2 |

## 참고

- [공통 제품 정책 정의서 V2](https://app.notion.com/p/433dc9a9e90681ccb877fe484ac8acdf)는 2026-12-14 조회 때 삭제 상태이고 내용이 없었다.
- 기반 작업(프로젝트 뼈대·색·예시 데이터·배포 설정)은 대응하는 Jira 이슈가 없다. `tasks.md` 1번 묶음에 있다.
