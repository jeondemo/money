const API_URL = 'https://script.google.com/macros/s/AKfycby8XiYDVZHUFDBlsyGLmbl4x-j9ud8iE0YnRlYDssf3HC2xpulDXezieV-jyDP8PuCc/exec';

const DEFAULT_CFG = {
  year: 2026, accepting: true, avg: 14,
  jobs: { 담임: 21, 부장: 24, 비담임: 20 }, lead: 2.5, hard: 2.5, sub: 1,
  plus: { 파견교사: 0.5, '상조회 회장·총무': 0.5, 교과주임: 0.5, '목적사업 운영': 0.5, '공모사업 유치': 0.5 },
  club: 0.5, auto: 0.2, autoMax: 1,
  hourBase: 21, hourMax: 5, baseLead: 12, baseCareer: 10, multi: [0, 0.8, 1.2], chang: 0.25, open: [1, 0.5, 0.3],
  life: { 담임: 29.5, 부장: 27.5, 비담임: 27.5 }, att: [0.5, 0.4, 0.3],
  pro: 6, res: [0, 0.5, 1, 1], plc: [0, 0.2, 0.6, 1], tr: [0, 0.25, 0.5, 0.75, 1], aw: [0, 0.2, 0.5, 1],
  ratio: [30, 50, 20], health: '격년', diff: 50,
  tasks: [["교무", "교무기획, 고사업무, 생활기록부, 성적관리위원회"], ["교무", "수업계"], ["교무", "성적처리, 나이스업무"], ["교육과정", "교육과정 기획, 고교학점제 준비학교, 교과특성화학교, 교육과정 박람회, 자율교육과정"], ["교육과정", "과천시 고교학점제, 공동교육과정 수업, 소인수 강좌 수업"], ["연구", "과천혁신사업, 교과보충수업"], ["연구", "교과별 수업 공개(동료장학), 학부모대상 수업 공개, 교과협의록 결재, 기초학력, 학교평가"], ["연구", "지필평가 원안지 수합 및 정리, 수행평가 일람표 수합 및 나이스마감 관리, 평가계획점검, 평가 및 진도계획서 보고, 출제원안지 점검"], ["연구", "방과후 학교, 학부모컨설팅관련"], ["환경과학", "교생실습 지도, 급식지도교사 배치, 야간자기주도학습 지도교사 배치, 전문적 학습공동체"], ["진로창체", "진로창체활동(학습진로검사, 전문직업인특강, 대학탐방), 봉사활동"], ["진로창체", "학생창체 동아리 활동구성 및 편성운영"], ["생활인권", "학교폭력 사안조사 및 예방교육, 학교폭력전담기구관리, 생활교육위원회 관리, 규정개정위원회 관리"], ["생활인권", "학생자치회 운영관리"], ["생활인권", "교복, 안전교육관리"], ["학년부", "1학년 NEIS출결, 모의고사 성적분석, 쓰레기봉투 배부, 장학생 업무, 통계자료 수합, 진학설명회"], ["학년부", "2학년 NEIS출결, 모의고사 성적분석, 쓰레기봉투 배부, 장학생 업무, 통계자료 수합, 진학설명회"], ["학년부", "위탁생업무, 각종신고서 관리"], ["정보부", "방송, 정보통신윤리교육(인터넷과의존검사), 학교홈페이지"], ["3학년", "기획(학교장 추천전형, 가정통신문, 학년부 물품), 수상, 장학, 수능이후프로그램, 위탁생 업무처리"], ["3학년", "대학수학능력시험 관리, 대입자료안내(대교협자료 입력, 진학자료수합 및 정리)"], ["3학년", "학력평가(모의고사 시간표 조율), 성적분석"], ["3학년", "생활기록부 관리(수시, 정시 생기부 오류 확인 및 자료 생성)"], ["3학년", "대입설명회(대학별 설명회 신청 및 진행), 졸업앨범(위원회 조직 및 촬영진행)"], ["3학년", "출결사항, 자기주도학습, 부서환경, 교무실 비품 조달"]],
  depts: ['교무부', '교육과정', '연구부', '생활인권', '진로창체', '학년부', '정보부', '3년부'],
  hardPick: [{"id": "고사계", "t": "교무기획, 고사업무, 생활기록부, 성적관리위원회", "s": "고사계", "c": 22}, {"id": "지필원안지·수행평가·평가계획", "t": "지필평가 원안지 수합 및 정리, 수행평가 일람표 수합 및 나이스마감 관리, 평가계획점검, 평가 및 진도계획서 보고, 출제원안지 점검", "s": "지필원안지·수행평가·평가계획", "c": 19}, {"id": "교육과정기획·고교학점제", "t": "교육과정 기획, 고교학점제 준비학교, 교과특성화학교, 교육과정 박람회, 자율교육과정", "s": "교육과정기획·고교학점제", "c": 18}, {"id": "수업계", "t": "수업계", "s": "수업계", "c": 16}],
  leadPick: [{ id: '교무', v: '교무부', c: 27 }, { id: '생활', v: '생활인권', c: 16 }],
  help: ["담임교사: 담당업무면에서 생활지도 가점(2.5점)만큼 감점하여 부여합니다.\n부장교사: 설문 후 곤란업무 2개를 선정합니다.\n비담임교사: 전년도와 동일하게 담임, 부장과 4점 차이를 둡니다. (담당업무와 생활지도 기본점수를 고려함)\n곤란업무: 매년 설문 결과로 4개 업무를 선정합니다.\n곤란업무 추가 별칙: 사정상 계원이 업무를 하지 않고 담당 부장이 맡아 했고, 곤란업무 설문에서 해당 업무가 4순위에 들었을 때 담당 부장에게 +1점을 부여합니다. (중복 제외, 2017년 업무부터 적용)\n상조회 임원: 회장, 총무에게 부여합니다.\n교과주임: 7개 교과군 주임교사이며, 부장 겸임을 인정합니다.\n목적사업 운영: 과천미래교육협력지구 운영 및 고교학점제 운영 담당자입니다.\n공모사업 유치: 공모사업 유치부장 및 담당교사이며, 사업 지정 공문을 제출합니다.\n동아리·계발활동: 1년 1점, 한 학기만 했을 경우 0.5점입니다.\n자율동아리·소인수강좌: 자율동아리 1개당 0.2점, 소인수 강좌 담당 0.2점이며 최대 1점입니다.", "수업시수: 전체 교사의 1, 2학기 평균으로 계산합니다. 평균보다 1시간 많으면 +1점(최대 +5점), 1시간 적으면 -1점(하한 제한 없음)입니다.\n시수 기준: 진로교사는 10시간, 교무부장은 12시간입니다. 사서교사는 평균 시수를 부여합니다.\n예시: 1, 2학기 평균 15시간 수업 시 21점 + 1점 = 22점\n다교과 지도: 진독, 진논, 논술, 창공, 환경 과목은 제외합니다. 학기별로 나누어 부여하고, 2015와 2022 교육과정을 구분하여 집계합니다.\n다교과 판단 기준(2020년 회의 결과): 1. 교육과정상에 과목명이 있을 경우 2. 출제를 따로 하고 있는지의 여부\n진로창체: 1, 2학기 평균으로 계산하며 1시간당 0.25점입니다. (최대 4시간)\n수업공개: 관내 수업연구는 발송 공문, 교내 수업연구와 컨설팅은 내부결재 공문을 제출합니다.\n수업 컨설팅 요청: 1회까지만 인정합니다.", "생활지도 곤란도: 담임과 부장 점수를 동일하게 하기 위해 담당업무면에서 담임 점수를 감점하여 부여합니다.\n출석률: NEIS 출결통계를 활용하여 작성합니다.", "연구참여: 교육박람회, 교육세미나, 외부 진로설명회, 외부 대입설명회, 연구회 활동입니다. 연간 진행하는 연구회 활동은 1점을 부여합니다.\n전문적 학습공동체: 교내에서 하는 교과별 전문적 학습공동체 외에, 외부 및 실제 운영하는 전문적 학습공동체 참여자에게 부여합니다.\n직무연수: 부전공연수, 일정연수도 인정합니다(2015년 회의 결과). 해당 연도 1월부터 12월까지 받은 연수만 인정합니다.\n포상: 연공서열순으로 받는 상장 외에 교육활동으로 받은 상은 모두 포함합니다."],
  note: '문의사항은 교감 선생님에게 말씀해 주십시오. 교장, 교감, 영양, 전문상담 교사는 제외이며, 교육청 지침상 2개월 미만 근무한 퇴직자는 대상 인원에 포함하지만 지급하지 않습니다. 이의가 있을 때에는 이의 신청서를 작성하여 소속기관의 장에게 이의제기할 수 있습니다.'
};
const leadName = v => v.replace(/부$/, '') + '부장';
const leadId = v => ({ 교무부: '교무', 생활인권: '생활' }[v] || v);
const SUBJ = ['국어', '도덕', '사회', '수학', '과학', '기술가정', '체육', '음악', '미술', '외국어', '기타', '특수교사', '보건교사', '영양교사', '사서교사', '전문상담교사'];
const SUBJ_HELP = { 외국어: '외국어 (영어·제2외국어·한문)', 기타: '기타 (진로 등)' };
const OPEN = ['관내 공개', '교내 수업연구', '수업 컨설팅 요청'];
const AREA = ['담당업무면', '학습지도면', '생활지도면', '전문성 개발면'];
const R4 = x => Math.round((x + Number.EPSILON) * 1e4) / 1e4;
const fmt = x => { const s = R4(x).toFixed(3); return s.endsWith('0') ? s.slice(0, -1) : s; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mergeCfg = c => ({ ...DEFAULT_CFG, ...(c || {}) });
function quota(n, ratio) {
  const x = ratio.map(r => n * r), q = x.map(v => Math.floor(v / 100)), left = n - q.reduce((a, b) => a + b, 0);
  x.map((v, i) => [v % 100, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, left).forEach(v => q[v[1]]++);
  return q;
}
const fixedHealth = (p, cfg) => p.kind === '보건' && cfg.health !== '점수';
const aimOf = p => (p.info && p.info.aim) || '';
const subjOf = p => (p.info && p.info.subj) || (p.kind === '보건' ? '보건교사' : '');
const healthGrade = year => year % 2 === 0 ? 'A' : 'B';

const isNew = v => /^(N$|[012YH]:)/.test(v || '');
function norm(e) {
  const o = { ...e };
  ['hard', 'lead'].forEach(k => {
    const a = o[k + '1'], b = o[k + '2'];
    if (!isNew(a) && (a !== undefined || b !== undefined)) o[k + '1'] = !a && !b ? 'N' : (k === 'lead' || (a && b) ? 'Y:' : a ? '1:' : '2:') + (a || b);
    delete o[k + '2'];
  });
  if (Array.isArray(o.plus)) o.plus = o.plus.map(x => x === '파견교사|h' ? '파견교사' : x);
  return o;
}
function oneSem(e, t) {
  const o = { ...e }; delete o.one;
  if (t !== '1' && t !== '2') return o;
  const u = t === '1' ? '2' : '1';
  o.one = t;
  ['h', 'c'].forEach(k => { if (o[k + t] === undefined) delete o[k + u]; else o[k + u] = o[k + t]; });
  if (String(o.job || '').includes('>')) { const j = o.job.split('>'); o.job = j[t - 1] || j[0]; }
  if (hardId(o.hard1)) o.hard1 = span(o.hard1) === u ? 'N' : 'Y:' + hardId(o.hard1);
  if (span(o.lead1) === 'H') o.lead1 = 'Y:' + hardId(o.lead1);
  if (isHalf('club', o.club)) o.club = '1년';
  if (isHalf('auto', o.auto)) o.auto = parseInt(o.auto);
  if (Array.isArray(o.plus)) o.plus = o.plus.map(plusName);
  return o;
}
const span = v => (v || 'N').slice(0, 1), hardId = v => (v || '').slice(2);
const jobs = e => String(e.job || '').split('>').filter(Boolean), hasJob = (e, x) => jobs(e).includes(x), jobLast = e => jobs(e).slice(-1)[0], mixed = e => jobs(e).length > 1;
const jobText = e => jobs(e).join('→');
const isLeadHalf = e => mixed(e) || span(e.lead1) === 'H';
const avgText = a => {
  const f = v => String(Math.round(v * 100) / 100), S = [1, 2].filter(s => a['n' + s]).map(s => `<span>${s}학기 <b>${a['n' + s]}명 ${f(a['s' + s])}시간</b></span>`);
  return `<div class="avgl">${S.join('<i>+</i>')}<i>→</i><span>평균 <b>${a.raw.toFixed(2)}시간</b></span><span class="r">반올림 ${a.avg}시간</span></div>`;
};
const baseHours = (e, cfg) => hasJob(e, '부장') && (hardId(e.lead1) === '교무' || e.base === '교무') ? (isLeadHalf(e) ? (cfg.baseLead + cfg.avg) / 2 : cfg.baseLead) : e.base === '진로' ? cfg.baseCareer : cfg.avg;
const plusName = x => x.replace(/\|h$/, ''), plusHas = (v, x) => (v || []).some(y => plusName(y) === x);
const isHalf = (k, v) => k === 'job' ? String(v || '').includes('>') : k === 'lead1' ? span(v) === 'H' : k === 'club' ? ['1학기', '2학기', '한학기'].includes(v) : k === 'auto' ? /h$/.test(v) : false;
const optVal = (k, v) => k === 'job' ? String(v || '').split('>')[0] : k === 'lead1' ? (v || '').replace(/^H:/, 'Y:') : !isHalf(k, v) ? v : k === 'club' ? '1년' : parseInt(v);
const setHalf = (k, v, on) => { const b = optVal(k, v); return !on ? b : k === 'job' ? b + '>' : k === 'lead1' ? b.replace(/^Y:/, 'H:') : k === 'club' ? '한학기' : b + '|h'; };
const canHalf = (e, k) => ({ job: !!e.job, lead1: !!hardId(e.lead1) && !mixed(e), club: !!e.club && e.club !== '없음', auto: parseInt(e.auto) > 0 })[k];
function rowsFor(e, cfg) {
  const j = jobs(e)[0], L = [], lib = e.base === '사서', boss = hasJob(e, '부장'), mix = mixed(e), lead = boss && hardId(e.lead1) === '교무';
  const one = (a, k, t, h, o, doc) => L.push({ a, k, t, h, type: 'one', o, doc });
  one(0, 'job', '보직', Object.entries(cfg.jobs).map(x => x.join(' ')).join(', '), Object.keys(cfg.jobs).map(x => [x, x]));
  if (boss) one(0, 'lead1', '부장 곤란업무', '곤란업무 부장 ' + cfg.lead + '점, 계원 업무를 대신 맡으면 ' + cfg.sub + '점' + (mix ? ' (한 학기분 반만 계산)' : ''), [['N', '해당 없음'], ...cfg.leadPick.map(x => ['Y:' + x.id, leadName(x.v)]), ['Y:대신', '계원의 곤란업무를 대신 맡음']]);
  if (jobs(e).some(x => x !== '부장')) L.push({ a: 0, k: 'hard1', t: '곤란업무', h: '1년 ' + cfg.hard + '점, 한 학기 ' + cfg.hard / 2 + '점' + (boss ? ' (한 학기분 반만 계산)' : ''), type: 'hard', o: [['', '해당 없음'], ...cfg.hardPick.map(x => [x.id, x.s])] });
  L.push({ a: 0, k: 'plus', t: '가산점', h: (new Set(Object.values(cfg.plus)).size === 1 ? '각 ' + Object.values(cfg.plus)[0] + '점' : Object.entries(cfg.plus).map(x => x.join(' ')).join(', ')) + ', 해당하는 것 모두', type: 'many', o: Object.keys(cfg.plus).map(x => [x, x]), doc: plusHas(e.plus, '공모사업 유치') && '사업 지정 공문' });
  one(0, 'club', '동아리·계발활동', '1년 ' + cfg.club * 2 + '점, 한 학기 ' + cfg.club + '점', [['없음', '없음'], ['1년', '담당함']]);
  one(0, 'auto', '자율동아리·소인수강좌', '1개당 ' + cfg.auto + '점, 최대 ' + cfg.autoMax + '점', [0, 1, 2, 3, 4, 5].map(x => [x, x === 5 ? '5개 이상' : x + '개']));
  one(1, 'base', '시수 기준', '', [['', lead ? '교무부장' : '일반교사'], ...(boss && !cfg.leadPick.some(x => x.id === '교무') ? [['교무', '교무부장']] : []), ['진로', '진로교사'], ['사서', '사서·보건교사']]);
  L[L.length - 1].note = ['일반교사 ' + cfg.avg + '시간, 교무부장 ' + cfg.baseLead + '시간(자동), 진로교사 ' + cfg.baseCareer + '시간 기준입니다. 사서·보건교사는 평균 시수를 받아 ' + cfg.hourBase + '점입니다.', '1·2학기 평균이 기준과 같으면 ' + cfg.hourBase + '점이고, 1시간마다 1점씩 더하거나 뺍니다. 최대 +' + cfg.hourMax + '점입니다.'];
  L.push({ a: 1, k: 'h1', t: '1학기 주당 시수', h: '', type: 'num' }, { a: 1, k: 'h2', t: '2학기 주당 시수', h: '', type: 'num' });
  one(1, 'm', '다교과 지도', '2과목 ' + cfg.multi[1] + ', 3과목 이상 ' + cfg.multi[2] + ' (진독·진논·논술·창공·환경 제외)', [[0, '1과목'], [1, '2과목'], [2, '3과목 이상']]);
  L[L.length - 1].imp = '교육과정상에 과목명이 있을 경우이며, <strong>2022 교육과정 과목들은 1·2학기 따로 구분하지 않고 합쳐서 한 과목으로 산출</strong>함.';
  L.push({ a: 1, k: 'subj', t: '지도 과목명', h: '2과목 이상이면 모두 적기', type: 'text' });
  [1, 2].forEach(s => one(1, 'c' + s, '진로창체 ' + s + '학기', '한 학기에 주당 1시간당 ' + R4(cfg.chang / 2) + '점', [0, 1, 2, 3, 4].map(x => [x, x + '시간'])));
  L.push({ a: 1, k: 'open', t: '수업공개', h: '관내 ' + cfg.open[0] + ', 교내 ' + cfg.open[1] + ', 컨설팅 ' + cfg.open[2] + ', 해당하는 것 모두', type: 'many', o: OPEN.map(x => [x, x]), doc: (e.open || []).length > 0 && '공문' });
  if (hasJob(e, '담임')) one(2, 'att', '학급 출석률', '97.5% 이상 ' + cfg.att[0] + ', 95% 이상 ' + cfg.att[1] + ', 95% 미만 ' + cfg.att[2] + ' (NEIS 출결통계)' + (mix ? ', 한 학기 담임은 반만 계산' : ''), [[0, '97.5% 이상'], [1, '95~97.4%'], [2, '95% 미만']]);
  const list = n => n.map((x, i) => [i, x]);
  one(3, 'res', '연구참여', '1회 ' + cfg.res[1] + ', 2회 이상 ' + cfg.res[2] + ', 연간 연구회 ' + cfg.res[3] + ' (세미나·박람회·설명회)', list(['없음', '1회', '2회 이상', '연간 연구회'], cfg.res), e.res > 0 && '공문·참여사진');
  one(3, 'plc', '외부 전문적 학습공동체', '10시간 ' + cfg.plc[1] + ', 15시간 ' + cfg.plc[2] + ', 20시간 ' + cfg.plc[3] + ' (교내 교과별 제외)', list(['10시간 미만', '10~14시간', '15~19시간', '20시간 이상'], cfg.plc), e.plc > 0 && '관련 공문');
  one(3, 'tr', '직무연수', '40시간 ' + cfg.tr[1] + ', 60시간 ' + cfg.tr[2] + ', 80시간 ' + cfg.tr[3] + ', 100시간 ' + cfg.tr[4] + ' (1~12월)', list(['40시간 미만', '40~59', '60~79', '80~99', '100시간 이상'], cfg.tr), e.tr > 0 && 'NEIS 연수시간 출력물');
  if (e.one) L.forEach(r => {
    if (r.k === 'hard1') r.h = cfg.hard + '점'; if (r.k === 'club') r.h = cfg.club * 2 + '점';
    if (/^c[12]$/.test(r.k)) r.h = '주당 1시간당 ' + cfg.chang + '점';
  });
  one(3, 'aw', '포상', '교육장·시장 ' + cfg.aw[1] + ', 교육감 ' + cfg.aw[2] + ', 장관 ' + cfg.aw[3] + ' (연공서열순 상 제외, 가장 높은 것 하나)', list(['없음', '교육장·시장', '교육감', '교육부장관'], cfg.aw), e.aw > 0 && '상장 사본');
  return e.one ? L.filter(r => !/^[hmc][12]$/.test(r.k) || r.k[1] === e.one) : L;
}
function blank() { return { subj: '', memo: '' }; }
function missing(e, cfg) {
  return rowsFor(e, cfg).filter(r => {
    const v = e[r.k];
    if (r.type === 'many') return !Array.isArray(v);
    if (r.type === 'hard') return v !== 'N' && (!'Y12'.includes(span(v)) || !r.o.some(o => o[0] && o[0] === hardId(v)));
    if (r.k === 'subj') return mNow(e) > 0 && !String(v || '').trim();
    if (r.type === 'num') return v === undefined || v === '' || !(Number(v) >= 0 && Number(v) <= 40);
    if (r.k === 'job' && isHalf('job', v) && !mixed(e)) return true;
    return !r.o.some(o => o[0] === optVal(r.k, v));
  });
}
const TR_BAND = ['40시간 미만', '40~59시간', '60~79시간', '80~99시간', '100시간 이상'];
function trHours(info) { return info && info.pre && info.pre.trk ? (info.tra ? info.tra.h : Number(info.pre.trh) || 0) : null; }
function trBand(h) { return h >= 100 ? 4 : h >= 80 ? 3 : h >= 60 ? 2 : h >= 40 ? 1 : 0; }
function attRate(info) { return info && info.pre && info.pre.att && typeof info.pre.att.r === 'number' ? info.pre.att.r : null; }
function attBand(r) { return r >= 97.5 ? 0 : r >= 95 ? 1 : 2; }
const LEAD_DEF = ['교무부장', '교육과정부장', '연구부장', '진로창체부장', '생활인권부장', '학년부장', '교육정보부장', '3학년진학부장'];
function jobPlan(people, files, cfg) {
  const lead = {}, t1 = {}, t2 = {}, out = {};
  ((files.lead && files.lead.list) || []).forEach(x => { if (x.id) lead[x.id] = x.d; });
  ((files.att && files.att.list) || []).forEach(x => { const a = x.ids[0] || '', b = x.ids[1] || a, n = x.g + '학년 ' + x.c + '반'; if (a) t1[a] = n; if (b) t2[b] = n; });
  people.forEach(p => {
    if (p.kind === '테스트' || p.kind === '보건' || plusHas(p.entry && p.entry.plus, '파견교사')) return;
    const d = lead[p.id] || '', term = (p.info && p.info.term) || '', c1 = t1[p.id] || '', c2 = t2[p.id] || '';
    let v; if (d) v = '부장'; else { const j1 = c1 ? '담임' : '비담임', j2 = c2 ? '담임' : '비담임'; v = term === '1' ? j1 : term === '2' ? j2 : j1 === j2 ? j1 : j1 + '>' + j2; }
    const lp = d ? cfg.leadPick.find(x => d.includes(x.v) || x.v.includes(d.replace(/장$/, ''))) : null;
    out[p.id] = { v, d, c1, c2, l: lp ? 'Y:' + lp.id : '', dup: !!(d && (c1 || c2)) };
  });
  return out;
}
function jobText2(j) { return j.v === '부장' ? j.d : j.v.includes('>') ? j.v.split('>').map((x, i) => (i + 1) + '학기 ' + x).join(' · ') : j.v; }
function trFix(e, info) { const a = attRate(info), j = info && info.pre && info.pre.job; if (j) { e.job = j.v; if (j.l) e.lead1 = j.l; } if (a !== null) e.att = attBand(a); return trFix0(e, info); }
function trFix0(e, info) { const h = trHours(info); if (h !== null) e.tr = trBand(h); return e; }
function preDiff(r, e, pre) {
  if (r.k === 'tr') return '';
  if (pre && r.k === 'club' && pre.club !== undefined) return { t: '현황표 ' + (pre.club || '담당 없음'), bad: !!e.club && (e.club === '없음') !== !pre.club };
  if (pre && r.k === 'm') { const u = preNames(pre); if (!u) return ''; const m = preM(pre); const n = preN(pre), a = semNames(pre.s1).join(', '), b = semNames(pre.s2).join(', '); return { t: (a && b && a !== b ? '1학기 ' + a + ' / 2학기 ' + b + ' → 1년 ' + n + '과목' : '1년 : ' + (u.join(', ') || '없음') + ' (' + n + '과목)'), v: m, bad: e.m !== undefined && e.m !== '' && Number(e.m) !== m }; }
  if (!pre || !/^[hc][12]$/.test(r.k) || pre[r.k] === undefined) return '';
  return { t: '시간표 ' + showVal(r, pre[r.k]), bad: e[r.k] !== undefined && e[r.k] !== '' && Number(e[r.k]) !== pre[r.k] };
}
function preNames(pre) {
  if (!pre || (pre.s1 === undefined && pre.s2 === undefined)) return null;
  const u = []; [pre.s1, pre.s2].forEach(t => String(t || '').split(', ').forEach(n => { if (n && !u.includes(n)) u.push(n); }));
  return u;
}
function semNames(t) { return [...new Set(String(t || '').split(', ').filter(Boolean))]; }
function preN(pre) { return Math.max(semNames(pre.s1).length, semNames(pre.s2).length); }
function preM(pre) { return preNames(pre) ? Math.max(0, Math.min(2, preN(pre) - 1)) : undefined; }
function mFix(e, pre) {
  const u = preNames(pre); if (!u) return null;
  const n = preM(pre), was = Math.max(0, Math.min(2, u.length - 1));
  if (mOld(e)) return Number(e.m1 || 0) === Number(pre.m1 || 0) && Number(e.m2 || 0) === Number(pre.m2 || 0) ? n : null;
  return e.m !== undefined && e.m !== '' && Number(e.m) === was && was !== n ? n : null;
}
function mOld(e) { return (e.m === undefined || e.m === '') && (e.m1 !== undefined || e.m2 !== undefined); }
function mNow(e) { return e.m !== undefined && e.m !== '' ? Number(e.m) : mOld(e) ? Math.max(Number(e.m1) || 0, Number(e.m2) || 0) : 0; }
function changedList(e, pre, cfg) {
  if (!pre) return [];
  return rowsFor({ ...e, one: '' }, cfg).filter(r => /^([hc][12]|club|m)$/.test(r.k)).map(r => {
    const d = preDiff(r, e, pre); if (!d || !d.bad) return null;
    return { k: r.k, t: r.t, from: r.k === 'club' ? (pre.clubv ? showVal(r, pre.clubv) + (pre.club ? ' (' + pre.club + ')' : '') : '담당 없음') : showVal(r, r.k === 'm' ? d.v : pre[r.k]), to: showVal(r, e[r.k]) };
  }).filter(Boolean);
}
function showVal(r, v) {
  if (r.type === 'many') return !v ? '–' : v.length ? v.map(x => plusName(x) + (x === plusName(x) ? '' : ' (한 학기)')).join(', ') : '해당 없음';
  if (r.type === 'num') return v === undefined || v === '' ? '–' : v + '시간';
  if (r.type === 'text') return v || '–';
  if (r.type === 'hard' && !v) return '–';
  if (r.type === 'hard') { const o = r.o.find(x => x[0] === hardId(v)); return !o ? '–' : !o[0] ? o[1] : o[1] + ({ 1: ' (1학기만)', 2: ' (2학기만)' }[span(v)] || ''); }
  if (r.k === 'job' && isHalf('job', v)) { const p = v.split('>'); return '1학기 ' + p[0] + ', 2학기 ' + (p[1] || '–'); }
  const o = r.o.find(x => x[0] === optVal(r.k, v)); return o ? o[1] + (isHalf(r.k, v) ? ' (한 학기)' : '') : '–';
}
function score(e, cfg, adj) {
  e = norm(e);
  const J = jobs(e), avgJob = o => J.reduce((a, x) => a + o[x], 0) / J.length, n = v => Number(v) || 0, p = {};
  if (!J.length) return { area: [0, 0, 0, 0], p, total: 0 };
  p.job = avgJob(cfg.jobs);
  const l = hardId(e.lead1), h = hardId(e.hard1);
  if (hasJob(e, '부장')) p.lead1 = (l === '대신' ? cfg.sub : cfg.leadPick.some(x => x.id === l) ? cfg.lead : 0) * (isLeadHalf(e) ? 0.5 : 1);
  if (J.some(x => x !== '부장')) p.hard1 = cfg.hardPick.some(x => x.id === h) ? { Y: hasJob(e, '부장') ? 0.5 : 1, 1: 0.5, 2: 0.5 }[span(e.hard1)] * cfg.hard || 0 : 0;
  p.plus = (e.plus || []).reduce((a, x) => a + (cfg.plus[plusName(x)] || 0) * (x === plusName(x) ? 1 : 0.5), 0);
  p.club = e.club === '1년' ? cfg.club * 2 : isHalf('club', e.club) ? cfg.club : 0;
  p.auto = Math.min(cfg.autoMax, (parseInt(e.auto) || 0) * cfg.auto) * (isHalf('auto', e.auto) ? 0.5 : 1);
  const base = () => baseHours(e, cfg);
  const diff = e.base === '사서' ? 0 : (n(e.h1) + n(e.h2) - 2 * base()) / 2;
  const ready = e.base === '사서' || (e.h1 !== undefined && e.h1 !== '' && e.h2 !== undefined && e.h2 !== '');
  p.h2 = ready ? cfg.hourBase + Math.min(cfg.hourMax, diff) : 0;
  p.m = !mOld(e) ? cfg.multi[e.m] || 0 : e.one ? cfg.multi[e['m' + e.one]] || 0 : ((cfg.multi[e.m1] || 0) + (cfg.multi[e.m2] || 0)) / 2;
  p.c1 = n(e.c1) * cfg.chang / 2; p.c2 = n(e.c2) * cfg.chang / 2;
  if (e.one) ['c'].forEach(k => { const v = p[k + 1] + p[k + 2]; p[k + 1] = p[k + 2] = 0; p[k + e.one] = v; });
  p.open = (e.open || []).reduce((a, x) => a + (cfg.open[OPEN.indexOf(x)] || 0), 0);
  p.life = avgJob(cfg.life); p.att = hasJob(e, '담임') ? (cfg.att[e.att] || 0) / J.length : 0;
  p.pro = cfg.pro;
  ['res', 'plc', 'tr', 'aw'].forEach(k => p[k] = cfg[k][e[k]] || 0);
  const sum = ks => R4(ks.reduce((a, k) => a + (p[k] || 0), 0));
  const area = [R4(sum(['job', 'lead1', 'hard1', 'plus', 'club', 'auto']) + (adj ? adj.v : 0)), sum(['h2', 'm', 'c1', 'c2', 'open']), sum(['life', 'att']), sum(['pro', 'res', 'plc', 'tr', 'aw'])];
  return { area, p, total: R4(area.reduce((a, b) => a + b, 0)) };
}
function rank(people, cfg, kind, vote) {
  vote = vote || {};
  const pool = people.filter(x => (x.kind === '보건' ? '정규' : x.kind) === kind && aimOf(x) !== '제외');
  const low = pool.filter(x => aimOf(x) === '미지급'), health = pool.filter(x => !low.includes(x) && fixedHealth(x, cfg));
  const L = pool.filter(x => !low.includes(x) && !health.includes(x)).map(x => ({ ...x, s: score(x.entry, cfg, x.adj) }));
  const key = x => [x.s.total, x.s.area[1], x.s.area[0], x.s.area[3]];
  const cmp = (a, b) => { const A = key(a), B = key(b); for (let i = 0; i < 4; i++) if (A[i] !== B[i]) return B[i] - A[i]; return 0; };
  L.sort((a, b) => cmp(a, b) || (vote[a.id] || 99) - (vote[b.id] || 99) || a.name.localeCompare(b.name, 'ko'));
  const hg = healthGrade(cfg.year), [S, A] = quota(pool.length, cfg.ratio), nS = S, nA = Math.max(0, A - (hg === 'A' ? health.length : 0));
  L.forEach((x, i) => {
    x.rank = i + 1; x.grade = i < nS ? 'S' : i < nS + nA ? 'A' : 'B'; x.note = '';
    if (i && L[i - 1].s.total === x.s.total) {
      const k = [1, 2, 3].find(q => key(L[i - 1])[q] !== key(x)[q]);
      x.note = '앞 순위와 동점, ' + (k ? ['', '학습지도', '담당업무', '전문성'][k] + ' 점수로 구분' : (vote[x.id] ? '위원회 투표로 구분' : '위원회 투표 대상'));
    }
  });
  const ties = [nS, nS + nA].filter(c => c > 0 && c < L.length && cmp(L[c - 1], L[c]) === 0).map(c => L.filter(x => cmp(x, L[c]) === 0))
    .filter(g => new Set(g.map(x => vote[x.id])).size < g.length || g.some(x => !vote[x.id]));
  const tiesAll = [nS, nS + nA].filter(c => c > 0 && c < L.length && cmp(L[c - 1], L[c]) === 0).map(c => L.filter(x => cmp(x, L[c]) === 0));
  return { list: L, health: health.map(x => ({ ...x, grade: hg })), low: low.map(x => ({ ...x, grade: 'B' })), ties, tiesAll, n: pool.length, q: quota(pool.length, cfg.ratio) };
}
async function api(action, data, token) {
  if (!/^https?:/.test(API_URL)) throw new Error('common.js 첫 줄에 웹앱 주소를 넣어 주세요.');
  let r;
  try { r = await (await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token, ...data }) })).json(); }
  catch (e) { throw new Error('서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 해 주세요.'); }
  if (!r.ok) { const e = new Error(r.error); e.code = r.code; throw e; }
  return r.data;
}
if (typeof module !== 'undefined') module.exports = { norm, quota, DEFAULT_CFG, score, rank, rowsFor, missing, blank, oneSem, trHours, trBand, trFix, changedList, attRate, attBand, jobPlan, jobText2, LEAD_DEF, preM, preDiff, mOld, mNow, mFix };
