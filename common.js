const API_URL = 'https://script.google.com/macros/s/AKfycby8XiYDVZHUFDBlsyGLmbl4x-j9ud8iE0YnRlYDssf3HC2xpulDXezieV-jyDP8PuCc/exec';

const DEFAULT_CFG = {
  year: 2026, accepting: true, avg: 14,
  jobs: { 담임: 21, 부장: 24, 비담임: 20 }, lead: 2.5, hard: 2.5, sub: 1,
  plus: { 파견교사: 0.5, '상조회 회장·총무': 0.5, 교과주임: 0.5, '목적사업 운영': 0.5, '공모사업 유치': 0.5 },
  club: 0.5, auto: 0.2, autoMax: 1, autoJobs: ['비담임'],
  hourBase: 21, hourMax: 5, baseLead: 12, baseCareer: 10, multi: [0, 0.8, 1.2], chang: 0.25, open: [1, 0.5, 0.3],
  life: { 담임: 29.5, 부장: 27.5, 비담임: 27.5 }, att: [0.5, 0.4, 0.3],
  pro: 6, res: [0, 0.5, 1, 1], plc: [0, 0.2, 0.6, 1], tr: [0, 0.25, 0.5, 0.75, 1], aw: [0, 0.2, 0.5, 1],
  ratio: [30, 50, 20], health: '격년', diff: 50,
  tasks: [["교무", "교무기획, 고사업무, 생활기록부, 성적관리위원회"], ["교무", "수업계"], ["교무", "성적처리, 나이스업무"], ["교육과정", "교육과정 기획, 고교학점제 준비학교, 교과특성화학교, 교육과정 박람회, 자율교육과정"], ["교육과정", "과천시 고교학점제, 공동교육과정 수업, 소인수 강좌 수업"], ["연구", "과천혁신사업, 교과보충수업"], ["연구", "교과별 수업 공개(동료장학), 학부모대상 수업 공개, 교과협의록 결재, 기초학력, 학교평가"], ["연구", "지필평가 원안지 수합 및 정리, 수행평가 일람표 수합 및 나이스마감 관리, 평가계획점검, 평가 및 진도계획서 보고, 출제원안지 점검"], ["연구", "방과후 학교, 학부모컨설팅관련"], ["환경과학", "교생실습 지도, 급식지도교사 배치, 야간자기주도학습 지도교사 배치, 전문적 학습공동체"], ["진로창체", "진로창체활동(학습진로검사, 전문직업인특강, 대학탐방), 봉사활동"], ["진로창체", "학생창체 동아리 활동구성 및 편성운영"], ["생활인권", "학교폭력 사안조사 및 예방교육, 학교폭력전담기구관리, 생활교육위원회 관리, 규정개정위원회 관리"], ["생활인권", "학생자치회 운영관리"], ["생활인권", "교복, 안전교육관리"], ["학년부", "1학년 NEIS출결, 모의고사 성적분석, 쓰레기봉투 배부, 장학생 업무, 통계자료 수합, 진학설명회"], ["학년부", "2학년 NEIS출결, 모의고사 성적분석, 쓰레기봉투 배부, 장학생 업무, 통계자료 수합, 진학설명회"], ["학년부", "위탁생업무, 각종신고서 관리"], ["정보부", "방송, 정보통신윤리교육(인터넷과의존검사), 학교홈페이지"], ["3학년", "기획(학교장 추천전형, 가정통신문, 학년부 물품), 수상, 장학, 수능이후프로그램, 위탁생 업무처리"], ["3학년", "대학수학능력시험 관리, 대입자료안내(대교협자료 입력, 진학자료수합 및 정리)"], ["3학년", "학력평가(모의고사 시간표 조율), 성적분석"], ["3학년", "생활기록부 관리(수시, 정시 생기부 오류 확인 및 자료 생성)"], ["3학년", "대입설명회(대학별 설명회 신청 및 진행), 졸업앨범(위원회 조직 및 촬영진행)"], ["3학년", "출결사항, 자기주도학습, 부서환경, 교무실 비품 조달"]],
  depts: ['교무부', '교육과정', '연구부', '생활인권', '진로창체', '학년부', '정보부', '3년부'],
  hardPick: [{"id": "고사계", "t": "교무기획, 고사업무, 생활기록부, 성적관리위원회", "s": "고사계", "c": 22}, {"id": "지필원안지·수행평가·평가계획", "t": "지필평가 원안지 수합 및 정리, 수행평가 일람표 수합 및 나이스마감 관리, 평가계획점검, 평가 및 진도계획서 보고, 출제원안지 점검", "s": "지필원안지·수행평가·평가계획", "c": 19}, {"id": "교육과정기획·고교학점제", "t": "교육과정 기획, 고교학점제 준비학교, 교과특성화학교, 교육과정 박람회, 자율교육과정", "s": "교육과정기획·고교학점제", "c": 18}, {"id": "수업계", "t": "수업계", "s": "수업계", "c": 16}],
  leadPick: [{ id: '교무', v: '교무부', c: 27 }, { id: '생활', v: '생활인권', c: 16 }],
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

const isNew = v => /^(N$|[012Y]:)/.test(v || '');
function norm(e) {
  const o = { ...e };
  ['hard', 'lead'].forEach(k => {
    const a = o[k + '1'], b = o[k + '2'];
    if (!isNew(a)) o[k + '1'] = !a && !b ? 'N' : (k === 'lead' || (a && b) ? 'Y:' : a ? '1:' : '2:') + (a || b);
    delete o[k + '2'];
  });
  return o;
}
const span = v => (v || 'N').slice(0, 1), hardId = v => (v || '').slice(2);
const baseHours = (e, cfg) => e.job === '부장' && (hardId(e.lead1) === '교무' || e.base === '교무') ? cfg.baseLead : e.base === '진로' ? cfg.baseCareer : cfg.avg;
function rowsFor(e, cfg) {
  const j = e.job, L = [], lib = e.base === '사서', lead = j === '부장' && hardId(e.lead1) === '교무';
  const one = (a, k, t, h, o, doc) => L.push({ a, k, t, h, type: 'one', o, doc });
  one(0, 'job', '보직', Object.entries(cfg.jobs).map(x => x.join(' ')).join(', '), Object.keys(cfg.jobs).map(x => [x, x]));
  if (j === '부장') one(0, 'lead1', '부장 곤란업무', '곤란업무 부장 ' + cfg.lead + '점, 계원 업무를 대신 맡으면 ' + cfg.sub + '점', [['N', '해당 없음'], ...cfg.leadPick.map(x => ['Y:' + x.id, leadName(x.v)]), ['Y:대신', '계원의 곤란업무를 대신 맡음']]);
  else if (j) L.push({ a: 0, k: 'hard1', t: '곤란업무', h: '1년 ' + cfg.hard + '점, 한 학기 ' + cfg.hard / 2 + '점', type: 'hard', o: [['', '해당 없음'], ...cfg.hardPick.map(x => [x.id, x.s])] });
  L.push({ a: 0, k: 'plus', t: '가산점', h: (new Set(Object.values(cfg.plus)).size === 1 ? '각 ' + Object.values(cfg.plus)[0] + '점' : Object.entries(cfg.plus).map(x => x.join(' ')).join(', ')) + ', 해당하는 것 모두', type: 'many', o: Object.keys(cfg.plus).map(x => [x, x]), doc: (e.plus || []).includes('공모사업 유치') && '사업 지정 공문' });
  one(0, 'club', '동아리·계발활동', '1년 ' + cfg.club * 2 + '점, 한 학기 ' + cfg.club + '점', [['없음', '없음'], ['1학기', '1학기만'], ['2학기', '2학기만'], ['1년', '1년']]);
  if (cfg.autoJobs.includes(j)) one(0, 'auto', '자율동아리·소인수강좌', '1개당 ' + cfg.auto + '점, 최대 ' + cfg.autoMax + '점', [0, 1, 2, 3, 4, 5].map(x => [x, x === 5 ? '5개 이상' : x + '개']));
  L.push({ a: 1, k: 'h1', t: '1학기 주당 시수', h: lib ? '시수와 관계없이 ' + cfg.hourBase + '점' : '기준 ' + baseHours(e, cfg) + '시간' + (lead ? ' (교무부장)' : e.base === '진로' ? ' (진로교사)' : ''), type: 'num' }, { a: 1, k: 'h2', t: '2학기 주당 시수', h: lib ? '평균 시수 부여' : '기본 ' + cfg.hourBase + '점, 1시간마다 ±1점, 최대 +' + cfg.hourMax, type: 'num' });
  one(1, 'base', '시수 기준', lead ? '교무부장이라 ' + cfg.baseLead + '시간이 자동으로 적용됩니다' : '일반 ' + cfg.avg + ', 교무부장 ' + cfg.baseLead + '(자동), 진로교사 ' + cfg.baseCareer + '시간', [['', '일반'], ...(j === '부장' && !cfg.leadPick.some(x => x.id === '교무') ? [['교무', '교무부장 (' + cfg.baseLead + '시간)']] : []), ['진로', '진로교사 (' + cfg.baseCareer + '시간)'], ['사서', '사서·보건교사 (평균 부여)']]);
  [1, 2].forEach(s => one(1, 'm' + s, '다교과 지도 ' + s + '학기', '한 학기 2과목 ' + R4(cfg.multi[1] / 2) + ', 3과목 ' + R4(cfg.multi[2] / 2) + (s === 1 ? ' (진독·진논·논술 제외)' : ''), [[0, '1과목'], [1, '2과목'], [2, '3과목 이상']]));
  L.push({ a: 1, k: 'subj', t: '지도 과목명', h: '2과목 이상이면 모두 적기', type: 'text' });
  [1, 2].forEach(s => one(1, 'c' + s, '진로창체 ' + s + '학기', '한 학기에 주당 1시간당 ' + R4(cfg.chang / 2) + '점', [0, 1, 2, 3, 4].map(x => [x, x + '시간'])));
  L.push({ a: 1, k: 'open', t: '수업공개', h: '관내 ' + cfg.open[0] + ', 교내 ' + cfg.open[1] + ', 컨설팅 ' + cfg.open[2] + ', 해당하는 것 모두', type: 'many', o: OPEN.map(x => [x, x]), doc: (e.open || []).length > 0 && '공문' });
  if (j === '담임') one(2, 'att', '학급 출석률', '97.5% 이상 ' + cfg.att[0] + ', 95% 이상 ' + cfg.att[1] + ', 95% 미만 ' + cfg.att[2] + ' (NEIS 출결통계)', [[0, '97.5% 이상'], [1, '95~97.4%'], [2, '95% 미만']]);
  const list = n => n.map((x, i) => [i, x]);
  one(3, 'res', '연구참여', '1회 ' + cfg.res[1] + ', 2회 이상 ' + cfg.res[2] + ', 연간 연구회 ' + cfg.res[3] + ' (세미나·박람회·설명회)', list(['없음', '1회', '2회 이상', '연간 연구회'], cfg.res), e.res > 0 && '공문·참여사진');
  one(3, 'plc', '외부 전문적 학습공동체', '10시간 ' + cfg.plc[1] + ', 15시간 ' + cfg.plc[2] + ', 20시간 ' + cfg.plc[3] + ' (교내 교과별 제외)', list(['10시간 미만', '10~14시간', '15~19시간', '20시간 이상'], cfg.plc), e.plc > 0 && '관련 공문');
  one(3, 'tr', '직무연수', '40시간 ' + cfg.tr[1] + ', 60시간 ' + cfg.tr[2] + ', 80시간 ' + cfg.tr[3] + ', 100시간 ' + cfg.tr[4] + ' (1~12월)', list(['40시간 미만', '40~59', '60~79', '80~99', '100시간 이상'], cfg.tr), e.tr > 0 && 'NEIS 연수시간 출력물');
  one(3, 'aw', '포상', '교육장·시장 ' + cfg.aw[1] + ', 교육감 ' + cfg.aw[2] + ', 장관 ' + cfg.aw[3] + ' (연공서열순 상 제외, 가장 높은 것 하나)', list(['없음', '교육장·시장', '교육감', '교육부장관'], cfg.aw), e.aw > 0 && '상장 사본');
  return L;
}
function blank() { return { lead1: 'N', hard1: 'N', plus: [], auto: 0, base: '', open: [], subj: '', memo: '' }; }
function missing(e, cfg) {
  return rowsFor(e, cfg).filter(r => {
    const v = e[r.k];
    if (r.type === 'many') return false;
    if (r.type === 'hard') return v !== 'N' && (!'Y12'.includes(span(v)) || !r.o.some(o => o[0] && o[0] === hardId(v)));
    if (r.k === 'subj') return (e.m1 > 0 || e.m2 > 0) && !String(v || '').trim();
    if (r.type === 'num') return v === undefined || v === '' || !(Number(v) >= 0 && Number(v) <= 40);
    return !r.o.some(o => o[0] === v);
  });
}
function showVal(r, v) {
  if (r.type === 'many') return (v || []).length ? v.join(', ') : '해당 없음';
  if (r.type === 'num') return v === undefined || v === '' ? '–' : v + '시간';
  if (r.type === 'text') return v || '–';
  if (r.type === 'hard') { const o = r.o.find(x => x[0] === hardId(v)); return !o ? '–' : !o[0] ? o[1] : o[1] + ({ 1: ' (1학기만)', 2: ' (2학기만)' }[span(v)] || ''); }
  const o = r.o.find(x => x[0] === v); return o ? o[1] : '–';
}
function score(e, cfg, adj) {
  e = norm(e);
  const j = e.job, n = v => Number(v) || 0, p = {};
  if (!j) return { area: [0, 0, 0, 0], p, total: 0 };
  p.job = cfg.jobs[j];
  const l = hardId(e.lead1), h = hardId(e.hard1);
  if (j === '부장') p.lead1 = l === '대신' ? cfg.sub : cfg.leadPick.some(x => x.id === l) ? cfg.lead : 0;
  else p.hard1 = cfg.hardPick.some(x => x.id === h) ? { Y: 1, 1: 0.5, 2: 0.5 }[span(e.hard1)] * cfg.hard || 0 : 0;
  p.plus = (e.plus || []).reduce((a, x) => a + (cfg.plus[x] || 0), 0);
  p.club = { '1학기': 1, '2학기': 1, '1년': 2 }[e.club] * cfg.club || 0;
  p.auto = cfg.autoJobs.includes(j) ? Math.min(cfg.autoMax, n(e.auto) * cfg.auto) : 0;
  const base = () => baseHours(e, cfg);
  const diff = e.base === '사서' ? 0 : (n(e.h1) + n(e.h2) - 2 * base()) / 2;
  const ready = e.base === '사서' || (e.h1 !== undefined && e.h1 !== '' && e.h2 !== undefined && e.h2 !== '');
  p.h2 = ready ? cfg.hourBase + Math.min(cfg.hourMax, diff) : 0;
  p.m1 = (cfg.multi[e.m1] || 0) / 2; p.m2 = (cfg.multi[e.m2] || 0) / 2;
  p.c1 = n(e.c1) * cfg.chang / 2; p.c2 = n(e.c2) * cfg.chang / 2;
  p.open = (e.open || []).reduce((a, x) => a + (cfg.open[OPEN.indexOf(x)] || 0), 0);
  p.life = cfg.life[j]; p.att = j === '담임' ? cfg.att[e.att] || 0 : 0;
  p.pro = cfg.pro;
  ['res', 'plc', 'tr', 'aw'].forEach(k => p[k] = cfg[k][e[k]] || 0);
  const sum = ks => R4(ks.reduce((a, k) => a + (p[k] || 0), 0));
  const area = [R4(sum(['job', 'lead1', 'hard1', 'plus', 'club', 'auto']) + (adj ? adj.v : 0)), sum(['h2', 'm1', 'm2', 'c1', 'c2', 'open']), sum(['life', 'att']), sum(['pro', 'res', 'plc', 'tr', 'aw'])];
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
if (typeof module !== 'undefined') module.exports = { norm, quota, DEFAULT_CFG, score, rank, rowsFor, missing, blank };
