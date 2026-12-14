# Spec Delta

## Purpose

임차인이 계약서를 올려 핵심 정보를 읽고, 직접 확인·수정한 값으로만 분석을 요청할 수 있게 한다. 개인정보를 가리지 못한 자료는 밖으로 보내지 않는다.

화면 상태 이름은 Normal(스토리보드의 Default)·Loading·Empty·Error·Active를 쓴다. Active는 사용자가 누른 직후의 상태다.

## ADDED Requirements

### Requirement: 분석 시작 경로
시스템은 MUST 로그인 없이 홈에서 「계약 분석」 → 「계약서 등록」을 거쳐 촬영·업로드 화면에 들어갈 수 있게 한다. 홈에는 안전 여부를 판단하지 않는다는 안내를 항상 보여 준다.

출처: [CON-54](https://chlwhd0.atlassian.net/browse/CON-54)·[CON-15](https://chlwhd0.atlassian.net/browse/CON-15) · [정책 P-01](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705) · [SB D0-01](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-2) · [SB D1-01](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-70)

#### Scenario: 비로그인으로 등록 화면에 들어간다 (Normal)
- **GIVEN** 로그인하지 않은 사용자가 홈에 있다
- **WHEN** 「계약 분석」을 누르고 이어서 「계약서 등록」을 누른다
- **THEN** 로그인을 요구하지 않고 촬영·업로드 화면을 보여 준다

#### Scenario: 버튼을 연달아 누른다 (Active)
- **GIVEN** 계약서 분석 화면에 있다
- **WHEN** 「계약서 등록」을 빠르게 두 번 누른다
- **THEN** 화면 이동은 한 번만 일어난다

### Requirement: 계약서 파일 올리기
시스템은 MUST 「파일 선택」 또는 「촬영하기」로 고른 사진·PDF를 올려 분석 요청을 접수한다. 올린 파일이 임시 데이터라는 안내를 함께 보여 준다.

출처: [CON-54](https://chlwhd0.atlassian.net/browse/CON-54)·[CON-23](https://chlwhd0.atlassian.net/browse/CON-23) · [AC EP-03-US-01](https://app.notion.com/p/430dc9a9e90681c89c16d871e7bcf7db) · [SB D2-01](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-150)

#### Scenario: 올리기에 성공한다 (Normal)
- **GIVEN** 촬영·업로드 화면에 있다
- **WHEN** 지원하는 파일을 고른다
- **THEN** 분석 요청을 접수하고 읽는 중 화면으로 이동한다

#### Scenario: 올리는 중이다 (Loading)
- **WHEN** 파일을 올리는 중이다
- **THEN** 진행 표시를 보여 주고 올리기 버튼을 누를 수 없게 한다

#### Scenario: 파일 고르기를 취소한다 (Empty)
- **WHEN** 파일을 고르지 않고 선택 창을 닫는다
- **THEN** 아무것도 올리지 않고 촬영·업로드 화면을 그대로 둔다

#### Scenario: 카메라 권한이 거부된다 (Error)
- **WHEN** 「촬영하기」를 눌렀는데 카메라를 쓸 수 없다
- **THEN** 「파일 선택」을 쓰라고 안내한다

#### Scenario: 연결이 끊긴다 (Error)
- **WHEN** 올리는 중 네트워크가 끊긴다
- **THEN** 「연결이 끊겼어요」 창에 「다시 시도」와 「닫기」를 보여 주고, 닫으면 보던 화면을 유지한다

### Requirement: 올리기 전 파일 검사
시스템은 MUST 지원하지 않는 형식, 장수 초과, 용량 초과 파일을 올리기 전에 막고 원인별로 다른 문구를 보여 준다. 서버도 같은 검사를 한다. 형식·장수·용량 한도 값은 **미정**이며 설정으로 바꿀 수 있어야 한다.

출처: [CON-54](https://chlwhd0.atlassian.net/browse/CON-54)·[CON-23](https://chlwhd0.atlassian.net/browse/CON-23) · [정책 P-10(제안)](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705) · [화면설계서 POL-02](https://app.notion.com/p/42fdc9a9e906818ea64bcaea3a196ebc)

#### Scenario: 지원하지 않는 형식이다 (Error)
- **WHEN** 지원 목록에 없는 형식의 파일을 고른다
- **THEN** 올리지 않고 지원 형식을 알려 준다

#### Scenario: 한도를 넘는다 (Error)
- **WHEN** 설정한 장수 또는 용량 한도를 넘는 파일을 고른다
- **THEN** 올리지 않고 어느 한도를 넘었는지 알려 준다

#### Scenario: 화면 검사를 건너뛴 요청이 온다
- **WHEN** 한도를 넘는 파일이 서버에 직접 전달된다
- **THEN** 서버가 거부하고 파일을 보관하지 않는다

### Requirement: 임시 보관과 파기
시스템은 MUST 올린 원본을 암호화해 임시 보관하고, 분석 종료 후 24시간 안에 파기 대상으로 처리한다. 원본과 읽은 값을 AI 학습이나 분석 도구(사용 통계)에 보내지 않는다.

출처: [CON-23](https://chlwhd0.atlassian.net/browse/CON-23) · [정책 P-04·P-05](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705) · [NFR-07·08·20](https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc)

#### Scenario: 파기 시간이 지난다
- **WHEN** 분석이 끝난 뒤 24시간이 지난다
- **THEN** 원본 파일을 읽을 수 없다

#### Scenario: 파기에 실패한다
- **WHEN** 원본 삭제가 실패한다
- **THEN** 다시 시도하고 계약 내용 없이 실패 사실을 기록한다

#### Scenario: 읽는 중에 취소한다
- **WHEN** 읽는 중 화면에서 「취소」를 누른다
- **THEN** 올린 파일을 삭제하고 촬영·업로드 화면으로 돌아간다

### Requirement: 주민등록번호 가림 후 전송
시스템은 MUST 계약서의 주민등록번호를 가린 뒤에만 외부 AI로 보낸다. 가림이 성공했다고 확인하지 못하면 보내지 않고 이유를 안내한다. 가리기 전 번호를 저장하거나 기록에 남기지 않는다. 가리는 방법은 **미정**이다.

출처: [CON-55](https://chlwhd0.atlassian.net/browse/CON-55)·[CON-24](https://chlwhd0.atlassian.net/browse/CON-24) · [정책 P-05(제안)](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705) · [NFR-20](https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc)

#### Scenario: 번호를 가리고 보낸다 (Normal)
- **GIVEN** 가상의 주민등록번호가 있는 시험 계약서를 올렸다
- **WHEN** 외부 AI로 보내는 자료를 점검한다
- **THEN** 가리지 않은 주민등록번호가 0건이다

#### Scenario: 가리지 못한다 (Error)
- **WHEN** 가림 처리가 실패하거나 결과를 확인할 수 없다
- **THEN** 외부 AI를 호출하지 않고 이유와 다음 행동(다시 촬영·직접 입력)을 안내한다

#### Scenario: 가림 방법이 적용되지 않았다
- **GIVEN** 가림 방법이 아직 정해지지 않았거나 적용되지 않았다
- **WHEN** 사용자가 올린 파일을 읽으려 한다
- **THEN** 외부 AI를 호출하지 않는다. 개인정보가 없는 앱 내장 예시 계약서만 시험에 사용한다

### Requirement: 계약 핵심 정보 읽기
시스템은 MUST 계약 유형·보증금·월세·시작일·종료일을 읽어 정해진 형식으로 돌려준다. 읽지 못한 값은 지어내지 않고 비워 두며 「확인 필요」로 표시한다. 형식이 어긋난 응답은 실패로 처리한다.

출처: [CON-6](https://chlwhd0.atlassian.net/browse/CON-6)·[CON-25](https://chlwhd0.atlassian.net/browse/CON-25) · [AI-01](https://app.notion.com/p/435dc9a9e9068146a9f1e03e5a51ee4c) · [SB D2-02](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-219)

#### Scenario: 모든 항목을 읽는다 (Normal)
- **WHEN** 선명한 지원 계약서의 읽기가 끝난다
- **THEN** 계약 유형·보증금·월세·계약 기간을 각각 「수정」 버튼과 함께 보여 준다

#### Scenario: 일부만 읽는다
- **WHEN** 월세를 읽지 못했다
- **THEN** 읽은 항목은 보여 주고 월세는 값 없이 「확인 필요」로 표시한다

#### Scenario: 항목을 하나도 읽지 못한다 (Empty)
- **WHEN** 읽기는 끝났지만 읽은 항목이 0개다
- **THEN** 「읽은 항목이 없어요」와 이유, 「다시 촬영」·「직접 입력」을 보여 준다 ([SB D2-02-E](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-590))

#### Scenario: 정확도 시험
- **WHEN** 정답을 표시한 시험 계약서 50건(선명 35·흐림 15)을 읽는다
- **THEN** 읽기 정확도가 95% 이상이고 지어낸 값이 0건이다

### Requirement: 읽는 중 상태와 시간 제한
시스템은 MUST 읽는 동안 「파일 확인 중 → 글자 읽는 중 → 항목 정리 중」을 차례로 보여 주고 읽는 중인 값은 노출하지 않는다. 30초가 지나면 대기 안내를 보여 주고, 90초가 지나면 중단해 읽기 실패로 처리한다.

출처: [CON-6](https://chlwhd0.atlassian.net/browse/CON-6)·[CON-16](https://chlwhd0.atlassian.net/browse/CON-16) · [정책 P-12](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705) · [NFR-13](https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc) · [SB D2-02-L](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-523)

#### Scenario: 읽는 중이다 (Loading)
- **WHEN** 파일 접수 직후다
- **THEN** 1초 안에 단계 문구와 값 자리의 뼈대 화면을 보여 주고, 2초 뒤 「취소」를 보여 준다

#### Scenario: 30초가 지난다
- **WHEN** 읽기가 30초 넘게 걸린다
- **THEN** 「조금 더 걸리고 있어요」를 보여 주고 계속 기다린다

#### Scenario: 90초가 지난다 (Error)
- **WHEN** 자동 재시도를 포함해 90초 안에 끝나지 않는다
- **THEN** 읽기를 중단하고 「읽는 데 너무 오래 걸렸어요」를 보여 준다

### Requirement: 읽기 실패와 직접 입력
시스템은 MUST 읽기에 실패하면 원인(흐림, 연결 끊김, 시간 초과)별 문구와 「다시 시도」·「직접 입력」을 보여 준다. 자동 재시도는 2회 이하다.

출처: [CON-6](https://chlwhd0.atlassian.net/browse/CON-6) · [AC EP-03-US-01](https://app.notion.com/p/430dc9a9e90681c89c16d871e7bcf7db) · [SB D2-02-ERR](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-647)

#### Scenario: 흐려서 읽지 못한다 (Error)
- **WHEN** 사진이 흐려 읽기에 실패하고 「다시 시도」를 누른다
- **THEN** 촬영·업로드 화면으로 이동한다

#### Scenario: 흐림이 아닌 원인으로 실패한다
- **WHEN** 시간 초과나 서버 오류 뒤 「다시 시도」를 누른다
- **THEN** 같은 파일로 다시 읽는다

#### Scenario: 직접 입력한다
- **WHEN** 「직접 입력」을 누른다
- **THEN** 빈 항목 4개를 수정 창으로 하나씩 입력해 확인 화면을 채울 수 있다

### Requirement: 읽은 값 확인과 수정
시스템은 MUST 항목마다 수정 창(계약 유형 선택, 보증금 만원 단위, 월세 원 단위, 시작일·종료일)을 제공하고, 「입력 완료」 또는 「선택 완료」 후 1초 안에 새 값을 보여 준다. 읽은 값과 사용자가 고친 값은 구분해 보관한다.

출처: [CON-7](https://chlwhd0.atlassian.net/browse/CON-7)·[CON-17](https://chlwhd0.atlassian.net/browse/CON-17)·[CON-27](https://chlwhd0.atlassian.net/browse/CON-27) · [NFR-02](https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc) · [WF 수정 창](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=230-39)

#### Scenario: 보증금을 고친다 (Normal)
- **GIVEN** 보증금이 1,500만원으로 표시된다
- **WHEN** 2000을 입력하고 「입력 완료」를 누른다
- **THEN** 1초 안에 2,000만원으로 표시하고 읽은 원래 값도 보관한다

#### Scenario: 수정 창을 연다 (Active)
- **WHEN** 항목의 「수정」을 누른다
- **THEN** 배경을 어둡게 하고 그 항목의 수정 창 하나만 연다

#### Scenario: 저장이 진행 중이다 (Loading)
- **WHEN** 고친 값을 서버에 저장하는 중이다
- **THEN** 같은 저장을 다시 보낼 수 없게 한다

### Requirement: 취소·실패 시 확정값 유지
시스템은 MUST 수정을 취소하거나 저장·분석 요청이 실패하면 고치기 전 확정값을 유지하고 다시 시도할 수 있게 한다.

출처: [CON-7](https://chlwhd0.atlassian.net/browse/CON-7)·[CON-29](https://chlwhd0.atlassian.net/browse/CON-29) · [AC EP-03-US-02](https://app.notion.com/p/430dc9a9e90681c89c16d871e7bcf7db)

#### Scenario: 수정을 취소한다
- **WHEN** 수정 창에서 값을 바꾼 뒤 「취소」나 바깥 영역을 누른다
- **THEN** 창만 닫고 이전 값을 그대로 보여 준다

#### Scenario: 저장에 실패한다 (Error)
- **WHEN** 고친 값의 저장이 실패한다
- **THEN** 실패를 안내하고 이전 확정값을 유지하며 다시 시도할 수 있다

### Requirement: 입력값 검사
시스템은 MUST 종료일이 시작일보다 앞서면 저장하지 않고 이유를 안내한다. 월세 0원(전세)은 허용한다.

출처: [CON-17](https://chlwhd0.atlassian.net/browse/CON-17)·[CON-27](https://chlwhd0.atlassian.net/browse/CON-27) · [AC EP-03-US-02](https://app.notion.com/p/430dc9a9e90681c89c16d871e7bcf7db) · [WF 기간 수정](https://www.figma.com/design/bg9Yxne20LFRF7WTauPosN?node-id=230-83)

#### Scenario: 날짜가 뒤바뀐다 (Error)
- **WHEN** 종료일을 시작일보다 앞으로 골라 「선택 완료」를 누른다
- **THEN** 저장하지 않고 이유를 안내하며 이전 기간을 유지한다

#### Scenario: 전세 계약이다
- **WHEN** 월세를 0원으로 입력한다
- **THEN** 저장한다

### Requirement: 필수 항목 확인 후 진행
시스템은 MUST 계약 유형·보증금·월세·시작일·종료일 중 하나라도 비어 있으면 분석을 요청하지 않고 빈 항목을 표시한다.

출처: [CON-6](https://chlwhd0.atlassian.net/browse/CON-6) · [AC EP-03-US-01 경계](https://app.notion.com/p/430dc9a9e90681c89c16d871e7bcf7db) · [SB D2-02](https://www.figma.com/design/v1Qa3DGlcnQaAq3A2sG8Ir?node-id=1-219)

#### Scenario: 빈 항목이 있다 (Empty)
- **WHEN** 빈 항목이 있는 상태에서 「확인 완료 · 분석 시작」을 누른다
- **THEN** 요청을 보내지 않고 빈 항목을 표시한다

#### Scenario: 모두 채웠다
- **WHEN** 필수 항목이 모두 있는 상태에서 「확인 완료 · 분석 시작」을 누른다
- **THEN** 분석 요청을 보낸다

### Requirement: 확인한 값으로만 분석 요청
시스템은 MUST 사용자가 「확인 완료 · 분석 시작」을 누른 최신 확정값으로만 분석을 요청한다. 분석 요청의 응답은 접수만 알리는 가짜 응답이며, 접수 뒤 해설 화면에서 「AI 해설」 요구사항에 따라 해설을 만든다.

출처: [CON-28](https://chlwhd0.atlassian.net/browse/CON-28) · [정책 P-10](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705) · [NFR-04](https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc)

#### Scenario: 고친 값으로 요청한다
- **GIVEN** 보증금을 고쳤다
- **WHEN** 「확인 완료 · 분석 시작」을 누른다
- **THEN** 분석 요청에 고친 보증금이 담기고, 고친 보증금을 반영한 해설 화면을 보여 준다

#### Scenario: 확인하지 않았다
- **WHEN** 사용자가 확인 완료를 누르지 않았다
- **THEN** 분석 요청을 보내지 않는다

#### Scenario: 분석 요청이 실패한다 (Error)
- **WHEN** 분석 요청이 실패한다
- **THEN** 확정값을 유지한 채 「다시 시도」를 보여 준다

### Requirement: AI 해설
시스템은 MUST 사용자가 확인한 값(예시 데이터는 가상 조항 포함)만 AI에 보내 쉬운 해설을 만든다. 계약서 파일은 보내지 않는다. 해설 화면 맨 위에는 계약의 안전 여부를 판단한 결과가 아니라는 안내를 보여 준다. 근거는 확인해 둔 법 조문 목록에서만 고른다. 안전을 단정하는 말, 확인한 값이나 법정 기준과 다른 금액, 정해진 형식을 어긴 답은 버린다.

출처: [CON-8](https://chlwhd0.atlassian.net/browse/CON-8)·[CON-10](https://chlwhd0.atlassian.net/browse/CON-10) · [AI 기능 상세 명세](https://app.notion.com/p/435dc9a9e9068146a9f1e03e5a51ee4c) · design.md 「범위 밖 추가: AI 해설(AI-02) 연결」 (Sprint 2 항목을 앞당김, 시험 50건 평가는 하지 않음)

#### Scenario: 만드는 중이다 (Loading)
- **WHEN** 해설 화면이 열리고 AI 답을 기다린다
- **THEN** 확인한 계약 내용과 「AI가 해설을 만들고 있어요」 안내를 보여 준다

#### Scenario: 해설을 만든다 (Normal)
- **WHEN** AI 답이 검사를 통과한다
- **THEN** 「AI 해설」 표시, 틀릴 수 있으니 원문과 근거를 확인하라는 안내, 먼저 확인할 것, 조항별 해설을 보여 준다

#### Scenario: 해설을 만들지 못한다 (Error)
- **WHEN** AI 호출이 실패하거나, 키가 없거나, 호출 제한을 넘거나, 답이 검사를 통과하지 못한다
- **THEN** 미리 써 둔 문장을 「예시 해설」로 표시해 보여 주고, AI가 만든 해설이 아니라고 알린다

#### Scenario: 예시 계약서가 아니다
- **GIVEN** 직접 올리거나 직접 입력한 계약 정보다
- **WHEN** 해설 화면이 열린다
- **THEN** 예시 조항을 보여 주지 않고, 계약서 조항을 읽는 기능은 아직 연결되지 않았다고 안내한다

### Requirement: 중복 요청 차단
시스템은 MUST 같은 올리기·읽기·분석 요청을 동시에 1건만 처리한다. 누른 버튼은 즉시 비활성으로 바꾸고 서버에서도 중복을 막는다.

출처: [CON-16](https://chlwhd0.atlassian.net/browse/CON-16)·[CON-28](https://chlwhd0.atlassian.net/browse/CON-28) · [정책 P-10](https://app.notion.com/p/435dc9a9e9068161b112ed87d45d5705) · [NFR-04](https://app.notion.com/p/430dc9a9e90681a1a254eeedcc0491bc)

#### Scenario: 여러 번 누른다 (Active)
- **WHEN** 「확인 완료 · 분석 시작」을 빠르게 여러 번 누른다
- **THEN** 서버에서 처리하는 요청은 1건이다

### Requirement: 예시 데이터와 오류 체험
시스템은 MUST 「예시 데이터 채우기」 버튼으로 개인정보가 없는 한국어 예시 계약서(2~3종)를 선택할 수 있게 하고, 「오류 Fallback 체험」 토글로 읽기 실패를 재현한다. 예시 결과에는 예시 데이터라고 표시한다.

출처: [CON-54](https://chlwhd0.atlassian.net/browse/CON-54)·[CON-15](https://chlwhd0.atlassian.net/browse/CON-15) · 프로젝트 규칙 `CLAUDE.md` 3절 · Figma 화면 없음

#### Scenario: 예시로 시작한다
- **WHEN** 「예시 데이터 채우기」를 누른다
- **THEN** 외부 AI 호출 없이 예시 계약서의 값이 확인 화면에 채워지고 「예시 데이터」로 표시된다

#### Scenario: 실패를 체험한다 (Error)
- **WHEN** 「오류 Fallback 체험」을 켜고 계약서를 올린다
- **THEN** 읽기 실패 화면과 「다시 시도」·「직접 입력」을 보여 준다
