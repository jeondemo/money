/* 성과상여금 평가 프로그램 서버. 처음 한 번 편집기에서 "처음설정"을 실행하세요. */
const HEAD = {
  명단: ['id', '이름', '구분', 'salt', 'hash', '비번버전', '임시비번', '상태', '입력', '요청', '증빙', '조정', 'rev', '수정시각', '인적'],
  기록: ['시각', '누가', '대상', '내용', '상세'],
  설정: ['항목', '값']
};
const C = { id: 0, name: 1, kind: 2, salt: 3, hash: 4, ver: 5, temp: 6, status: 7, entry: 8, req: 9, docs: 10, adj: 11, rev: 12, at: 13, info: 14 };
const KINDS = ['정규', '기간제', '보건'];
const KEYS = ['job', 'lead1', 'lead2', 'hard1', 'hard2', 'plus', 'club', 'auto', 'h1', 'h2', 'base', 'm1', 'm2', 'subj', 'c1', 'c2', 'open', 'att', 'res', 'plc', 'tr', 'aw', 'memo'];

function 처음설정() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SECRET')) p.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!p.getProperty('SHEET')) {
    const ss = SpreadsheetApp.create('성과급 평가 자료 (공유 금지)');
    Object.keys(HEAD).forEach(function (n) {
      const s = ss.insertSheet(n);
      s.getRange(1, 1, s.getMaxRows(), HEAD[n].length).setNumberFormat('@');
      s.getRange(1, 1, 1, HEAD[n].length).setValues([HEAD[n]]);
      s.setFrozenRows(1);
    });
    ss.deleteSheet(ss.getSheets()[0]);
    p.setProperty('SHEET', ss.getId());
  }
  if (!p.getProperty('ADMIN')) 관리자비밀번호초기화();
  else Logger.log('이미 설정되어 있습니다.');
}

function 관리자비밀번호초기화() {
  const pw = randomPw_(10);
  setAdmin_(pw);
  Logger.log('관리자 임시 비밀번호: ' + pw + '  (들어간 뒤 설정에서 바꾸세요)');
}

function setAdmin_(pw) {
  const p = PropertiesService.getScriptProperties();
  const salt = Utilities.getUuid();
  const old = JSON.parse(p.getProperty('ADMIN') || '{"ver":0}');
  p.setProperty('ADMIN', JSON.stringify({ salt: salt, hash: hash_(pw, salt), ver: old.ver + 1 }));
}

function doGet() { return out_({ ok: true, msg: '성과급 평가 서버가 작동 중입니다.' }); }

function doPost(e) {
  let lock = null;
  try {
    const q = JSON.parse(e.postData.contents);
    const a = String(q.action || '');
    const fn = Object.prototype.hasOwnProperty.call(API, a) ? API[a] : null;
    if (!fn) fail_('알 수 없는 요청입니다.');
    lock = LockService.getScriptLock();
    if (!lock.tryLock(20000)) { lock = null; fail_('접속이 많습니다. 잠시 뒤 다시 눌러 주세요.'); }
    let who = null;
    if (a !== 'login' && a !== 'adminLogin') {
      who = auth_(q.token);
      const needAdmin = a.indexOf('admin') === 0;
      if (needAdmin !== (who.id === 'admin')) fail_('권한이 없습니다.', 'AUTH');
      if (!needAdmin && who.row[C.temp] === 'Y' && a !== 'changePw') fail_('먼저 비밀번호를 바꿔 주세요.');
    }
    const r = fn(q, who);
    SpreadsheetApp.flush();
    return out_({ ok: true, data: r });
  } catch (err) {
    if (!err.user) console.error(err && err.stack || err);
    return out_({ ok: false, error: err.user ? err.message : '서버 오류가 났습니다. 잠시 뒤 다시 해 주세요.', code: err.code || '' });
  } finally {
    if (lock) lock.releaseLock();
  }
}

const API = {
  login: function (q) {
    const name = clean_(q.name);
    const key = 'f_' + hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, name, Utilities.Charset.UTF_8)).slice(0, 40);
    guard_(key);
    const r = rows_().filter(function (x) { return x[C.name] === name && x[C.hash]; })[0];
    if (!r || hash_(String(q.pw || ''), r[C.salt]) !== r[C.hash]) miss_(key);
    CacheService.getScriptCache().remove(key);
    return { token: token_(r[C.id], r[C.ver]), mustChange: r[C.temp] === 'Y' };
  },
  changePw: function (q, who) {
    const pw = String(q.pw || '');
    if (pw.length < 6 || pw.length > 50) fail_('비밀번호는 6자 이상으로 정해 주세요.');
    const r = who.row;
    if (hash_(pw, r[C.salt]) === r[C.hash]) fail_('쪽지에 적힌 비밀번호와 다르게 정해 주세요.');
    setPw_(r, pw, '');
    save_(r);
    return { token: token_(r[C.id], r[C.ver]) };
  },
  load: function (q, who) { return mine_(who.row); },
  save: function (q, who) { return write_(q, who.row, false); },
  submit: function (q, who) { return write_(q, who.row, true); },
  saveInfo: function (q, who) {
    const r = who.row, o = parse_(r[C.info], {});
    if (['제출', '완료'].indexOf(r[C.status]) >= 0 && o.birth && o.subj) fail_('제출한 뒤에는 담당자에게 말씀해 주세요.');
    info_(r, { birth: q.birth, subj: q.subj }, true); save_(r);
    log_(r[C.name], r[C.name], '기본 정보 입력', '');
    return mine_(r);
  },
  recall: function (q, who) {
    const r = who.row;
    if (r[C.status] !== '제출') fail_('이미 처리된 평가표입니다. 새로고침해 주세요.');
    if (parse_(r[C.req], null)) fail_('수정 요청에 답한 평가표는 다시 가져올 수 없습니다. 담당자에게 말씀해 주세요.');
    r[C.status] = '작성중';
    touch_(r); log_(r[C.name], r[C.name], '제출 취소', '');
    return mine_(r);
  },

  adminLogin: function (q) {
    guard_('f_admin');
    const a = JSON.parse(PropertiesService.getScriptProperties().getProperty('ADMIN'));
    if (hash_(String(q.pw || ''), a.salt) !== a.hash) miss_('f_admin');
    CacheService.getScriptCache().remove('f_admin');
    return { token: token_('admin', a.ver) };
  },
  adminList: function () { return all_(); },
  adminPw: function (q) {
    const pw = String(q.pw || '');
    if (pw.length < 8 || pw.length > 50) fail_('관리자 비밀번호는 8자 이상으로 정해 주세요.');
    setAdmin_(pw); log_('관리자', '', '관리자 비밀번호 변경', '');
    return { token: token_('admin', JSON.parse(PropertiesService.getScriptProperties().getProperty('ADMIN')).ver) };
  },
  adminAdd: function (q) {
    const have = {};
    rows_().forEach(function (r) { have[r[C.name]] = 1; });
    const add = (q.people || []).slice(0, 200).map(function (p) {
      const n = clean_(p.name);
      if (!/^[가-힣A-Za-z][가-힣A-Za-z0-9 ]{0,19}$/.test(n)) fail_('이름을 확인해 주세요: ' + n);
      if (KINDS.indexOf(p.kind) < 0) fail_('구분을 확인해 주세요: ' + n);
      if (have[n]) fail_('이미 있는 이름입니다: ' + n + ' (동명이인은 뒤에 A, B를 붙여 주세요)');
      have[n] = 1;
      return [Utilities.getUuid(), n, p.kind, '', '', '0', '', '미제출', '', '', '', '', '0', '', ''];
    });
    if (add.length) {
      const s = sheet_('명단');
      s.getRange(s.getLastRow() + 1, 1, add.length, HEAD.명단.length).setNumberFormat('@').setValues(add);
      log_('관리자', '', '명단 추가', add.map(function (r) { return r[C.name]; }).join(', '));
    }
    return all_();
  },
  adminTest: function (q) {
    const s = sheet_('명단');
    s.getRange(1, 1, 1, HEAD.명단.length).setValues([HEAD.명단]);
    let r = rows_().filter(function (x) { return x[C.kind] === '테스트'; })[0];
    if (!r) {
      if (rows_().some(function (x) { return x[C.name] === '테스트'; })) fail_('명단에 "테스트"라는 이름이 이미 있습니다.');
      r = [Utilities.getUuid(), '테스트', '테스트', '', '', '0', '', '미제출', '', '', '', '', '0', '', ''];
      r.n = s.getLastRow() + 1;
      s.getRange(r.n, 1, 1, r.length).setNumberFormat('@');
      save_(r);
    } else if (q.reset) {
      [C.entry, C.req, C.docs, C.adj, C.info].forEach(function (i) { r[i] = ''; });
      r[C.status] = '미제출'; touch_(r);
    }
    return { token: token_(r[C.id], r[C.ver]), list: all_() };
  },
  adminInfo: function (q) {
    const r = find_(q.id);
    info_(r, q.info || {}, false); save_(r);
    log_('관리자', r[C.name], '기본 정보·지급 대상 수정', Object.keys(q.info || {}).join(', '));
    return all_();
  },
  adminRemove: function (q) {
    const r = find_(q.id);
    log_('관리자', r[C.name], '명단 삭제', r[C.entry]);
    sheet_('명단').deleteRow(r.n);
    return all_();
  },
  adminPins: function (q) {
    const ids = q.ids || [];
    const list = rows_().filter(function (r) { return ids.indexOf(r[C.id]) >= 0 && r[C.kind] !== '테스트'; });
    const pins = list.map(function (r) {
      const pw = randomPw_(8);
      setPw_(r, pw, 'Y'); save_(r);
      return { name: r[C.name], pw: pw };
    });
    log_('관리자', list.map(function (r) { return r[C.name]; }).join(', '), '임시 비밀번호 발급', '');
    return { pins: pins, list: all_() };
  },
  adminRequest: function (q) {
    const r = find_(q.id); fresh_(r, q.rev);
    if (['제출', '완료'].indexOf(r[C.status]) < 0) fail_('제출된 평가표가 아닙니다.');
    const items = (q.items || []).filter(function (x) { return KEYS.indexOf(x.key) >= 0; }).map(function (x) {
      const m = String(x.msg || '').trim().slice(0, 500);
      if (!m) fail_('수정 요청 이유를 적어 주세요.');
      return { key: x.key, msg: m, reply: '' };
    });
    if (!items.length) fail_('이상 있는 항목을 골라 주세요.');
    r[C.req] = JSON.stringify(items); r[C.status] = '수정요청';
    touch_(r); log_('관리자', r[C.name], '수정 요청', r[C.req]);
    return all_();
  },
  adminConfirm: function (q) {
    const r = find_(q.id); fresh_(r, q.rev);
    if (r[C.status] !== '제출') fail_('제출된 평가표가 아닙니다.');
    r[C.status] = '완료'; r[C.req] = '';
    touch_(r); log_('관리자', r[C.name], '확인 완료', r[C.entry]);
    return all_();
  },
  adminReopen: function (q) {
    const r = find_(q.id); fresh_(r, q.rev);
    if (r[C.status] !== '완료') fail_('확인 완료된 평가표가 아닙니다.');
    r[C.status] = '제출';
    touch_(r); log_('관리자', r[C.name], '확인 취소', '');
    return all_();
  },
  adminNote: function (q) {
    const r = find_(q.id); fresh_(r, q.rev);
    if (q.docs) r[C.docs] = JSON.stringify(q.docs.filter(function (k) { return KEYS.indexOf(k) >= 0; }));
    if (q.adj) {
      const v = Number(q.adj.v), why = String(q.adj.why || '').trim().slice(0, 200);
      if (!isFinite(v) || Math.abs(v) > 30) fail_('조정 점수를 확인해 주세요.');
      if (v && !why) fail_('조정 이유를 적어 주세요.');
      r[C.adj] = v ? JSON.stringify({ v: v, why: why }) : '';
      log_('관리자', r[C.name], '점수 조정', r[C.adj] || '없앰');
    }
    touch_(r);
    return all_();
  },
  adminConfig: function (q) {
    const s = JSON.stringify(q.cfg);
    if (!q.cfg || s.length > 10000) fail_('설정을 확인해 주세요.');
    const sh = sheet_('설정');
    sh.getRange(2, 1, 1, 2).setNumberFormat('@').setValues([['설정', s]]);
    log_('관리자', '', '설정 변경', s);
    return all_();
  },
  adminLog: function (q) {
    const s = sheet_('기록'), n = s.getLastRow();
    if (n < 2) return [];
    const name = String(q.name || '');
    return s.getRange(2, 1, n - 1, 5).getValues().filter(function (r) { return !name || String(r[2]).split(', ').indexOf(name) >= 0; }).slice(-100).reverse();
  }
};

function write_(q, r, submit) {
  const st = r[C.status], cfg = config_();
  fresh_(r, q.rev);
  if (['미제출', '작성중', '수정요청'].indexOf(st) < 0) fail_('이미 제출한 평가표입니다. 새로고침해 주세요.');
  if (cfg && cfg.accepting === false && st !== '수정요청' && r[C.kind] !== '테스트') fail_('제출 기간이 끝났습니다. 담당자에게 말씀해 주세요.');
  const old = parse_(r[C.entry], {}), req = parse_(r[C.req], null), now = {};
  const only = st === '수정요청' && req && !req.some(function (x) { return x.key === 'job'; }) ? req.map(function (x) { return x.key; }) : KEYS;
  KEYS.forEach(function (k) {
    const v = only.indexOf(k) >= 0 ? val_((q.entry || {})[k]) : old[k];
    if (v !== undefined) now[k] = v;
  });
  if (submit) {
    const me = parse_(r[C.info], {});
    if (!me.birth || !me.subj) fail_('생년월일과 과목을 먼저 입력해 주세요.');
    ['job', 'h1', 'h2', 'm1', 'm2', 'c1', 'c2', 'club', 'res', 'plc', 'tr', 'aw'].forEach(function (k) {
      if (now[k] === undefined || now[k] === null || now[k] === '') fail_('아직 고르지 않은 항목이 있습니다.');
    });
    const diff = KEYS.filter(function (k) { return JSON.stringify(old[k]) !== JSON.stringify(now[k]); }).map(function (k) { return k + ': ' + JSON.stringify(old[k]) + ' → ' + JSON.stringify(now[k]); });
    if (req) {
      req.forEach(function (x) { x.reply = String((q.replies || {})[x.key] || '').trim().slice(0, 500); });
      r[C.req] = JSON.stringify(req);
    }
    log_(r[C.name], r[C.name], st === '수정요청' ? '다시 제출' : '제출', st === '수정요청' ? diff.join('\n') + '\n' + r[C.req] : JSON.stringify(now));
    if (diff.length) {
      const changed = KEYS.filter(function (k) { return JSON.stringify(old[k]) !== JSON.stringify(now[k]); });
      r[C.docs] = JSON.stringify(parse_(r[C.docs], []).filter(function (k) { return changed.indexOf(k) < 0; }));
    }
    r[C.status] = '제출';
  } else if (st === '수정요청') {
    fail_('고친 뒤 다시 제출을 눌러 주세요.');
  } else r[C.status] = '작성중';
  r[C.entry] = JSON.stringify(now);
  touch_(r);
  return mine_(r);
}

function info_(r, n, need) {
  const o = parse_(r[C.info], {});
  ['birth', 'subj', 'aim', 'why', 'quit'].forEach(function (k) { if (n[k] !== undefined) o[k] = String(n[k]).trim().slice(0, 30); });
  if ((need || o.birth) && !/^\d\d(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.test(o.birth || '')) fail_('생년월일은 숫자 6자리로 적어 주세요. 예: 800315');
  if (need && !o.subj) fail_('과목을 골라 주세요.');
  if (['', '미지급', '제외'].indexOf(o.aim || '') < 0) fail_('지급 대상을 확인해 주세요.');
  if (o.quit && !/^\d{8}$/.test(o.quit)) fail_('퇴직일은 숫자 8자리로 적어 주세요. 예: 20260831');
  r[C.info] = JSON.stringify(o);
}
function val_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : undefined;
  if (typeof v === 'string') return v.slice(0, 1000);
  if (Array.isArray(v)) return v.slice(0, 10).map(function (x) { return String(x).slice(0, 30); });
  return undefined;
}
function mine_(r) {
  const i = parse_(r[C.info], {});
  return { name: r[C.name], kind: r[C.kind], info: { birth: i.birth || '', subj: i.subj || '' }, status: r[C.status], entry: parse_(r[C.entry], {}), req: parse_(r[C.req], null), adj: parse_(r[C.adj], null), rev: r[C.rev], cfg: config_() };
}
function all_() {
  return {
    cfg: config_(), people: rows_().map(function (r) {
      return { id: r[C.id], name: r[C.name], kind: r[C.kind], status: r[C.status], entry: parse_(r[C.entry], {}), req: parse_(r[C.req], null), docs: parse_(r[C.docs], []), adj: parse_(r[C.adj], null), rev: r[C.rev], at: r[C.at], info: parse_(r[C.info], {}), pin: r[C.hash] ? (r[C.temp] === 'Y' ? '발급' : '사용중') : '없음' };
    })
  };
}
function config_() { const s = sheet_('설정'); return s.getLastRow() < 2 ? null : parse_(s.getRange(2, 2).getValue(), null); }
function sheet_(n) {
  if (!sheet_.ss) sheet_.ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET'));
  return sheet_.ss.getSheetByName(n);
}
function rows_() {
  const s = sheet_('명단'), n = s.getLastRow();
  if (n < 2) return [];
  return s.getRange(2, 1, n - 1, HEAD.명단.length).getValues().map(function (r, i) { r = r.map(String); r.n = i + 2; return r; }).filter(function (r) { return r[C.id]; });
}
function find_(id) { const r = rows_().filter(function (x) { return x[C.id] === id; })[0]; if (!r) fail_('명단에 없는 선생님입니다.'); return r; }
function save_(r) { sheet_('명단').getRange(r.n, 1, 1, HEAD.명단.length).setValues([r.slice(0, HEAD.명단.length)]); }
function touch_(r) { r[C.rev] = String(Number(r[C.rev]) + 1); r[C.at] = now_(); save_(r); }
function fresh_(r, rev) { if (String(rev) !== r[C.rev]) fail_('그 사이 내용이 바뀌었습니다. 새로고침한 뒤 다시 해 주세요.', 'STALE'); }
function log_(who, to, what, more) {
  const s = sheet_('기록');
  s.getRange(s.getLastRow() + 1, 1, 1, 5).setNumberFormat('@').setValues([[now_(), who, to, what, String(more).slice(0, 20000)]]);
}
function now_() { return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss'); }
function clean_(s) { return String(s || '').trim().replace(/\s+/g, ' ').slice(0, 40); }
function parse_(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }
function hex_(b) { return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); }
function mac_(s) { return hex_(Utilities.computeHmacSha256Signature(s, PropertiesService.getScriptProperties().getProperty('SECRET'), Utilities.Charset.UTF_8)); }
function hash_(pw, salt) { return mac_('pw|' + salt + '|' + pw); }
function randomPw_(n) {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  let s = '';
  while (s.length < n) {
    const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid(), Utilities.Charset.UTF_8);
    b.forEach(function (x) { x = x & 255; if (s.length < n && x < 248) s += abc[x % 31]; });
  }
  return s;
}
function setPw_(r, pw, temp) { r[C.salt] = Utilities.getUuid(); r[C.hash] = hash_(pw, r[C.salt]); r[C.ver] = String(Number(r[C.ver]) + 1); r[C.temp] = temp; }
function token_(id, ver) { const p = id + '.' + ver + '.' + (Date.now() + 6 * 3600 * 1000); return p + '.' + mac_('token|' + p); }
function auth_(t) {
  const a = String(t || '').split('.');
  if (a.length !== 4 || mac_('token|' + a.slice(0, 3).join('.')) !== a[3] || Number(a[2]) < Date.now()) fail_('다시 로그인해 주세요.', 'AUTH');
  if (a[0] === 'admin') {
    if (String(JSON.parse(PropertiesService.getScriptProperties().getProperty('ADMIN')).ver) !== a[1]) fail_('다시 로그인해 주세요.', 'AUTH');
    return { id: 'admin' };
  }
  const r = rows_().filter(function (x) { return x[C.id] === a[0]; })[0];
  if (!r || r[C.ver] !== a[1]) fail_('다시 로그인해 주세요.', 'AUTH');
  return { id: r[C.id], row: r };
}
function guard_(k) { if (Number(CacheService.getScriptCache().get(k) || 0) >= 5) fail_('비밀번호를 5번 틀렸습니다. 10분 뒤에 다시 해 주세요.'); }
function miss_(k) { const c = CacheService.getScriptCache(); c.put(k, String(Number(c.get(k) || 0) + 1), 600); fail_('이름이나 비밀번호가 맞지 않습니다.'); }
function fail_(m, code) { const e = new Error(m); e.user = true; e.code = code || ''; throw e; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
