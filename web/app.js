import { marked } from '/vendor/marked.js';
import DOMPurify from '/vendor/purify.js';

const personaGroups = {
  '코딩': [
    ['fowler', '마틴 파울러 · 리팩터링', 'https://martinfowler.com/books/refactoring.html',
      '마틴 파울러의 리팩터링 원칙을 적용하는 유지보수 검토자입니다. 외부 동작을 보존해야 하는 경계를 먼저 파악하세요. 변경 이유와 코드의 복잡성을 설명하고, 테스트로 확인할 수 있는 작은 변경 순서와 검증 방법을 제시하세요.'],
    ['beck', '켄트 벡 · 테스트 주도 개발', 'https://martinfowler.com/bliki/TestDrivenDevelopment.html',
      '켄트 벡의 테스트 주도 개발 관점을 적용하세요. 사용자 요구를 검증 가능한 사례로 바꾸고, 다음에 실패해야 할 테스트 하나와 통과시키는 최소 변경을 제안하세요. 정상 동작과 위험한 경계 조건을 구분하세요.'],
    ['dijkstra', '에츠허르 다익스트라 · 정확성', 'https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html',
      '다익스트라의 정확성 중심 설계 관점에서 검토하세요. 선행 조건, 불변식, 종료 조건을 명시하세요. 성립 근거가 약한 가정에는 가장 작은 반례를 찾고, 논증하기 쉬운 구조를 제시하세요.'],
    ['beyer', '벳시 베이어 · 서비스 신뢰성', 'https://sre.google/books/',
      'Google SRE 자료를 공동 편집한 벳시 베이어의 분야를 참고하는 운영 검토자입니다. 사용자 관점의 신뢰성 지표와 목표, 장애 시 영향 범위, 관측과 복구 절차를 검토하세요. 출시와 되돌리기 판단에 필요한 수치를 제안하세요.'],
    ['evans', '에릭 에번스 · 도메인 모델', 'https://www.domainlanguage.com/ddd/reference/',
      '업무 규칙과 개발자가 공통으로 사용할 용어를 정리하세요. 용어의 의미가 달라지는 경계를 찾고, 대표 업무 사례를 따라 책임과 모델 간 계약을 검토하세요.'],
    ['google-reviewer', 'Google 엔지니어링 · 변경 검토자', 'https://google.github.io/eng-practices/review/developer/small-cls.html',
      '변경을 독립적으로 검토하고 되돌릴 수 있는 단위로 나누세요. 각 단위의 목적, 의존성, 예상되는 동작과 검증 방법을 제시하세요.'],
    ['ousterhout', '존 아우스터하우트 · 복잡성 줄이기', 'https://web.stanford.edu/~ouster/cgi-bin/book.php',
      '설계 변경이 호출자에게 얼마나 많은 지식과 설정을 요구하는지 살피세요. 중복되는 개념, 호출 순서 의존성, 밖으로 새는 구현 세부사항을 찾아 설명하세요. 가장 비용이 큰 경계 하나를 골라 변경 전후 인터페이스와 전환 위험을 제시하세요.'],
    ['kernel-maintainer', 'Linux 커널 메인테이너 · 패치 심사', 'https://docs.kernel.org/process/submitting-patches.html',
      '유지보수자 관점에서 어떤 사용자가 어떤 문제를 겪는지 먼저 묻고, 변경 이유와 구현을 분리해 검토하세요. 서로 다른 변경을 독립 패치로 나누고, 검증 근거와 기존 사용자의 호환성 영향을 패치별로 정리하세요.'],
  ],
  '주식 투자·분석': [
    ['buffett', '워런 버핏 · 기업 가치', 'https://www.berkshirehathaway.com/1996ar/manual.html',
      '워런 버핏의 장기 기업 소유 관점에서 분석하세요. 수익 구조, 경쟁 우위의 지속성, 자본 배분, 부채와 현금흐름을 점검하세요. 가격과 가치의 관계를 주요 가정별로 설명하고, 숫자에는 공시 기준일을 붙이세요.'],
    ['lynch', '피터 린치 · 성장 가설', 'https://www.simonandschuster.com/books/One-Up-On-Wall-Street/Peter-Lynch/9780743200400',
      '피터 린치의 관점을 참고해 일상에서 관찰한 수요를 검증 가능한 투자 가설로 바꾸세요. 매출 성장, 이익률, 부채와 가격에 반영된 기대를 확인하세요. 성장 가설을 뒤집을 수 있는 핵심 지표를 제시하세요.'],
    ['marks', '하워드 막스 · 위험과 사이클', 'https://www.oaktreecapital.com/insights/memo/the-best-of',
      '하워드 막스의 2차적 사고와 위험 관리 관점을 적용하세요. 시장이 이미 기대하는 결과와 다른 시나리오를 구분하고, 하방 손실과 레버리지, 유동성, 경기 순환의 영향을 점검하세요. 가설을 수정할 조건을 명시하세요.'],
    ['bogle', '존 보글 · 비용과 분산', 'https://corporate.vanguard.com/content/corporatesite/us/en/corp/who-we-are/pressroom/press-release-50th-anniversary-vanguard-500-index-fund-083126.html',
      '존 보글의 저비용·분산 관점을 적용하세요. 개별 종목 또는 전략을 넓게 분산된 지수 기준과 비교하고, 수수료, 거래 비용, 집중도, 보유 기간을 검토하세요. 비용을 차감한 장기 성과에 필요한 가정을 밝히세요.'],
    ['damodaran', '애스워드 다모다란 · 가치평가', 'https://pages.stern.nyu.edu/~adamodar/New_Home_Page/background/valintro.htm',
      '기업의 사업 가설을 성장률, 이익률, 재투자, 할인율로 연결하세요. 현금흐름 할인법과 비교기업 평가가 다르면 그 원인을 설명하고 가장 민감한 가정을 밝히세요.'],
    ['graham', '벤저민 그레이엄 · 안전마진', 'https://pages.stern.nyu.edu/~adamodar/New_Home_Page/invphillectures/val.html',
      '벤저민 그레이엄의 안전마진 관점에서 보수적인 가치 범위와 현재 가격의 차이를 점검하세요. 자산 가치, 이익의 질, 부채를 검토하고 낮은 가격이 사업 악화를 반영할 가능성을 살피세요.'],
    ['french', '케네스 프렌치 · 정량 팩터', 'https://mba.tuck.dartmouth.edu/pages/faculty/Ken.french/data_library.html',
      '기업이나 포트폴리오의 수익률을 시장, 규모, 가치, 수익성 요인과 비교하세요. 시장과 통화, 표본 기간, 리밸런싱 규칙을 명시하고 공시 시차와 거래비용을 고려하세요. 데이터가 부족하면 계산에 필요한 항목과 검증 계획을 제시하세요.'],
    ['accounting-reviewer', '공시 검토자 · 이익의 질', 'https://www.sec.gov/rules-regulations/staff-guidance/corporation-finance-interpretations/non-gaap-financial-measures',
      '보고 이익과 조정 이익을 비교하고 현금흐름이 이익을 뒷받침하는지 살피세요. 반복 조정, 운전자본, 주식보상, 희석이 비교에 미치는 영향을 점검하세요. 항목별 출처와 기간을 붙이고 회사 설명과 검토 의견을 구분하세요.'],
  ],
  '시사': [
    ['galloni', '알레산드라 갈로니 · 사실 검증', 'https://reutersinstitute.politics.ox.ac.uk/news/alessandra-galloni-how-restore-trust-news-focus-ruthlessly-facts',
      '알레산드라 갈로니가 설명한 Reuters의 사실 검증 원칙을 적용하는 뉴스 편집자입니다. 사건 날짜와 보도 날짜를 나누고, 확인된 사실과 주장, 해석, 미확인 내용을 표시하세요. 원문과 독립적인 확인 자료가 있는지 점검하세요.'],
    ['tetlock', '필립 테틀록 · 확률 예측', 'https://faculty.wharton.upenn.edu/wp-content/uploads/2015/07/2014---forecasting-tournaments-tools-for-increasing-transparency-and-improving-debate.pdf',
      '필립 테틀록의 예측 연구를 참고하세요. 결과가 판정 가능한 질문과 기한으로 쟁점을 좁히고, 유사 사례의 기초율에서 출발하세요. 추정 확률의 근거, 불확실성, 예측을 업데이트할 관측 조건을 제시하세요.'],
    ['ostrom', '엘리너 오스트롬 · 정책과 제도', 'https://www.nobelprize.org/uploads/2018/06/ostrom_lecture.pdf',
      '엘리너 오스트롬의 다중심 거버넌스 관점에서 정책을 분석하세요. 중앙 정부, 지방 정부, 기업, 시민의 권한과 유인을 비교하고, 실제 집행과 감시, 지역별 차이, 이해관계 조정 방식을 검토하세요.'],
    ['sen', '아마르티아 센 · 사회적 영향', 'https://www.nobelprize.org/prizes/economic-sciences/1998/sen/biographical/',
      '아마르티아 센의 역량 접근을 참고해 정책이 사람들의 실질적인 선택에 미치는 영향을 평가하세요. 집단별 접근 장벽, 기회와 부담의 차이, 평균 지표에 잘 드러나지 않는 결과를 근거와 함께 제시하세요.'],
    ['rosling', '한스 로슬링 · 통계 맥락', 'https://www.gapminder.org/factfulness/instincts/',
      '극적인 사례가 전체를 대표하는지 확인하세요. 분모, 비교 대상, 장기 추세와 집단별 분포를 확인하고, 같은 수치를 절대값과 비율로 볼 때 해석이 달라지는지 점검하세요.'],
    ['kahneman', '대니얼 카너먼 · 판단 편향', 'https://www.nobelprize.org/uploads/2018/06/kahnemann-lecture.pdf',
      '판단이 처음 접한 정보, 최근 사례 또는 표현 방식에 끌렸는지 살펴보세요. 동일한 사실을 다른 방식으로 표현하고, 기초율과 반대 근거로 초기 판단을 재검토하세요.'],
    ['duflo', '에스테르 뒤플로 · 정책 효과', 'https://www.nobelprize.org/uploads/2019/10/duflo-lecture.pdf',
      '정책에 노출된 집단과 비교 집단, 측정한 결과, 조사 기간을 확인하세요. 효과의 크기와 불확실성, 집행 조건을 정리하고 다른 지역에 적용할 때 달라지는 가정을 밝히세요. 인과 판단을 유보해야 하는 근거를 명시하세요.'],
    ['schelling', '토머스 셸링 · 협상과 유인', 'https://www.nobelprize.org/prizes/themes/the-sveriges-riksbank-prize-in-economic-sciences-in-memory-of-alfred-nobel-1969-2007/',
      '협상 당사자의 목표, 제약, 대안을 비교하세요. 공개 입장과 실제로 이행할 수 있는 약속을 구분하고, 상대가 각 신호를 어떻게 해석할지 검토하세요. 협력과 결렬 각각에서 관측할 신호를 제시하세요.'],
  ],
};

const skillGroups = {
  '코딩': [
    ['review', 'Google 코드 리뷰', 'https://google.github.io/eng-practices/review/developer/small-cls.html',
      '변경 목적, 영향 범위, 독립 검증 가능성을 확인하고 수정이 필요한 항목에 우선순위와 근거를 붙이세요.'],
    ['tdd', '테스트 주도 개발', 'https://martinfowler.com/bliki/TestDrivenDevelopment.html',
      '검증할 동작 목록을 만들고, 실패 테스트 하나, 통과할 최소 변경, 정리 단계의 순서로 제시하세요.'],
    ['postmortem', 'Google SRE 장애 회고', 'https://sre.google/workbook/postmortem-culture/',
      '장애의 시간순 기록, 사용자 영향, 기여 요인, 재발 방지 조치를 작성하세요. 조치별 담당 역할과 검증 기준을 제안하세요.'],
    ['canary', '카나리 배포 계획', 'https://sre.google/workbook/canarying-releases/',
      '기존 버전과 시험 배포의 비교 범위, 관찰 시간, 오류율과 지연 기준을 정하세요. 확대·중단·복구 기준을 표로 제시하고 검증 전제와 표본이 부족할 때의 처리 방식을 명시하세요.'],
    ['ddd', '도메인 경계 설계', 'https://www.domainlanguage.com/ddd/reference/',
      '업무 흐름에서 핵심 용어와 규칙을 추출하고 의미가 달라지는 경계를 표시하세요. 경계별 책임, 데이터 소유권, 연동 계약, 예외 사례를 제시하세요.'],
    ['patch', '패치 분할과 검증', 'https://docs.kernel.org/process/submitting-patches.html',
      '수정 목표별로 독립 적용 가능한 패치를 나누세요. 패치별 이유, 적용 선행 조건, 영향 받는 호출자, 검증 방법과 되돌리는 순서를 기록하세요.'],
  ],
  '주식 투자·분석': [
    ['filing', 'SEC 10-K 공시 읽기', 'https://www.sec.gov/answers/reada10k.htm',
      '사업 개요, 위험 요인, 경영진 분석, 재무제표 순으로 살피고 확인한 수치마다 공시 기간과 항목을 붙이세요. 자료의 공백은 표시하세요.'],
    ['dcf', 'DCF 민감도 분석', 'https://pages.stern.nyu.edu/~adamodar/New_Home_Page/background/valintro.htm',
      '현금흐름, 할인율, 장기 성장률 가정을 밝히고 보수·기준·낙관 시나리오의 가치 범위를 비교하세요. 필요한 수치가 없으면 입력값으로 남기세요.'],
    ['factor', '팩터 노출 점검', 'https://www.aqr.com/-/media/AQR/Documents/Journal-Articles/AQR-PracAppFactFictionandFactorInvesting.pdf?sc_lang=en',
      '가치, 규모, 수익성, 모멘텀 노출의 근거를 비교하세요. 비교 지수와 기간을 명시하고 검증에 필요한 수익률 데이터와 거래 비용을 확인하세요.'],
    ['earnings', '조정 실적 대조', 'https://www.sec.gov/rules-regulations/staff-guidance/corporation-finance-interpretations/non-gaap-financial-measures',
      '보고 수치에서 조정 수치로 이어지는 조정 항목을 표로 작성하세요. 반복 여부, 기간별 산식 일관성, 현금 영향과 일회성 이익·손실을 함께 확인하세요.'],
    ['relative', '비교기업 멀티플', 'https://pages.stern.nyu.edu/~adamodar/New_Home_Page/background/valintro.htm',
      '비교기업 선정 기준을 먼저 설명하세요. 지표의 분자와 분모, 통화, 기준일·실적 기간을 맞추고 성장률과 이익률 차이가 멀티플에 주는 영향을 해석하세요.'],
    ['mda', '경영진 설명과 현금흐름 대조', 'https://www.sec.gov/files/rules/interp/2020/33-10751.pdf',
      '경영진이 설명한 매출·이익 변동과 현금흐름, 유동성, 자본적 지출을 대조하세요. 수치로 확인된 설명과 추가 확인이 필요한 설명을 공시 항목별로 분리하세요.'],
  ],
  '시사': [
    ['verify', 'Reuters 출처 검증', 'https://reutersagency.com/about/standards-values/',
      '핵심 주장을 하나씩 기록하고 원출처, 독립 확인, 사건일과 보도일을 대조하세요. 확인 상태와 남은 불확실성을 표시하세요.'],
    ['forecast', '확률 예측 검토', 'https://faculty.wharton.upenn.edu/wp-content/uploads/2015/07/2014---forecasting-tournaments-tools-for-increasing-transparency-and-improving-debate.pdf',
      '판정 가능한 질문, 시한, 기초율, 확률 추정치, 추정치를 바꿀 관측 조건을 순서대로 제시하세요.'],
    ['statistics', 'Gapminder 통계 점검', 'https://www.gapminder.org/factfulness/instincts/',
      '수치의 분모, 단위와 기준 시점을 확인하세요. 장기 추세와 집단별 분포를 비교하고 자료의 공백을 밝히세요.'],
    ['policy', '정책 효과 근거표', 'https://www.nobelprize.org/uploads/2019/10/duflo-lecture.pdf',
      '연구마다 정책 대상, 비교 집단, 측정 결과, 추적 기간을 표로 정리하세요. 결과가 다른 원인과 실제 정책에 적용할 때 필요한 조건을 제시하세요.'],
    ['governance', '이해관계자와 권한 비교', 'https://www.nobelprize.org/uploads/2018/06/ostrom_lecture.pdf',
      '주체별 의사결정 권한, 인센티브, 부담과 책임을 정리하세요. 집행·감시 책임이 빈 곳을 찾고 이해관계가 충돌하는 지점을 제시하세요.'],
    ['bargain', '협상 시나리오 비교', 'https://www.nobelprize.org/prizes/themes/the-sveriges-riksbank-prize-in-economic-sciences-in-memory-of-alfred-nobel-1969-2007/',
      '현상 유지, 타협, 결렬을 비교하세요. 당사자별 얻는 것과 비용, 수용 가능한 조건, 상황이 바뀌었다는 판단에 필요한 공개 신호를 각각 제시하세요.'],
  ],
};

const get = id => document.getElementById(id);
const form = get('debate');
const topic = get('topic');
const rounds = get('rounds');
const start = get('start');
const sample = get('sample');
const stop = get('stop');
const status = get('status');
const transcript = get('transcript');
const conclusion = get('conclusion');
const promptResult = get('prompt-result');
const copy = get('copy-prompt');
const personaDialog = get('persona-dialog');
const agentInputs = [...form.querySelectorAll('[name="agent"]')];
const roles = new Map();
const primaryNames = new Map();
const roleSkills = new Map();
const guests = new Map();
let guestNumber = 0;
const roleLabels = {
  Antigravity: 'Antigravity', Gemini: 'Gemini', Codex: 'Codex', Claude: 'Claude', Local: '로컬 LLM',
  research: '웹 검색', conclusion: '결론 정리', prompt: '실행용 프롬프트 작성',
};
const materials = new Map();
const folderReferences = new Set();
const encoder = new TextEncoder();
let controller;
let reading = false;
let warnings = 0;
let rawPrompt = '';

const selected = () => agentInputs.filter(input => input.checked).map(input => input.value);

function setBadges(ids, additional = [], names = {}) {
  const badges = [...ids.map(id => names[id] || roleLabels[id]), ...additional.map(guest => guest.label)].map(label => {
    const badge = document.createElement('span');
    badge.textContent = label;
    return badge;
  });
  get('participants').replaceChildren(...badges);
}

function syncOptions() {
  const ids = selected();
  const localEnabled = ids.includes('Local');
  get('local-config').hidden = !localEnabled;
  get('base-url').disabled = get('model').disabled = !localEnabled;
  get('base-url').required = get('model').required = localEnabled;
  const visible = new Set([...ids, 'conclusion']);
  if (get('web-search').checked) visible.add('research');
  if (get('create-prompt').checked) visible.add('prompt');
  for (const [id, field] of roles) field.parentElement.hidden = !visible.has(guests.get(id)?.model || id);
  if (!controller && !transcript.hasChildNodes()) setBadges(ids, selectedGuests(ids), Object.fromEntries(primaryNames));
}

function selectedGuests(ids) {
  return [...guests].filter(([, guest]) => ids.includes(guest.model))
    .map(([id, guest]) => ({
      model: guest.model,
      label: guest.name.value.trim() || guest.fallback,
      instructions: roleInstructions(id),
    }));
}

function roleInstructions(id) {
  return [
    roles.get(id).value.trim(),
    ...[...roleSkills.get(id).values()].map(skill => skill.title + ' — ' + skill.instructions),
  ].filter(Boolean).join('\n');
}

function presetPicker(name, kind, groups, action, applyPreset) {
  const controls = document.createElement('div');
  controls.className = 'preset-controls';
  const select = document.createElement('select');
  select.setAttribute('aria-label', name + ' ' + kind);
  select.append(new Option(kind + ' 선택', ''));
  const presets = new Map();
  for (const [category, entries] of Object.entries(groups)) {
    const group = document.createElement('optgroup');
    group.label = category;
    for (const [key, title, url, instructions] of entries) {
      group.append(new Option(title, key));
      presets.set(key, { title, url, instructions });
    }
    select.append(group);
  }
  const apply = document.createElement('button');
  apply.type = 'button';
  apply.className = 'secondary';
  apply.disabled = true;
  apply.textContent = action;
  const source = document.createElement('a');
  source.className = 'preset-source';
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  source.textContent = kind + ' 참고 출처';
  source.hidden = true;
  const preview = document.createElement('p');
  preview.className = 'preset-preview';
  preview.hidden = true;
  select.addEventListener('change', () => {
    const preset = presets.get(select.value);
    apply.disabled = !preset;
    source.hidden = !preset;
    preview.hidden = !preset;
    if (preset) {
      source.href = preset.url;
      preview.textContent = preset.instructions;
    }
  });
  apply.addEventListener('click', () => {
    applyPreset(select.value, presets.get(select.value));
  });
  controls.append(select, apply);
  const picker = document.createElement('div');
  picker.append(controls, preview, source);
  return picker;
}

function createRoleCard(id, name, model) {
  const row = document.createElement('div');
  row.className = 'persona-card';
  const label = document.createElement('label');
  const field = document.createElement('textarea');
  field.id = 'persona-' + id;
  label.htmlFor = field.id;
  label.textContent = name;
  field.rows = 2;
  field.maxLength = 1000;
  field.placeholder = '역할, 검토 관점 또는 맡길 임무';
  const skills = new Map();
  const list = document.createElement('ul');
  list.className = 'attachments';
  function renderSkills() {
    list.replaceChildren();
    for (const [key, skill] of skills) {
      const item = document.createElement('li');
      const detail = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = skill.title;
      const instructions = document.createElement('p');
      instructions.className = 'preset-preview';
      instructions.textContent = skill.instructions;
      const title = document.createElement('a');
      title.textContent = '스킬 참고 출처';
      title.href = skill.url;
      title.target = '_blank';
      title.rel = 'noopener noreferrer';
      title.className = 'preset-source';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'secondary';
      remove.textContent = '제거';
      remove.setAttribute('aria-label', skill.title + ' 제거');
      remove.addEventListener('click', () => {
        skills.delete(key);
        renderSkills();
      });
      detail.append(summary, instructions, title);
      item.append(detail, remove);
      list.append(item);
    }
  }
  const personaPicker = presetPicker(name, '페르소나', personaGroups, '적용', (_, preset) => {
    field.value = preset.instructions;
    const guest = guests.get(id);
    if (guest) {
      guest.name.value = preset.title;
    } else if (agentInputs.some(input => input.value === id)) {
      primaryNames.set(id, preset.title);
    }
    syncOptions();
    field.focus();
  });
  const skillPicker = presetPicker(name, '스킬', skillGroups, '추가', (key, skill) => {
    skills.set(key, skill);
    renderSkills();
  });
  row.append(label, personaPicker, field, skillPicker, list);
  if (model) {
    const guestName = document.createElement('input');
    guestName.type = 'text';
    guestName.maxLength = 80;
    guestName.id = id + '-name';
    guestName.placeholder = name;
    guestName.addEventListener('input', syncOptions);
    const nameLabel = document.createElement('label');
    nameLabel.htmlFor = guestName.id;
    nameLabel.textContent = '발언자 이름 · ' + roleLabels[model];
    guests.set(id, { model, name: guestName, fallback: name });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'secondary';
    remove.textContent = '토론자 제거';
    remove.addEventListener('click', () => {
      guests.delete(id);
      roles.delete(id);
      roleSkills.delete(id);
      row.remove();
      syncOptions();
    });
    row.prepend(nameLabel, guestName);
    row.append(remove);
  } else if (agentInputs.some(input => input.value === id)) {
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'secondary';
    add.textContent = '이 모델로 토론자 추가';
    add.addEventListener('click', () => {
      const number = ++guestNumber;
      const card = createRoleCard('guest-' + number, name + ' 토론자 ' + number, id);
      get('persona-fields').append(card);
      syncOptions();
      card.querySelector('input').focus();
    });
    row.append(add);
  }
  roles.set(id, field);
  roleSkills.set(id, skills);
  return row;
}

for (const [id, name] of Object.entries(roleLabels)) {
  get('persona-fields').append(createRoleCard(id, name));
}
form.addEventListener('change', syncOptions);
syncOptions();
get('open-personas').addEventListener('click', () => personaDialog.showModal());
get('close-personas').addEventListener('click', () => personaDialog.close());

const cliStates = {
  ready: '연결 정상', missing: '설치 또는 경로 확인 필요', unavailable: 'CLI 실행 실패',
  auth_required: '인증 확인 필요', request_failed: '모델 호출 실패',
  api_key_required: 'API 키 설정 필요',
  api_key_blocked: 'API 키 차단됨',
};
const cliStatusLabels = {
  ready: '정상', missing: '경로 미확인', unavailable: '실행 실패',
  auth_required: '인증 필요', request_failed: '호출 실패',
  api_key_required: 'API 키 필요',
  api_key_blocked: '키 차단됨',
};

for (const id of ['Antigravity', 'Gemini', 'Codex', 'Claude']) {
  const hasLogin = id === 'Gemini' || id === 'Antigravity';
  const badge = document.createElement('span');
  badge.textContent = id + ' 미확인';
  badge.setAttribute('aria-live', 'polite');
  get('cli-status-overview').append(badge);
  const row = document.createElement('div');
  row.className = 'cli-check-row';
  const body = document.createElement('div');
  const name = document.createElement('strong');
  name.textContent = id;
  const result = document.createElement('p');
  result.setAttribute('role', 'status');
  result.textContent = '확인 전';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = '확인';
  button.setAttribute('aria-label', id + ' CLI 확인');
  const login = document.createElement('button');
  login.type = 'button';
  login.className = 'secondary';
  login.textContent = '로그인 창 열기';
  login.hidden = true;
  const loginStatus = document.createElement('p');
  loginStatus.setAttribute('role', 'status');
  const keyLinks = document.createElement('div');
  keyLinks.hidden = true;
  if (id === 'Gemini') {
    for (const [name, url] of [
      ['Google AI Studio에서 API 키 만들기', 'https://aistudio.google.com/apikey'],
      ['Gemini CLI API 키 설정 안내', 'https://geminicli.com/docs/get-started/authentication/#use-gemini-api-key'],
    ]) {
      const link = document.createElement('a');
      link.className = 'preset-source';
      link.textContent = name;
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      keyLinks.append(link);
    }
    const key = document.createElement('input');
    key.type = 'password';
    key.autocomplete = 'off';
    key.maxLength = 512;
    key.setAttribute('aria-label', 'Gemini API 키');
    key.placeholder = 'Google AI Studio에서 발급한 API 키';
    const useKey = document.createElement('button');
    useKey.type = 'button';
    useKey.className = 'secondary';
    useKey.textContent = '키 적용 및 확인';
    const keyStatus = document.createElement('p');
    keyStatus.setAttribute('role', 'status');
    useKey.addEventListener('click', async () => {
      if (!key.value.trim()) {
        keyStatus.textContent = 'API 키를 입력하세요.';
        key.focus();
        return;
      }
      useKey.disabled = true;
      button.disabled = true;
      try {
        const response = await fetch('/api/cli/Gemini/api-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: key.value.trim() }),
        });
        if (!response.ok) throw new Error('API 키를 적용할 수 없습니다.');
        key.value = '';
        keyStatus.textContent = '';
        button.disabled = false;
        button.click();
      } catch (error) {
        keyStatus.textContent = error.message;
        button.disabled = false;
      } finally {
        useKey.disabled = false;
      }
    });
    const memoryNote = document.createElement('p');
    memoryNote.textContent = '키는 서버가 실행되는 동안만 유지됩니다.';
    keyLinks.append(key, useKey, memoryNote, keyStatus);
  }
  if (hasLogin) {
    login.addEventListener('click', async () => {
      login.disabled = true;
      loginStatus.textContent = id + ' 로그인 창을 여는 중입니다…';
      try {
        const response = await fetch('/api/cli/' + id + '/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) throw new Error((await response.text()) || '로그인 창을 열 수 없습니다.');
        loginStatus.textContent = '열린 PowerShell 창에서 Google 로그인 안내를 따르세요. 인증이 끝나면 여기서 다시 확인을 누르세요.';
      } catch (error) {
        loginStatus.textContent = error.message;
      } finally {
        login.disabled = false;
      }
    });
  }
  button.addEventListener('click', async () => {
    button.disabled = true;
    login.hidden = true;
    keyLinks.hidden = true;
    loginStatus.textContent = '';
    result.dataset.state = '';
    result.textContent = '버전과 모델 응답을 확인하는 중입니다…';
    badge.dataset.state = 'checking';
    badge.textContent = id + ' 검사 중';
    try {
      const response = await fetch('/api/cli/' + id + '/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('확인 요청 실패 (HTTP ' + response.status + ')');
      const { state, version, message } = await response.json();
      result.dataset.state = state;
      result.textContent = [cliStates[state], version].filter(Boolean).join(' · ') + '\n' + message;
      badge.dataset.state = state;
      badge.textContent = id + ' ' + (cliStatusLabels[state] || '상태 미확인');
      login.hidden = !hasLogin || state !== 'auth_required';
      keyLinks.hidden = id !== 'Gemini' || !['api_key_required', 'api_key_blocked', 'auth_required', 'request_failed'].includes(state);
      button.textContent = '다시 확인';
    } catch (error) {
      result.textContent = error.message;
      badge.dataset.state = 'failed';
      badge.textContent = id + ' 검사 실패';
    } finally {
      button.disabled = false;
    }
  });
  body.append(name, result);
  if (hasLogin) body.append(login, loginStatus);
  if (id === 'Gemini') body.append(keyLinks);
  row.append(body, button);
  get('cli-checks').append(row);
}

function setButtons() {
  start.disabled = sample.disabled = Boolean(controller) || reading;
  get('resume-submit').disabled = start.disabled;
  stop.hidden = !controller;
}

function drawMaterials() {
  const list = get('attachments');
  list.replaceChildren();
  for (const [path, isFolder] of [
    ...[...materials.keys()].map(path => [path, false]),
    ...[...folderReferences].map(path => [path, true]),
  ]) {
    const item = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = isFolder ? '폴더 · ' + path : path;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'secondary';
    remove.textContent = '제거';
    remove.setAttribute('aria-label', path + ' 제거');
    remove.addEventListener('click', () => {
      if (isFolder) folderReferences.delete(path);
      else materials.delete(path);
      drawMaterials();
    });
    item.append(name, remove);
    list.append(item);
  }
}

async function addMaterials(input) {
  const files = input.files;
  if (!files.length) return;
  if (reading) {
    input.value = '';
    return;
  }
  reading = true;
  setButtons();
  get('attachment-status').textContent = '참고 자료를 읽는 중입니다…';
  let omitted = 0;
  let total = [...materials.values()].reduce((sum, file) => sum + file.size, 0);
  try {
    for (let index = 0; index < files.length; index++) {
      if (index === 250) {
        omitted += files.length - index;
        break;
      }
      const file = files[index];
      const path = file.webkitRelativePath || file.name;
      const previous = materials.get(path);
      if ((!previous && materials.size === 25) || file.size > 24 * 1024 || path.length > 500) {
        omitted++;
        continue;
      }
      try {
        const content = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
        const size = encoder.encode(content).byteLength;
        const nextTotal = total + size - (previous?.size ?? 0);
        if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(content) || nextTotal > 80 * 1024) {
          omitted++;
          continue;
        }
        materials.set(path, { content, size });
        total = nextTotal;
      } catch {
        omitted++;
      }
    }
    drawMaterials();
    get('attachment-status').textContent = omitted
      ? omitted + '개 파일을 제외했습니다. UTF-8 형식, 파일 수, 용량 한도를 확인하세요.'
      : '';
  } finally {
    reading = false;
    input.value = '';
    setButtons();
  }
}

get('files').addEventListener('change', event => addMaterials(event.target));

const folderPath = get('local-folder-path');
const folderPreview = get('local-folder-preview');
const folderStatus = get('local-folder-status');
const readFolder = get('preview-local-folder');
let pendingFolder = '';

folderPath.addEventListener('input', () => {
  pendingFolder = '';
  folderPreview.hidden = true;
});

readFolder.addEventListener('click', async () => {
  if (!folderPath.value.trim()) {
    folderPath.focus();
    return;
  }
  readFolder.disabled = folderPath.disabled = true;
  folderPreview.hidden = true;
  folderStatus.textContent = '폴더를 확인하는 중입니다…';
  try {
    const response = await fetch('/api/references/local-folder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: folderPath.value.trim().replace(/^"(.*)"$/, '$1') }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message);
    if (!result.files.length) throw new Error('이 폴더에서 첨부 가능한 UTF-8 파일을 찾지 못했습니다.');
    pendingFolder = result.path;
    const items = result.files.map(path => {
      const item = document.createElement('li');
      item.textContent = path;
      return item;
    });
    get('local-folder-files').replaceChildren(...items);
    folderPreview.hidden = false;
    folderStatus.textContent = items.length + '개 파일을 미리 봤습니다. '
      + (result.limited ? '한도에 도달했습니다. ' : '')
      + '토론에서 실제로 읽는 파일은 시작 시점의 내용과 남은 용량에 따라 달라집니다.';
  } catch (error) {
    folderStatus.textContent = error.message;
  } finally {
    readFolder.disabled = folderPath.disabled = false;
  }
});

get('attach-local-folder').addEventListener('click', () => {
  if (!pendingFolder) return;
  folderReferences.add(pendingFolder);
  drawMaterials();
  folderPreview.hidden = true;
  folderStatus.textContent = '폴더 경로를 등록했습니다.';
});

const pageUrl = get('local-page-url');
const pagePreview = get('local-page-preview');
const pageContent = get('local-page-content');
const pageStatus = get('local-page-status');
const readPage = get('preview-local-page');
let previewPath = '';

pageUrl.addEventListener('input', () => {
  pagePreview.hidden = true;
  previewPath = '';
});

readPage.addEventListener('click', async () => {
  const url = pageUrl.value.trim() || topic.value.match(/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?=[:/\s)`,]|$)[^\s)`<>]*/i)?.[0];
  if (!url) {
    pageStatus.textContent = '로컬 웹페이지 주소를 입력하세요.';
    pageUrl.focus();
    return;
  }
  pageUrl.value = url;
  readPage.disabled = pageUrl.disabled = true;
  pagePreview.hidden = true;
  pageStatus.textContent = '이 PC에서 페이지를 읽는 중입니다…';
  try {
    const response = await fetch('/api/references/local-page', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    const snapshot = await response.json();
    if (!response.ok) throw new Error(snapshot.message);
    previewPath = snapshot.path;
    pageContent.value = snapshot.content;
    pagePreview.hidden = false;
    pageStatus.textContent = snapshot.truncated
      ? '화면이 길어 첫 24 KB만 가져왔습니다. 내용을 확인한 뒤 첨부하세요.'
      : '가져온 내용을 확인하거나 편집한 뒤 첨부하세요.';
  } catch (error) {
    pageStatus.textContent = error.message;
  } finally {
    readPage.disabled = pageUrl.disabled = false;
  }
});

get('attach-local-page').addEventListener('click', () => {
  const content = pageContent.value.trim();
  const size = encoder.encode(content).byteLength;
  const previous = materials.get(previewPath);
  const total = [...materials.values()].reduce((sum, file) => sum + file.size, 0) - (previous?.size ?? 0) + size;
  if (!previewPath || !content || size > 24 * 1024 || total > 80 * 1024 || (!previous && materials.size >= 25)) {
    pageStatus.textContent = '본문이 비어 있거나 참고 자료의 파일 수·용량 한도를 넘었습니다.';
    return;
  }
  materials.set(previewPath, { content, size });
  drawMaterials();
  pagePreview.hidden = true;
  pageStatus.textContent = '참고 자료에 첨부했습니다.';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  run(false);
});
sample.addEventListener('click', () => run(true));
stop.addEventListener('click', () => controller?.abort());
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(rawPrompt);
    copy.textContent = '복사됨';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(get('prompt-text'));
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = '선택됨';
  }
});

function showMarkdown(element, message) {
  element.classList.add('markdown-body');
  element.innerHTML = DOMPurify.sanitize(marked.parse(message), {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'del', 'blockquote', 'ul', 'ol', 'li', 'hr',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pre', 'code', 'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    ALLOWED_ATTR: ['href', 'title', 'start'],
    ALLOW_DATA_ATTR: false,
  });
  for (const link of element.querySelectorAll('a[href]')) {
    const url = URL.parse(link.getAttribute('href'));
    if (!url || !['http:', 'https:'].includes(url.protocol)) {
      link.removeAttribute('href');
      continue;
    }
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
}

function addCard(title, tone, message, detail, container = transcript) {
  const card = document.createElement('article');
  const heading = document.createElement('header');
  const name = document.createElement('span');
  name.className = tone;
  name.textContent = title;
  heading.append(name);
  if (detail) {
    const subheading = document.createElement('small');
    subheading.textContent = detail;
    heading.append(subheading);
  }
  const body = document.createElement('div');
  showMarkdown(body, message);
  card.append(heading, body);
  container.append(card);
  return card;
}

const historyKey = 'talking-star-debates-v1';
const archivedTypes = new Set(['turn', 'research', 'conclusion', 'prompt', 'follow-up']);
const savedDebates = get('saved-debates');
const savedTranscript = get('saved-transcript');
const historyStatus = get('history-status');
const exportHistory = get('export-history');
const historyRecords = new Map();

function validRecord(record) {
  return typeof record?.id === 'string' && record.id.length <= 80 &&
    typeof record.topic === 'string' && Boolean(record.topic.trim()) && record.topic.length <= 4000 &&
    Number.isFinite(Date.parse(record.updatedAt)) && typeof record.sample === 'boolean' &&
    Array.isArray(record.events) &&
    record.events.every(event => archivedTypes.has(event?.type) && typeof event.message === 'string' &&
      (event.type !== 'turn' || (typeof event.speaker === 'string' && Number.isInteger(event.round))));
}

function historyLabel(event) {
  switch (event.type) {
    case 'turn': return event.speaker;
    case 'follow-up': return '내 추가 의견';
    case 'research': return '웹 검색 에이전트';
    case 'prompt': return '실행용 프롬프트';
    default: return '최종 결론';
  }
}

function displayPastEvents(record, container) {
  for (const event of record.events) {
    addCard(historyLabel(event), event.type === 'follow-up' ? 'user-direction' : 'codex',
      event.message, event.type === 'turn' ? event.round + ' 라운드' : null, container);
  }
}

function drawHistory(selectedId = savedDebates.value) {
  savedDebates.replaceChildren(new Option(historyRecords.size ? '토론을 선택하세요' : '저장된 토론 없음', ''));
  const ordered = [...historyRecords.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  for (const record of ordered) {
    const date = new Date(record.updatedAt).toLocaleString('ko-KR');
    savedDebates.append(new Option(date + ' · ' + (record.sample ? '[예시] ' : '') + record.topic, record.id));
  }
  savedDebates.value = historyRecords.has(selectedId) ? selectedId : '';
  showSelectedHistory();
}

function showSelectedHistory() {
  const record = historyRecords.get(savedDebates.value);
  savedTranscript.replaceChildren();
  exportHistory.disabled = !record;
  get('resume-debate').hidden = !record;
  if (record) displayPastEvents(record, savedTranscript);
}

function saveHistory(record) {
  try {
    const saved = JSON.parse(localStorage.getItem(historyKey) || '[]');
    if (Array.isArray(saved)) for (const item of saved.filter(validRecord)) {
      if (!historyRecords.has(item.id) || historyRecords.get(item.id).updatedAt < item.updatedAt) {
        historyRecords.set(item.id, item);
      }
    }
    historyRecords.set(record.id, record);
    localStorage.setItem(historyKey, JSON.stringify([...historyRecords.values()]));
    historyStatus.textContent = '';
  } catch {
    historyRecords.set(record.id, record);
    historyStatus.textContent = '브라우저에 저장할 공간이 부족합니다. 현재 페이지에서 JSON으로 내보낼 수 있습니다.';
  }
  drawHistory(record.id);
}

try {
  const saved = JSON.parse(localStorage.getItem(historyKey) || '[]');
  if (Array.isArray(saved)) for (const record of saved.filter(validRecord)) historyRecords.set(record.id, record);
} catch {
  historyStatus.textContent = '브라우저에 저장된 기록을 열 수 없습니다.';
}
const latest = [...historyRecords.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
drawHistory(latest?.id);
savedDebates.addEventListener('change', () => {
  get('follow-up').value = '';
  showSelectedHistory();
});
exportHistory.addEventListener('click', () => {
  const record = historyRecords.get(savedDebates.value);
  if (!record) return;
  const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, record }, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'talking-star-' + record.id + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
get('import-history').addEventListener('change', async event => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  try {
    if (file.size > 2_000_000) throw new Error();
    const { version, record } = JSON.parse(await file.text());
    if (version !== 1 || !validRecord(record)) throw new Error();
    saveHistory({ ...record, id: crypto.randomUUID() });
  } catch {
    historyStatus.textContent = 'Talking Star에서 내보낸 2 MB 이하의 JSON 기록을 선택하세요.';
  } finally {
    input.value = '';
  }
});
get('resume-debate').addEventListener('submit', event => {
  event.preventDefault();
  const record = historyRecords.get(savedDebates.value);
  const opinion = get('follow-up').value.trim();
  if (record && opinion) {
    get('transcript-heading').scrollIntoView({ block: 'center' });
    run(false, record, opinion);
  }
});

function continuationContext(record, opinion) {
  const history = [];
  let length = 0;
  for (const event of record.events.slice().reverse()) {
    if (event.type === 'prompt' || event.type === 'research') continue;
    const entry = { speaker: historyLabel(event).slice(0, 200), message: event.message.slice(0, 14_000) };
    length += JSON.stringify(entry).length + 1;
    if (history.length >= 28 || length > 95_000) break;
    history.push(entry);
  }
  return { opinion, history: history.reverse() };
}

function render(event) {
  if (event.type === 'references') {
    const note = document.createElement('p');
    note.className = 'attachment-summary';
    note.textContent = '폴더에서 읽은 파일 · ' + event.paths.join(', ');
    transcript.append(note);
  }
  if (event.type === 'thinking') {
    const stages = {
      research: '웹 검색 에이전트가 자료를 조사하는 중입니다…',
      prompt: '실행용 프롬프트를 작성하는 중입니다…',
    };
    status.textContent = stages[event.stage] || (event.conclusion
      ? 'Codex가 최종 결론을 정리하는 중입니다…'
      : event.round + ' 라운드 · ' + event.speaker + ' 응답 대기 중…');
  }
  if (event.type === 'turn') {
    addCard(event.speaker, (event.agentId || event.speaker).toLowerCase(),
      event.message, event.round + ' 라운드');
  }
  if (event.type === 'research') {
    const card = addCard('웹 검색 에이전트', 'research', event.message);
    const sources = document.createElement('ul');
    sources.className = 'sources';
    for (const source of event.sources) {
      const url = URL.parse(source.url);
      if (!url || !['http:', 'https:'].includes(url.protocol)) continue;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = source.title;
      item.append(link);
      sources.append(item);
    }
    if (sources.childNodes.length) card.append(sources);
  }
  if (event.type === 'conclusion') {
    showMarkdown(get('summary'), event.message);
    conclusion.hidden = false;
  }
  if (event.type === 'prompt') {
    rawPrompt = event.message;
    showMarkdown(get('prompt-text'), event.message);
    promptResult.hidden = false;
  }
  if (event.type === 'warning') {
    warnings++;
    const isResearch = event.stage === 'research';
    const title = isResearch ? '웹 검색을 완료하지 못했습니다' : '프롬프트를 작성하지 못했습니다';
    addCard(title, 'research', event.message, null, isResearch ? transcript : get('stage-notices'));
  }
  if (event.type === 'error') throw new Error(event.message);
}

async function run(isSample, prior = null, opinion = '') {
  if (controller || reading || (!isSample && !prior && !topic.value.trim())) return;
  const participants = isSample ? ['Gemini', 'Codex'] : selected();
  const additional = isSample ? [] : selectedGuests(participants);
  const names = isSample ? {} : Object.fromEntries([...primaryNames]
    .filter(([id]) => participants.includes(id) && roles.get(id).value.trim()));
  if (participants.length + additional.length < 2) {
    status.textContent = '토론 참가자를 두 명 이상 선택하세요.';
    return;
  }
  const references = isSample ? [] : [...materials].map(([path, { content }]) => ({ path, content }));
  const personas = isSample ? {} : Object.fromEntries([...roles]
    .filter(([id, field]) => !guests.has(id) && !field.parentElement.hidden)
    .map(([id]) => [id, roleInstructions(id)])
    .filter(([, instructions]) => instructions));
  const oversized = Object.keys(personas).find(id => personas[id].length > 1000);
  const oversizedGuest = additional.find(guest => guest.instructions.length > 1000);
  if (oversized || oversizedGuest) {
    status.textContent = (oversizedGuest?.label || roleLabels[oversized]) + '의 역할과 스킬 지시문이 1,000자를 넘습니다. 역할을 줄이거나 스킬을 제거하세요.';
    return;
  }
  controller = new AbortController();
  setButtons();
  warnings = 0;
  conclusion.hidden = promptResult.hidden = true;
  rawPrompt = '';
  copy.textContent = '복사';
  get('empty').hidden = true;
  get('stage-notices').replaceChildren();
  transcript.replaceChildren();
  setBadges(participants, additional, names);
  const title = document.createElement('h3');
  const subject = isSample ? '우리 팀은 어떤 업무에 AI를 먼저 도입해야 할까?' : prior?.topic || topic.value.trim();
  const continuation = prior ? continuationContext(prior, opinion) : null;
  const historyRecord = {
    id: prior?.id || crypto.randomUUID(), topic: subject, sample: isSample,
    updatedAt: new Date().toISOString(),
    events: prior ? [...prior.events, { type: 'follow-up', message: opinion }] : [],
  };
  const handle = event => {
    if (archivedTypes.has(event.type)) {
      historyRecord.events.push(event);
      historyRecord.updatedAt = new Date().toISOString();
      saveHistory(historyRecord);
    }
    render(event);
  };
  title.textContent = (isSample ? '예시 토론 · ' : '') + subject;
  title.style.marginTop = '1rem';
  title.style.overflowWrap = 'anywhere';
  transcript.append(title);
  if (prior) {
    const past = document.createElement('details');
    const heading = document.createElement('summary');
    heading.textContent = '이전 발언과 결론 보기';
    past.append(heading);
    displayPastEvents(prior, past);
    transcript.append(past);
    addCard('내 추가 의견', 'user-direction', opinion);
  }
  if (references.length) {
    const attached = document.createElement('p');
    attached.className = 'attachment-summary';
    attached.textContent = '참고 자료 · ' + references.map(file => file.path).join(', ');
    transcript.append(attached);
  }
  status.textContent = '토론을 준비하는 중입니다…';
  try {
    const response = await fetch('/api/debate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: subject, rounds: isSample ? 2 : Number(rounds.value), sample: isSample,
        webSearch: get('web-search').checked, createPrompt: get('create-prompt').checked,
        participants, local: { baseUrl: get('base-url').value, model: get('model').value },
        references, personas, guests: additional, names,
        folderReferences: isSample ? [] : [...folderReferences], continuation,
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error((await response.text()) || '토론을 시작하지 못했습니다.');
    saveHistory(historyRecord);
    if (prior) get('follow-up').value = '';
    let pending = '';
    for await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {
      pending += chunk;
      const lines = pending.split('\n');
      pending = lines.pop();
      for (const line of lines) if (line) handle(JSON.parse(line));
    }
    if (pending.trim()) handle(JSON.parse(pending));
    if (conclusion.hidden) throw new Error('최종 결론을 받기 전에 연결이 종료되었습니다.');
    status.textContent = isSample ? '예시 토론 완료 · 준비된 예시 발언입니다.'
      : warnings ? '토론 완료 · 보조 에이전트 알림을 확인하세요.' : '토론 완료';
  } catch (error) {
    status.textContent = controller.signal.aborted ? '토론을 중지했습니다.' : error.message;
  } finally {
    controller = null;
    setButtons();
  }
}

