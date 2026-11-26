# Talking Star

Antigravity, Codex, Gemini, Claude, 로컬 LLM을 토론에 초대할 수 있는 로컬 웹 앱입니다.

## 실행

프로젝트 폴더에서 아래 명령을 실행한 뒤 브라우저에서 http://127.0.0.1:4173/ 을 엽니다.

```powershell
npm.cmd ci
npm.cmd start
```

실제 토론은 로그인된 Codex CLI와 Gemini CLI를 사용합니다. Codex는 `codex login status`로 확인할 수 있습니다. Gemini 로그인이 필요하면 프로젝트 폴더에서 `npx.cmd gemini`를 실행해 로그인합니다. 웹 화면의 **예시 토론 보기**는 모델 호출 없이 동작합니다.

화면 상단의 **CLI 연결 확인**에서 Antigravity, Gemini, Codex, Claude 각각의 **확인**을 누를 수 있습니다. 앱이 사용하는 실행 경로로 버전을 읽은 뒤 짧은 모델 요청을 보내며, 설치·경로 문제, 인증 문제, 모델 호출 실패를 구분해 표시합니다. 메뉴를 접어도 각 CLI의 확인 결과가 상단에 남습니다.

기본 참가자는 Antigravity와 Codex입니다. Antigravity는 공식 `agy` CLI의 Google 로그인 세션을 사용합니다. 최초 인증이 필요하면 상단의 **Antigravity → 확인 → 로그인 창 열기**를 사용합니다. 기존 Gemini CLI는 별도 참가자로 선택할 수 있습니다. [Antigravity CLI 자동화 문서](https://antigravity.google/docs/cli/headless/)

Gemini에 **인증 확인 필요**가 표시되면 **로그인 창 열기**를 누릅니다. 열린 PowerShell 창에서 **Login with Google**을 선택하고 브라우저 인증을 완료합니다. 토론실로 돌아와 **다시 확인**을 눌러 **연결 정상**을 확인합니다.

**API 키 설정 필요**가 표시되면 [Google AI Studio](https://aistudio.google.com/apikey)에서 발급한 키를 연결 확인 창에 입력하고 **키 적용 및 확인**을 누릅니다. 키는 실행 중인 서버 메모리에만 보관되고 서버를 종료하면 사라집니다. [Gemini CLI 인증 안내](https://geminicli.com/docs/get-started/authentication/#use-gemini-api-key)

## 토론 방식

- 1~4 라운드를 선택합니다. 한 라운드에서 선택한 참가자들이 순서대로 발언합니다.
- 각 모델에는 주제와 이전 발언을 전달합니다. 발언은 한 차례가 끝날 때마다 화면에 추가됩니다.
- 마지막에 Codex가 대화 전체를 바탕으로 합의점, 남은 이견, 다음 단계를 정리합니다.
- 중지 버튼으로 진행 중인 토론을 중단할 수 있습니다. 발언과 결론은 제목, 목록, 표, 코드 블록으로 표시됩니다. 실행용 프롬프트의 **복사**는 Markdown 원문을 복사합니다.

### 지난 토론 이어가기

토론이 시작되면 현재 브라우저에 기록을 만들고 발언과 결론을 받을 때마다 저장합니다. **지난 토론**에서 기록을 고르고 **추가 의견 → 이 토론 이어가기**를 사용합니다. 기존 주제와 최근 발언·결론을 현재 선택한 모델과 설정으로 보내고, 새 발언과 결론을 같은 기록에 추가합니다. 참고 자료가 더 필요하면 토론 설정에서 다시 지정할 수 있습니다. 저장 기능이 적용되기 전의 토론은 목록에 소급해서 추가되지 않습니다.

다른 브라우저로 옮기거나 백업하려면 **JSON 내보내기**와 **JSON 가져오기**를 사용합니다. 브라우저 저장 공간을 지우면 백업한 JSON으로 다시 가져올 수 있습니다.

서버는 이 PC의 루프백 주소에서 실행됩니다. 실제 토론의 주제와 이전 발언은 두 모델 서비스로 전송됩니다.

### 로컬 웹페이지를 참고 자료로 사용하기

**참고 자료 → 로컬 웹페이지 주소**에 `http://localhost:8000/` 같은 주소를 넣고 **읽기**를 누릅니다. 주소가 비어 있으면 토론 주제에서 로컬 주소를 찾습니다. 가져온 화면 텍스트를 확인하고 필요한 부분을 편집한 뒤 **참고 자료에 첨부**를 누르면 다음 토론에 포함됩니다.

이 PC의 Edge 또는 Chrome으로 페이지를 렌더링해 화면 텍스트를 가져옵니다. 기존 브라우저의 로그인 세션은 공유하지 않으며, 같은 서버에서 GET으로 불러오는 페이지와 데이터가 대상입니다. 화면이 길면 처음 24 KB를 가져옵니다. 첨부를 확정한 텍스트는 실제 토론을 시작할 때 참가 모델에 전달됩니다.

### 로컬 폴더를 경로로 참조하기

**참고 자료 → 로컬 폴더 경로**에 탐색기에서 복사한 절대 경로를 붙여 넣습니다. **미리보기 → 폴더 참조 추가**를 누르면 경로가 등록됩니다. 토론을 시작할 때 서버가 해당 폴더의 현재 파일을 읽고, 읽은 파일 목록을 토론 기록에 표시합니다.

기존 첨부와 합쳐 UTF-8 파일 최대 25개, 파일당 24 KB, 합계 80 KB까지 사용합니다. 하위 폴더도 확인하며 심볼릭 링크, 대표적인 키 파일과 `.env`, `.git`, `node_modules`, `.venv`는 건너뜁니다. 실제 토론에 쓰인 텍스트는 참가 모델에 전달됩니다.

## 역할과 페르소나

페르소나는 공개 저술, 연구, 편집 원칙을 바탕으로 만든 **토론 역할과 분석 방법**입니다. 프리셋을 적용하면 해당 에이전트의 역할 입력란이 프리셋 문구로 바뀝니다.

1. **새 토론**에서 참가자와 보조 에이전트를 선택합니다.
2. **페르소나 및 역할 분담**을 눌러 전용 설정 화면을 열고, 역할을 줄 에이전트의 **페르소나 선택** 목록에서 프리셋을 고릅니다.
3. **적용**을 누르고, 필요하면 역할 입력란을 수정합니다. **페르소나 참고 출처**에서 바탕이 된 자료를 열 수 있습니다.
4. 같은 에이전트의 **스킬 선택**에서 필요한 작업 절차를 골라 **추가**합니다. 여러 스킬을 함께 추가하고 개별 제거할 수 있습니다. 페르소나를 바꿔도 선택한 스킬은 유지됩니다.
5. **설정 완료**로 토론 화면에 돌아간 뒤 **토론 시작**을 누르면 역할 문구와 선택한 스킬의 지시문이 해당 에이전트에 전달됩니다. 역할과 스킬의 합계는 에이전트당 1,000자까지입니다.

참가자별로 다른 역할을 지정할 수 있습니다. 웹 검색, 결론 정리, 실행용 프롬프트 작성에도 별도로 역할을 줄 수 있습니다. 예시 토론은 준비된 발언을 표시하므로, 지정한 역할이 반영된 답변은 실제 토론에서 확인할 수 있습니다.

같은 모델로 여러 페르소나를 토론시키려면 모델 카드의 **이 모델로 토론자 추가**를 누르세요. 추가된 카드에서 이름, 역할, 스킬을 따로 설정합니다. 예를 들어 Codex 한 모델에 워런 버핏과 애스워드 다모다란을 배정하면, 매 라운드에 두 페르소나가 별도로 답하고 발언 기록에도 개별 이름이 표시됩니다. 토론에는 모델 수와 관계없이 기본 참가자와 추가 토론자를 합쳐 두 명 이상이 필요합니다.

목록에서 항목을 고르면 적용 전에 모델에 전달될 지시문과 출처가 표시됩니다. 추가한 스킬은 이름을 펼쳐 작업 절차를 다시 확인할 수 있습니다. 세 분야에 페르소나 24종과 스킬 18종이 있습니다.

### 코딩

| 프리셋 | 토론에서 맡는 일 | 참고 자료 |
| --- | --- | --- |
| 마틴 파울러 · 리팩터링 | 기존 동작을 보존하면서 작고 검증 가능한 변경 순서를 제안합니다. | [Refactoring](https://martinfowler.com/books/refactoring.html) |
| 켄트 벡 · 테스트 주도 개발 | 요구사항을 테스트 사례로 바꾸고, 다음 실패 테스트와 이를 통과시킬 최소 변경을 제안합니다. | [Test Driven Development](https://martinfowler.com/bliki/TestDrivenDevelopment.html) |
| 에츠허르 다익스트라 · 정확성 | 선행 조건과 불변식을 명시하고, 설계의 가정을 깨는 작은 반례를 찾습니다. | [The Humble Programmer](https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html) |
| 벳시 베이어 · 서비스 신뢰성 | 신뢰성 목표, 장애 영향 범위, 관측과 복구 절차를 검토합니다. | [Google SRE Books](https://sre.google/books/) |
| 에릭 에번스 · 도메인 모델 | 업무 용어, 책임 경계, 모델 간 계약을 검토합니다. | [DDD Reference](https://www.domainlanguage.com/ddd/reference/) |
| Google 엔지니어링 · 변경 검토자 | 변경을 작고 독립적으로 검증 가능한 작업으로 나눕니다. | [Small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html) |
| 존 아우스터하우트 · 복잡성 줄이기 | 호출자가 알아야 할 지식과 설정을 살펴보고 인터페이스 변경안을 제시합니다. | [A Philosophy of Software Design](https://web.stanford.edu/~ouster/cgi-bin/book.php) |
| Linux 커널 메인테이너 · 패치 심사 | 변경 이유, 패치 단위, 호환성, 검증 근거를 심사합니다. | [Linux 커널 패치 제출 가이드](https://docs.kernel.org/process/submitting-patches.html) |

### 주식 투자·분석

| 프리셋 | 토론에서 맡는 일 | 참고 자료 |
| --- | --- | --- |
| 워런 버핏 · 기업 가치 | 경쟁 우위, 자본 배분, 현금흐름을 살펴보고 가정에 따른 가격과 가치의 관계를 검토합니다. | [Berkshire Hathaway Owner’s Manual](https://www.berkshirehathaway.com/1996ar/manual.html) |
| 피터 린치 · 성장 가설 | 관찰한 수요를 실적과 시장 기대치로 검증할 수 있는 가설로 바꿉니다. | [One Up on Wall Street](https://www.simonandschuster.com/books/One-Up-On-Wall-Street/Peter-Lynch/9780743200400) |
| 하워드 막스 · 위험과 사이클 | 시장에 이미 반영된 기대, 하방 손실, 유동성, 경기 순환을 점검합니다. | [Oaktree 메모 모음](https://www.oaktreecapital.com/insights/memo/the-best-of) |
| 존 보글 · 비용과 분산 | 저비용 분산 지수를 기준으로 수수료, 거래 비용, 집중도를 비교합니다. | [Vanguard의 인덱스 투자 소개](https://corporate.vanguard.com/content/corporatesite/us/en/corp/who-we-are/pressroom/press-release-50th-anniversary-vanguard-500-index-fund-083126.html) |
| 애스워드 다모다란 · 가치평가 | 기업 가설을 현금흐름과 할인율에 연결하고 평가 방법별 차이를 해석합니다. | [Damodaran의 가치평가 개요](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/background/valintro.htm) |
| 벤저민 그레이엄 · 안전마진 | 보수적 가치와 가격의 차이, 부채, 이익의 질을 점검합니다. | [NYU 가치투자 강의](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/invphillectures/val.html) |
| 케네스 프렌치 · 정량 팩터 | 시장·규모·가치·수익성 노출과 검증에 필요한 데이터를 점검합니다. | [Kenneth French Data Library](https://mba.tuck.dartmouth.edu/pages/faculty/Ken.french/data_library.html) |
| 공시 검토자 · 이익의 질 | 보고 이익과 조정 이익, 현금흐름과 희석 효과를 대조합니다. | [SEC Non-GAAP 안내](https://www.sec.gov/rules-regulations/staff-guidance/corporation-finance-interpretations/non-gaap-financial-measures) |

### 시사

| 프리셋 | 토론에서 맡는 일 | 참고 자료 |
| --- | --- | --- |
| 알레산드라 갈로니 · 사실 검증 | 사건일과 보도일을 구분하고, 확인된 사실과 주장에 어떤 출처가 있는지 확인합니다. | [Reuters Institute 인터뷰](https://reutersinstitute.politics.ox.ac.uk/news/alessandra-galloni-how-restore-trust-news-focus-ruthlessly-facts) |
| 필립 테틀록 · 확률 예측 | 판정 가능한 질문과 기한을 정하고, 기초율과 예측을 수정할 조건을 제시합니다. | [Forecasting Tournaments](https://faculty.wharton.upenn.edu/wp-content/uploads/2015/07/2014---forecasting-tournaments-tools-for-increasing-transparency-and-improving-debate.pdf) |
| 엘리너 오스트롬 · 정책과 제도 | 이해관계자별 권한과 유인, 정책 집행 방식, 지역별 차이를 분석합니다. | [노벨상 강연](https://www.nobelprize.org/uploads/2018/06/ostrom_lecture.pdf) |
| 아마르티아 센 · 사회적 영향 | 정책이 집단별로 실질적인 선택과 기회에 미치는 영향을 살핍니다. | [노벨상 자서전](https://www.nobelprize.org/prizes/economic-sciences/1998/sen/biographical/) |
| 한스 로슬링 · 통계 맥락 | 분모, 비교 대상, 장기 추세를 통해 사례가 전체를 대표하는지 확인합니다. | [Gapminder Factfulness](https://www.gapminder.org/factfulness/instincts/) |
| 대니얼 카너먼 · 판단 편향 | 초기 판단을 기초율과 반대 근거에 비춰 다시 검토합니다. | [노벨상 강연](https://www.nobelprize.org/uploads/2018/06/kahnemann-lecture.pdf) |
| 에스테르 뒤플로 · 정책 효과 | 정책 대상과 비교 집단, 효과의 크기와 적용 조건을 검토합니다. | [노벨상 강연](https://www.nobelprize.org/uploads/2019/10/duflo-lecture.pdf) |
| 토머스 셸링 · 협상과 유인 | 당사자별 목표, 제약, 약속과 협상 시나리오를 비교합니다. | [노벨상 연구 소개](https://www.nobelprize.org/prizes/themes/the-sveriges-riksbank-prize-in-economic-sciences-in-memory-of-alfred-nobel-1969-2007/) |

### 스킬

스킬은 토론 중 사용할 작업 절차와 답변 형식을 모델에 전달하는 프리셋입니다. 예를 들어 **워런 버핏 · 기업 가치**에 **SEC 10-K 공시 읽기**와 **DCF 민감도 분석**을 함께 지정할 수 있습니다.

| 분야 | 스킬 |
| --- | --- |
| 코딩 | [Google 코드 리뷰](https://google.github.io/eng-practices/review/developer/small-cls.html), [테스트 주도 개발](https://martinfowler.com/bliki/TestDrivenDevelopment.html), [Google SRE 장애 회고](https://sre.google/workbook/postmortem-culture/) |
| 주식 투자·분석 | [SEC 10-K 공시 읽기](https://www.sec.gov/answers/reada10k.htm), [DCF 민감도 분석](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/background/valintro.htm), [팩터 노출 점검](https://www.aqr.com/-/media/AQR/Documents/Journal-Articles/AQR-PracAppFactFictionandFactorInvesting.pdf?sc_lang=en) |
| 시사 | [Reuters 출처 검증](https://reutersagency.com/about/standards-values/), [확률 예측 검토](https://faculty.wharton.upenn.edu/wp-content/uploads/2015/07/2014---forecasting-tournaments-tools-for-increasing-transparency-and-improving-debate.pdf), [Gapminder 통계 점검](https://www.gapminder.org/factfulness/instincts/) |
| 코딩 | [카나리 배포 계획](https://sre.google/workbook/canarying-releases/), [도메인 경계 설계](https://www.domainlanguage.com/ddd/reference/), [패치 분할과 검증](https://docs.kernel.org/process/submitting-patches.html) |
| 주식 투자·분석 | [조정 실적 대조](https://www.sec.gov/rules-regulations/staff-guidance/corporation-finance-interpretations/non-gaap-financial-measures), [비교기업 멀티플](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/background/valintro.htm), [경영진 설명과 현금흐름 대조](https://www.sec.gov/files/rules/interp/2020/33-10751.pdf) |
| 시사 | [정책 효과 근거표](https://www.nobelprize.org/uploads/2019/10/duflo-lecture.pdf), [이해관계자와 권한 비교](https://www.nobelprize.org/uploads/2018/06/ostrom_lecture.pdf), [협상 시나리오 비교](https://www.nobelprize.org/prizes/themes/the-sveriges-riksbank-prize-in-economic-sciences-in-memory-of-alfred-nobel-1969-2007/) |
