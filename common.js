const API_URL = 'https://script.google.com/macros/s/AKfycby8XiYDVZHUFDBlsyGLmbl4x-j9ud8iE0YnRlYDssf3HC2xpulDXezieV-jyDP8PuCc/exec';

const DEFAULT_CFG = {
  year: 2026, accepting: true, avg: 14,
  jobs: { 담임: 21, 부장: 24, 비담임: 20 }, lead: 2.5, hard: 2.5, sub: 1,
  plus: { 파견교사: 0.5, '상조회 회장·총무': 0.5, 교과주임: 0.5, '목적사업 운영': 0.5, '공모사업 유치': 0.5 },
  club: 0.5, auto: 0.2, autoMax: 1, autoJobs: ['비담임'],
  hourBase: 21, hourMax: 5, baseLead: 12, baseCareer: 10, multi: [0, 0.8, 1.2], chang: 0.25, open: [1, 0.5, 0.3],
  life: { 담임: 29.5, 부장: 27.5, 비담임: 27.5 }, att: [0.5, 0.4, 0.3],
  pro: 6, res: [0, 0.5, 1, 1], plc: [0, 0.2, 0.6, 1], tr: [0, 0.25, 0.5, 0.75, 1], aw: [0, 0.2, 0.5, 1],
  ratio: [30, 50, 20], health: '격년', diff: 50
};
const SUBJ = ['국어', '도덕', '사회', '수학', '과학', '기술가정', '체육', '음악', '미술', '외국어', '기타', '특수교사', '보건교사', '영양교사', '사서교사', '전문상담교사'];
const SUBJ_HELP = { 외국어: '외국어 (영어·제2외국어·한문)', 기타: '기타 (진로 등)' };
const HARD = ['고사계', '수업계', '교육과정기획·고교학점제', '지필원안지·수행평가·평가계획'];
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

function rowsFor(e, cfg) {
  const j = e.job, L = [];
  const pt = v => v ? ' (' + v + ')' : '';
  const one = (a, k, t, h, o, doc) => L.push({ a, k, t, h, type: 'one', o, doc });
  one(0, 'job', '보직', '', Object.keys(cfg.jobs).map(x => [x, x]));
  if (j === '부장') [1, 2].forEach(s => one(0, 'lead' + s, '부장 곤란업무 ' + s + '학기', '한 학기 ' + cfg.lead / 2 + '점', [['', '해당 없음'], ['교무', '교무부장'], ['생활', '생활인권부장'], ['대신', '계원의 곤란업무를 대신 맡음 (' + cfg.sub / 2 + '점)']]));
  else if (j) [1, 2].forEach(s => one(0, 'hard' + s, '곤란업무 ' + s + '학기', '한 학기 ' + cfg.hard / 2 + '점', [['', '해당 없음'], ...HARD.map(x => [x, x])]));
  L.push({ a: 0, k: 'plus', t: '가산점', h: '해당하는 것 모두', type: 'many', o: Object.keys(cfg.plus).map(x => [x, x + pt(cfg.plus[x])]), doc: (e.plus || []).includes('공모사업 유치') && '사업 지정 공문' });
  one(0, 'club', '동아리·계발활동', '한 학기 ' + cfg.club + '점', [['없음', '없음'], ['1학기', '1학기만'], ['2학기', '2학기만'], ['1년', '1년']]);
  if (cfg.autoJobs.includes(j)) one(0, 'auto', '자율동아리·소인수강좌', '1개당 ' + cfg.auto + '점, 최대 ' + cfg.autoMax + '점', [0, 1, 2, 3, 4, 5].map(x => [x, x === 5 ? '5개 이상' : x + '개']));
  L.push({ a: 1, k: 'h1', t: '1학기 주당 시수', h: '평균 ' + cfg.avg + '시간 기준', type: 'num' }, { a: 1, k: 'h2', t: '2학기 주당 시수', h: '1시간마다 1점, 최대 +' + cfg.hourMax, type: 'num' });
  one(1, 'base', '시수 기준', '교무부장은 자동으로 ' + cfg.baseLead + '시간', [['', '일반'], ['진로', '진로교사 (' + cfg.baseCareer + '시간)'], ['사서', '사서·보건교사 (평균 부여)']]);
  [1, 2].forEach(s => one(1, 'm' + s, '다교과 지도 ' + s + '학기', s === 1 ? '진독·진논·논술 제외' : '1년 기준 2과목 ' + cfg.multi[1] + ', 3과목 ' + cfg.multi[2], [[0, '1과목'], [1, '2과목'], [2, '3과목 이상']]));
  L.push({ a: 1, k: 'subj', t: '지도 과목명', h: '2과목 이상이면 모두 적기', type: 'text' });
  [1, 2].forEach(s => one(1, 'c' + s, '진로창체 ' + s + '학기', '주당 시간, 1년 평균 1시간에 ' + cfg.chang + '점', [0, 1, 2, 3, 4].map(x => [x, x + '시간'])));
  L.push({ a: 1, k: 'open', t: '수업공개', h: '해당하는 것 모두', type: 'many', o: OPEN.map((x, i) => [x, x + pt(cfg.open[i])]), doc: (e.open || []).length > 0 && '공문' });
  if (j === '담임') one(2, 'att', '학급 출석률', 'NEIS 출결통계', [[0, '97.5% 이상' + pt(cfg.att[0])], [1, '95~97.4%' + pt(cfg.att[1])], [2, '95% 미만' + pt(cfg.att[2])]]);
  const list = (n, p) => n.map((x, i) => [i, x + pt(p[i])]);
  one(3, 'res', '연구참여', '세미나·박람회·설명회·연구회', list(['없음', '1회', '2회 이상', '연간 연구회'], cfg.res), e.res > 0 && '공문·참여사진');
  one(3, 'plc', '외부 전문적 학습공동체', '교내 교과별 전학공 제외', list(['10시간 미만', '10~14시간', '15~19시간', '20시간 이상'], cfg.plc), e.plc > 0 && '관련 공문');
  one(3, 'tr', '직무연수', '해당 연도 1~12월', list(['40시간 미만', '40~59', '60~79', '80~99', '100시간 이상'], cfg.tr), e.tr > 0 && 'NEIS 연수시간 출력물');
  one(3, 'aw', '포상', '연공서열순 상 제외, 가장 높은 것 하나', list(['없음', '교육장·시장', '교육감', '교육부장관'], cfg.aw), e.aw > 0 && '상장 사본');
  return L;
}
function blank() { return { lead1: '', lead2: '', hard1: '', hard2: '', plus: [], auto: 0, base: '', open: [], subj: '', memo: '' }; }
function missing(e, cfg) {
  return rowsFor(e, cfg).filter(r => {
    const v = e[r.k];
    if (r.type === 'many') return false;
    if (r.k === 'subj') return (e.m1 > 0 || e.m2 > 0) && !String(v || '').trim();
    if (r.type === 'num') return v === undefined || v === '' || !(Number(v) >= 0 && Number(v) <= 40);
    return !r.o.some(o => o[0] === v);
  });
}
function showVal(r, v) {
  if (r.type === 'many') return (v || []).length ? v.join(', ') : '해당 없음';
  if (r.type === 'num') return v === undefined || v === '' ? '–' : v + '시간';
  if (r.type === 'text') return v || '–';
  const o = r.o.find(x => x[0] === v); return o ? o[1] : '–';
}
function score(e, cfg, adj) {
  const j = e.job, n = v => Number(v) || 0, p = {};
  if (!j) return { area: [0, 0, 0, 0], p, total: 0 };
  p.job = cfg.jobs[j];
  [1, 2].forEach(s => {
    const l = e['lead' + s], h = e['hard' + s];
    if (j === '부장') p['lead' + s] = l === '대신' ? cfg.sub / 2 : l ? cfg.lead / 2 : 0;
    else p['hard' + s] = h ? cfg.hard / 2 : 0;
  });
  p.plus = (e.plus || []).reduce((a, x) => a + (cfg.plus[x] || 0), 0);
  p.club = { '1학기': 1, '2학기': 1, '1년': 2 }[e.club] * cfg.club || 0;
  p.auto = cfg.autoJobs.includes(j) ? Math.min(cfg.autoMax, n(e.auto) * cfg.auto) : 0;
  const base = s => j === '부장' && e['lead' + s] === '교무' ? cfg.baseLead : e.base === '진로' ? cfg.baseCareer : cfg.avg;
  const diff = e.base === '사서' ? 0 : (n(e.h1) + n(e.h2) - base(1) - base(2)) / 2;
  const ready = e.base === '사서' || (e.h1 !== undefined && e.h1 !== '' && e.h2 !== undefined && e.h2 !== '');
  p.h2 = ready ? cfg.hourBase + Math.min(cfg.hourMax, diff) : 0;
  p.m1 = (cfg.multi[e.m1] || 0) / 2; p.m2 = (cfg.multi[e.m2] || 0) / 2;
  p.c1 = n(e.c1) * cfg.chang / 2; p.c2 = n(e.c2) * cfg.chang / 2;
  p.open = (e.open || []).reduce((a, x) => a + (cfg.open[OPEN.indexOf(x)] || 0), 0);
  p.life = cfg.life[j]; p.att = j === '담임' ? cfg.att[e.att] || 0 : 0;
  p.pro = cfg.pro;
  ['res', 'plc', 'tr', 'aw'].forEach(k => p[k] = cfg[k][e[k]] || 0);
  const sum = ks => R4(ks.reduce((a, k) => a + (p[k] || 0), 0));
  const area = [R4(sum(['job', 'lead1', 'lead2', 'hard1', 'hard2', 'plus', 'club', 'auto']) + (adj ? adj.v : 0)), sum(['h2', 'm1', 'm2', 'c1', 'c2', 'open']), sum(['life', 'att']), sum(['pro', 'res', 'plc', 'tr', 'aw'])];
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
if (typeof module !== 'undefined') module.exports = { quota, DEFAULT_CFG, score, rank, rowsFor, missing, blank };
