(function () {
  'use strict';

  var STUDY = window.STUDY;
  var QR = window.STUDY_QR || { subjects: [], subjectById: {} };
  var subjectById = STUDY.subjectById;
  var chapterById = STUDY.chapterById;
  var questionById = STUDY.questionById;
  var kpById = STUDY.kpById;

  var STORE_KEY = 'moyu.study.v1';
  var app = document.getElementById('app');
  var phoneScreen = document.getElementById('phoneScreen');
  var phoneContent = document.getElementById('phoneContent');
  var tabbar = document.getElementById('tabbar');
  var sheetLayer = document.getElementById('sheetLayer');
  var sheetPanel = document.getElementById('sheetPanel');
  var toastEl = document.getElementById('toast');

  /* ── Icons ─────────────────────────────────────────────── */
  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    bookmark: '<path d="M6.5 4h11v16.5l-5.5-4-5.5 4z"/>',
    upload: '<path d="M12 16V5"/><path d="m7.5 9.5 4.5-4.5 4.5 4.5"/><path d="M5 19h14"/>',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.5" cy="10" r="1.6"/><path d="m4 17 4.5-4.5 3.5 3.5 3-3L20 17"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="m6.5 7 .9 12.2h9.2L17.5 7"/><path d="M10 11v5M14 11v5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    flag: '<path d="M6 21V4"/><path d="M6 5h11l-2 4 2 4H6"/>',
    sparkle: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5 19.3 18l2.2.8-2.2.8-.8 2.4-.8-2.4-2.2-.8 2.2-.8z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/><path d="M8 7.5h7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6v.2"/>',
    alert: '<path d="M12 3.5 2.8 19.5h18.4L12 3.5Z"/><path d="M12 10v4.5"/><path d="M12 17.3v.2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21"/>',
    scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8"/><path d="M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8"/><path d="M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16"/><path d="M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M7 12h10"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h1.5M18.5 14H20"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.35-5.65"/><path d="M20 4.5V9h-4.5"/>',
    edit: '<path d="M4 20h4l10.5-10.5-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h4"/>',
    home: '<path d="M3 10.8 12 3l9 7.8"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/>',
    play: '<path d="M7 4.5v15l12-7.5-12-7.5Z"/>'
  };

  var TYPE_META = {
    single: { name: '单项选择题', short: '单选', hint: '' },
    multi: { name: '多项选择题', short: '多选', hint: '多选题：选出所有正确选项，少选、多选、错选均不得分。' },
    judge: { name: '判断题', short: '判断', hint: '' }
  };
  var TAB_OF = { home: 'home', library: 'library', subject: 'library', reader: 'library', builder: 'builder', papers: 'papers', wrong: 'wrong' };
  var WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  function ic(name, size) {
    return '<svg class="od-icon" style="--od-icon-size:' + (size || 20) + 'px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function letter(i) { return String.fromCharCode(65 + i); }
  function uid(prefix) { return (prefix || 'id') + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }
  function uniq(arr) {
    var out = [];
    arr.forEach(function (v) { if (out.indexOf(v) < 0) out.push(v); });
    return out;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ── Dates ─────────────────────────────────────────────── */
  function fmtDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function parseDate(str) {
    var p = String(str || '').split('-');
    return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1);
  }
  function startOfToday() {
    var n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }
  function todayStr() { return fmtDate(new Date()); }
  function defaultExamDate() {
    var d = new Date();
    d.setDate(d.getDate() + 24);
    return fmtDate(d);
  }
  function daysUntil(dateStr) {
    var target = parseDate(dateStr);
    return Math.round((target - startOfToday()) / 86400000);
  }
  function mdLabel(dateStr) {
    var d = parseDate(dateStr);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }
  function sameDay(ts) {
    if (!ts) return false;
    return fmtDate(new Date(ts)) === todayStr();
  }
  function fmtWhen(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    var diff = Date.now() - ts;
    if (diff < 60000 && diff >= 0) return '刚刚';
    if (sameDay(ts)) return '今天 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var y = new Date(); y.setDate(y.getDate() - 1);
    if (fmtDate(d) === fmtDate(y)) return '昨天 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }
  function relTime(ts) {
    var diff = Date.now() - ts;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
    return fmtWhen(ts);
  }
  function fmtClock(sec) {
    sec = Math.max(0, sec);
    return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60);
  }
  function fmtUsed(sec) {
    sec = Math.max(1, Math.round(sec));
    if (sec < 60) return sec + ' 秒';
    return Math.floor(sec / 60) + ' 分 ' + pad2(sec % 60) + ' 秒';
  }

  /* ── Storage ───────────────────────────────────────────── */
  var storage = (function () {
    try {
      var k = '__moyu_probe__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return window.localStorage;
    } catch (e) { return null; }
  })();

  function defaultBuilder(subjectId) {
    return {
      step: 1,
      subjectId: subjectId || STUDY.subjects[0].id,
      title: '',
      images: [],
      points: [],
      analyzing: null,
      settings: { single: 4, multi: 2, judge: 2, difficulty: 'all', duration: 25 }
    };
  }
  function defaultState() {
    return {
      examDate: defaultExamDate(),
      favorites: [],
      mastery: {},
      recent: [],
      papers: [],
      wrong: {},
      added: [],
      builder: defaultBuilder(),
      ui: { query: '', filter: 'all' }
    };
  }

  function mergeQrBook(id) {
    if (subjectById[id] || !QR.subjectById || !QR.subjectById[id]) return false;
    var src = QR.subjectById[id];
    var q = src.qr;
    var subject = {
      id: src.id,
      name: src.name,
      short: src.short,
      code: src.code,
      tone: src.tone,
      desc: src.desc,
      qr: q ? { code: q.code, payload: q.payload, image: q.image } : null,
      chapterIds: src.chapterIds.slice(),
      kpCount: src.kpCount,
      questionCount: src.questionCount
    };
    STUDY.subjects.push(subject);
    subjectById[subject.id] = subject;
    subject.chapterIds.forEach(function (cid) {
      var c = QR.chapterById[cid];
      var chapter = {
        id: c.id,
        subjectId: c.subjectId,
        title: c.title,
        intro: c.intro,
        kpIds: c.kpIds.slice(),
        questionIds: c.questionIds.slice()
      };
      STUDY.chapters.push(chapter);
      chapterById[chapter.id] = chapter;
      chapter.kpIds.forEach(function (kid) {
        var kp = QR.kpById[kid];
        STUDY.kps.push(kp);
        kpById[kp.id] = kp;
      });
      chapter.questionIds.forEach(function (qid) {
        var question = QR.questionById[qid];
        STUDY.questions.push(question);
        questionById[question.id] = question;
      });
    });
    STUDY.totals.subjects = STUDY.subjects.length;
    STUDY.totals.chapters = STUDY.chapters.length;
    STUDY.totals.kps = STUDY.kps.length;
    STUDY.totals.questions = STUDY.questions.length;
    return true;
  }

  function readAddedIds() {
    if (!storage) return [];
    try {
      var raw = storage.getItem(STORE_KEY);
      if (!raw) return [];
      var p = JSON.parse(raw);
      if (!p || !Array.isArray(p.added)) return [];
      return uniq(p.added.filter(function (id) { return !!QR.subjectById[id]; }));
    } catch (e) { return []; }
  }
  readAddedIds().forEach(function (id) { mergeQrBook(id); });

  function sanitizePaper(p) {
    if (!p || typeof p !== 'object' || !subjectById[p.subjectId]) return null;
    var qids = Array.isArray(p.questionIds) ? p.questionIds.filter(function (id) { return !!questionById[id]; }) : [];
    if (!qids.length) return null;
    var dur = parseInt(p.duration, 10);
    if (isNaN(dur) || dur < 1 || dur > 180) dur = 25;
    var status = ['ready', 'in_progress', 'completed'].indexOf(p.status) >= 0 ? p.status : 'ready';
    var out = {
      id: (typeof p.id === 'string' && p.id) ? p.id : uid('p'),
      title: (typeof p.title === 'string' && p.title) ? p.title : '复习试卷',
      subjectId: p.subjectId,
      questionIds: qids,
      duration: dur,
      points: Array.isArray(p.points) ? p.points.filter(function (x) { return x && typeof x.text === 'string'; }).map(function (x) {
        return { text: x.text, chapterId: chapterById[x.chapterId] ? x.chapterId : null };
      }) : [],
      settings: (p.settings && typeof p.settings === 'object') ? p.settings : {},
      source: p.source || 'builder',
      createdAt: +p.createdAt || Date.now(),
      status: status,
      answers: {},
      flags: {},
      current: Math.max(0, Math.min(qids.length - 1, parseInt(p.current, 10) || 0)),
      startedAt: +p.startedAt || null,
      deadline: +p.deadline || null,
      submittedAt: +p.submittedAt || null,
      result: null
    };
    if (p.answers && typeof p.answers === 'object') {
      qids.forEach(function (qid) {
        var a = p.answers[qid];
        if (!Array.isArray(a)) return;
        var q = questionById[qid];
        var clean = a.filter(function (i) { return typeof i === 'number' && i >= 0 && i < q.options.length; });
        clean = uniq(clean).sort(function (x, y) { return x - y; });
        if (clean.length) out.answers[qid] = clean;
      });
    }
    if (p.flags && typeof p.flags === 'object') {
      qids.forEach(function (qid) { if (p.flags[qid]) out.flags[qid] = true; });
    }
    if (status === 'completed' && p.result && typeof p.result === 'object') {
      var rc = Math.max(0, Math.min(qids.length, parseInt(p.result.correct, 10) || 0));
      out.status = 'completed';
      out.result = {
        correct: rc,
        total: qids.length,
        wrongCount: qids.length - rc,
        score: Math.round(rc / qids.length * 100),
        timeUsed: Math.max(1, parseInt(p.result.timeUsed, 10) || 1)
      };
    } else if (status === 'completed') {
      out.status = 'in_progress';
    }
    return out;
  }

  function loadState() {
    var base = defaultState();
    if (!storage) return base;
    try {
      var raw = storage.getItem(STORE_KEY);
      if (!raw) return base;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return base;
      if (typeof p.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.examDate)) base.examDate = p.examDate;
      if (Array.isArray(p.favorites)) base.favorites = uniq(p.favorites.filter(function (id) { return !!chapterById[id]; }));
      if (p.mastery && typeof p.mastery === 'object') {
        Object.keys(p.mastery).forEach(function (k) {
          if (chapterById[k] && (p.mastery[k] === 'learning' || p.mastery[k] === 'mastered')) base.mastery[k] = p.mastery[k];
        });
      }
      if (Array.isArray(p.recent)) {
        base.recent = p.recent.filter(function (r) { return r && typeof r === 'object' && typeof r.text === 'string'; }).slice(0, 12);
      }
      if (Array.isArray(p.added)) {
        base.added = uniq(p.added.filter(function (id) { return typeof id === 'string' && !!subjectById[id]; }));
      }
      if (Array.isArray(p.papers)) {
        base.papers = p.papers.map(sanitizePaper).filter(Boolean);
      }
      if (p.wrong && typeof p.wrong === 'object') {
        Object.keys(p.wrong).forEach(function (k) {
          if (!questionById[k] || !p.wrong[k]) return;
          var w = p.wrong[k];
          base.wrong[k] = {
            questionId: k,
            count: Math.max(1, parseInt(w.count, 10) || 1),
            last: +w.last || Date.now(),
            lastSel: Array.isArray(w.lastSel) ? w.lastSel.filter(function (i) { return typeof i === 'number'; }) : []
          };
        });
      }
      if (p.builder && typeof p.builder === 'object') {
        var pb = p.builder, db = base.builder;
        if (subjectById[pb.subjectId]) db.subjectId = pb.subjectId;
        if (typeof pb.title === 'string') db.title = pb.title.slice(0, 60);
        var subj = subjectById[db.subjectId];
        if (Array.isArray(pb.points)) {
          db.points = pb.points.filter(function (x) { return x && typeof x === 'object'; }).slice(0, 30).map(function (x, i) {
            var cid = (chapterById[x.chapterId] && chapterById[x.chapterId].subjectId === subj.id) ? x.chapterId : subj.chapterIds[i % subj.chapterIds.length];
            var kid = (x.kpId && kpById[x.kpId] && kpById[x.kpId].chapterId === cid) ? x.kpId : null;
            return {
              id: (typeof x.id === 'string' && x.id) ? x.id : uid('pt'),
              text: typeof x.text === 'string' ? x.text : '',
              include: x.include !== false,
              chapterId: cid,
              kpId: kid
            };
          });
        }
        if (pb.settings && typeof pb.settings === 'object') {
          var s = pb.settings;
          ['single', 'multi', 'judge'].forEach(function (k) {
            var v = parseInt(s[k], 10);
            if (!isNaN(v)) db.settings[k] = Math.max(0, Math.min(20, v));
          });
          if (['all', 'basic', 'advanced'].indexOf(s.difficulty) >= 0) db.settings.difficulty = s.difficulty;
          var dd = parseInt(s.duration, 10);
          if ([15, 25, 40, 60].indexOf(dd) >= 0) db.settings.duration = dd;
        }
        var st = parseInt(pb.step, 10);
        if ([1, 2, 3].indexOf(st) < 0) st = 1;
        if (st >= 2 && !db.points.length) st = 1;
        if (st === 3 && !db.points.some(function (x) { return x.include; })) st = 2;
        db.step = st;
        db.images = [];
        db.analyzing = null;
      }
    } catch (e) { /* ignore corrupted storage */ }
    return base;
  }

  var state = loadState();
  var view = { name: 'home', id: null, kpId: null };
  var sheet = null;
  var saveTimer = null;
  var sheetHideTimer = null;
  var toastTimerHide = null;
  var toastTimerEnd = null;
  var examTimer = null;
  var analysisTimer = null;
  var analysisStart = 0;
  var ANALYSIS_MS = 2600;

  function persistable() {
    var b = state.builder;
    return {
      v: 1,
      examDate: state.examDate,
      favorites: state.favorites,
      mastery: state.mastery,
      recent: state.recent,
      added: state.added,
      papers: state.papers,
      wrong: state.wrong,
      builder: { step: b.step, subjectId: b.subjectId, title: b.title, points: b.points, settings: b.settings }
    };
  }
  function saveNow() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (!storage) return;
    try { storage.setItem(STORE_KEY, JSON.stringify(persistable())); } catch (e) { /* quota or private mode */ }
  }
  function scheduleSave() {
    if (saveTimer) return;
    saveTimer = setTimeout(function () { saveTimer = null; saveNow(); }, 160);
  }

  /* ── Toast & sheet ─────────────────────────────────────── */
  function toast(msg) {
    if (!toastEl) return;
    clearTimeout(toastTimerHide);
    clearTimeout(toastTimerEnd);
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastEl.classList.add('is-open');
    toastTimerHide = setTimeout(function () {
      toastEl.classList.remove('is-open');
      toastTimerEnd = setTimeout(function () { toastEl.hidden = true; }, 240);
    }, 2100);
  }

  function openSheet(kind, payload) {
    clearTimeout(sheetHideTimer);
    sheet = { kind: kind };
    if (payload) Object.keys(payload).forEach(function (k) { sheet[k] = payload[k]; });
    var html = sheetHTML(sheet);
    if (!html) { sheet = null; return; }
    sheetPanel.innerHTML = html;
    sheetLayer.hidden = false;
    void sheetLayer.offsetWidth;
    sheetLayer.classList.add('is-open');
    setTimeout(function () {
      if (sheet) { try { sheetPanel.focus({ preventScroll: true }); } catch (e) { sheetPanel.focus(); } }
    }, 30);
  }

  function closeSheet(immediate) {
    clearTimeout(sheetHideTimer);
    sheet = null;
    if (!sheetLayer) return;
    sheetLayer.classList.remove('is-open');
    if (immediate) {
      sheetLayer.hidden = true;
    } else {
      sheetHideTimer = setTimeout(function () { sheetLayer.hidden = true; }, 300);
    }
  }

  /* ── Progress helpers ──────────────────────────────────── */
  function chapterProgress(id) {
    var m = state.mastery[id];
    return m === 'mastered' ? 1 : m === 'learning' ? 0.5 : 0;
  }
  function subjectPct(s) {
    if (!s.chapterIds.length) return 0;
    var sum = 0;
    s.chapterIds.forEach(function (cid) { sum += chapterProgress(cid); });
    return Math.round(sum / s.chapterIds.length * 100);
  }
  function overallPct() {
    if (!STUDY.chapters.length) return 0;
    var sum = 0;
    STUDY.chapters.forEach(function (ch) { sum += chapterProgress(ch.id); });
    return Math.round(sum / STUDY.chapters.length * 100);
  }
  function statusLabel(st) {
    return st === 'mastered' ? '已掌握' : st === 'learning' ? '学习中' : '未开始';
  }
  function getPaper(id) {
    for (var i = 0; i < state.papers.length; i++) if (state.papers[i].id === id) return state.papers[i];
    return null;
  }
  function findPoint(id) {
    var pts = state.builder.points;
    for (var i = 0; i < pts.length; i++) if (pts[i].id === id) return pts[i];
    return null;
  }
  function pushRecent(entry) {
    entry.ts = Date.now();
    var list = state.recent;
    var key = entry.dedupe;
    if (key) {
      var idx = -1;
      for (var i = 0; i < list.length; i++) if (list[i].dedupe === key) { idx = i; break; }
      if (idx >= 0) list.splice(idx, 1);
    }
    list.unshift(entry);
    if (list.length > 12) list.length = 12;
    scheduleSave();
  }

  /* ── Shared HTML pieces ────────────────────────────────── */
  function bookCover(s, cls) {
    return '<div class="book-cover ' + (cls || '') + '" data-tone="' + s.tone + '" aria-hidden="true">' +
      '<span class="cover-code">' + esc(s.code) + '</span>' +
      '<span class="cover-glyph">' + esc(s.short.charAt(0)) + '</span>' +
      '<span class="cover-title">' + esc(s.short) + '</span>' +
      '<span class="cover-sub">墨屿 · 复习讲义</span>' +
      '</div>';
  }

  function ringMiniHTML(pct) {
    return '<div class="ring-mini" role="img" aria-label="总掌握度 ' + pct + '%">' +
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<circle class="ring-track" cx="18" cy="18" r="15.9154943" stroke-width="3"></circle>' +
      '<circle class="ring-value" cx="18" cy="18" r="15.9154943" stroke-width="3" style="--target:' + (100 - pct).toFixed(2) + '"></circle>' +
      '</svg>' +
      '<span class="ring-mini-copy"><strong>' + pct + '%</strong><span>总掌握度</span></span>' +
      '</div>';
  }

  function navHead(backAction, backId, eyebrow, title, sideHtml, backLabel) {
    return '<div class="nav-head">' +
      '<button type="button" class="icon-btn" data-action="' + backAction + '"' + (backId ? ' data-id="' + backId + '"' : '') + ' aria-label="' + (backLabel || '返回') + '">' + ic('arrowLeft', 20) + '</button>' +
      '<div class="nav-head-copy"><span class="eyebrow">' + eyebrow + '</span><h1>' + title + '</h1></div>' +
      (sideHtml ? '<div class="head-side">' + sideHtml + '</div>' : '') +
      '</div>';
  }

  function stepperHTML(step) {
    var labels = ['上传图片', '核对清单', '配置试卷', '开始答题'];
    return '<ol class="stepper" aria-label="组卷步骤">' + labels.map(function (label, i) {
      var n = i + 1;
      var cls = n < step ? 'is-done' : (n === step ? 'is-active' : '');
      return '<li class="step-item ' + cls + '"><span class="step-bar"></span><span class="step-label"><span class="step-num">' + pad2(n) + '</span>' + label + '</span></li>';
    }).join('') + '</ol>';
  }

  /* ── HOME ──────────────────────────────────────────────── */
  function homeTasks() {
    var paperToday = state.papers.some(function (p) { return sameDay(p.createdAt); });
    var readerToday = state.recent.some(function (r) { return r.type === 'reader' && sameDay(r.ts); });
    var masteredToday = state.recent.some(function (r) { return r.type === 'mastery' && r.mastered && sameDay(r.ts); });
    var examToday = state.recent.some(function (r) { return r.type === 'exam' && sameDay(r.ts); });
    return [
      { icon: 'scan', title: '用重点图片组一份卷', sub: paperToday ? '今日已完成组卷' : '上传 1–3 张重点图片，生成专属试卷', done: paperToday, view: 'builder' },
      { icon: 'book', title: '精读 1 个章节', sub: readerToday ? '今天已留下阅读记录' : '读讲义、看考场提示，留下一条学习记录', done: readerToday, view: 'library' },
      { icon: 'target', title: '掌握 1 个章节', sub: masteredToday ? '今天有章节被你标记为已掌握' : '读完讲义后，把章节标记为「已掌握」', done: masteredToday, view: 'library' },
      { icon: 'flag', title: '完成 1 次限时自测', sub: examToday ? '今天已完成一次交卷' : '交卷后自动判分，错题会进入错题本', done: examToday, view: 'papers' }
    ];
  }

  function homeHTML() {
    var now = new Date();
    var h = now.getHours();
    var greet = h < 5 ? '夜深了' : h < 11 ? '早上好' : h < 13 ? '中午好' : h < 18 ? '下午好' : '晚上好';
    var line = h < 5 ? '早点休息，明天继续' : h < 11 ? '今天也向前一步' : h < 13 ? '歇一会儿，再出发' : h < 18 ? '把重点再收拢一点' : '把今天学扎实';
    var dateText = (now.getMonth() + 1) + '月' + now.getDate() + '日';
    var pct = overallPct();

    var rawDays = daysUntil(state.examDate);
    var days = Math.max(0, rawDays);
    var unit = rawDays > 0 ? ('天后 · ' + mdLabel(state.examDate)) : rawDays === 0 ? '天 · 今天就是考试日' : '天 · 考试日已过';
    var examWeekday = WEEKDAYS[parseDate(state.examDate).getDay()];

    var html = '';
    html += '<div class="screen">';

    html += '<header class="home-head"><div><span class="eyebrow">' + dateText + ' · ' + WEEKDAYS[now.getDay()] + '</span><h1>' + greet + '，<em>' + line + '</em></h1></div></header>';

    html += '<section class="countdown-card glass shine" aria-label="考试倒计时">' +
      '<svg class="countdown-orbit" viewBox="0 0 178 178" fill="none" aria-hidden="true">' +
      '<circle cx="89" cy="89" r="72" stroke="currentColor" stroke-width="1" opacity=".35"/>' +
      '<circle cx="89" cy="89" r="52" stroke="currentColor" stroke-width="1" stroke-dasharray="3 7" opacity=".55"/>' +
      '<circle cx="89" cy="89" r="30" stroke="currentColor" stroke-width="1" opacity=".3"/>' +
      '<circle cx="139" cy="41" r="3" fill="currentColor"/>' +
      '</svg>' +
      '<div class="countdown-copy">' +
      '<span class="eyebrow">距离期末考试</span>' +
      '<div class="countdown-num"><strong>' + days + '</strong><span>' + unit + '</span></div>' +
      '<p class="countdown-sub">' + mdLabel(state.examDate) + ' ' + examWeekday + ' · 共 ' + STUDY.totals.subjects + ' 门科目<br>' +
      '<button type="button" class="link-btn" data-action="open-exam-date">调整考试日期</button></p>' +
      '</div>' + ringMiniHTML(pct) + '</section>';

    var tasks = homeTasks();
    var doneCount = tasks.filter(function (t) { return t.done; }).length;
    html += '<section class="section"><div class="section-head"><h2>今日任务</h2><span class="section-meta">' + doneCount + ' / ' + tasks.length + ' 已完成</span></div><div class="task-list">' +
      tasks.map(function (t) {
        return '<button type="button" class="task-row ' + (t.done ? 'is-done' : '') + '" data-action="nav" data-view="' + t.view + '">' +
          '<span class="task-icon">' + ic(t.icon, 19) + '</span>' +
          '<span class="task-copy"><span class="task-title">' + t.title + '</span><span class="task-sub">' + t.sub + '</span></span>' +
          '<span class="task-state">' + ic('check', 15) + '</span>' +
          '</button>';
      }).join('') + '</div></section>';

    var contCh = STUDY.chapters[0];
    var contLabel = '从这里开始';
    for (var i = 0; i < state.recent.length; i++) {
      var r = state.recent[i];
      if (r.type === 'reader' && chapterById[r.chapterId]) { contCh = chapterById[r.chapterId]; contLabel = '继续学习'; break; }
    }
    var contSubj = subjectById[contCh.subjectId];
    var contIdx = contSubj.chapterIds.indexOf(contCh.id);
    var contSt = state.mastery[contCh.id] || 'new';
    html += '<section class="section"><div class="section-head"><h2>接着上次</h2><span class="section-meta">' + esc(contSubj.short) + '</span></div>' +
      '<article class="continue-card glass shine" data-tone="' + contSubj.tone + '">' +
      '<div class="continue-top">' +
      '<div class="continue-cover">' + bookCover(contSubj, 'sm') + '</div>' +
      '<div class="continue-info"><span class="overline">' + contLabel + '</span><h3>' + esc(contCh.title) + '</h3><p>' + esc(contCh.intro) + '</p></div>' +
      '</div>' +
      '<div class="continue-foot">' +
      '<div class="continue-meta"><strong>第 ' + (contIdx + 1) + ' 章 · ' + statusLabel(contSt) + '</strong><span>' + contCh.kpIds.length + ' 个知识点 · ' + contCh.questionIds.length + ' 道例题</span></div>' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="open-reader" data-id="' + contCh.id + '">' + (contSt === 'new' ? '开始阅读' : '继续阅读') + ic('arrowRight', 16) + '</button>' +
      '</div></article></section>';

    html += '<section class="section"><div class="section-head"><h2>学科进度</h2><span class="section-meta">' + STUDY.totals.subjects + ' 门学科</span></div><div class="subject-rail od-rail" role="group" aria-label="学科进度">' +
      STUDY.subjects.map(function (s) {
        var sp = subjectPct(s);
        return '<button type="button" class="subject-mini glass shine" data-tone="' + s.tone + '" data-action="open-subject" data-id="' + s.id + '">' +
          '<span class="sm-top"><span class="sm-code">' + esc(s.code) + '</span><span class="sm-dot"></span></span>' +
          '<span class="sm-name">' + esc(s.short) + '</span>' +
          '<span class="sm-pct">掌握度 ' + sp + '%</span>' +
          '<span class="sm-bar"><i style="--v:' + (sp / 100).toFixed(2) + '"></i></span>' +
          '</button>';
      }).join('') + '</div></section>';

    html += '<section class="section"><div class="section-head"><h2>最近记录</h2></div>';
    if (!state.recent.length) {
      html += '<div class="recent-row"><span class="recent-dot"></span><span class="recent-copy"><span class="recent-title">还没有学习记录</span><span class="recent-time">从阅读一个章节或生成一份试卷开始吧</span></span></div>';
    } else {
      html += '<div class="recent-list">' + state.recent.slice(0, 5).map(function (r) {
        return '<div class="recent-row"><span class="recent-dot"></span><span class="recent-copy"><span class="recent-title">' + esc(r.text) + '</span><span class="recent-time">' + esc(r.sub || '') + (r.sub ? ' · ' : '') + relTime(r.ts) + '</span></span></div>';
      }).join('') + '</div>';
    }
    html += '</section>';

    html += '<div class="home-end"></div></div>';
    return html;
  }

  /* ── LIBRARY ───────────────────────────────────────────── */
  function searchLibrary(q) {
    var tokens = q.toLowerCase().replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    if (!tokens.length) return { groups: [], total: 0 };
    function hit(hay) {
      hay = hay.toLowerCase();
      for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) < 0) return false;
      return true;
    }
    var groups = [], total = 0;
    STUDY.subjects.forEach(function (s) {
      var rows = [];
      if (hit(s.name + ' ' + s.short + ' ' + s.code + ' ' + s.desc)) {
        rows.push({ kind: '学科', action: 'open-subject', id: s.id, title: s.name, snippet: s.desc });
      }
      var chs = s.chapterIds.map(function (id) { return chapterById[id]; });
      var chN = 0, kpN = 0, qN = 0;
      chs.forEach(function (ch) {
        if (chN >= 2) return;
        if (hit(ch.title + ' ' + ch.intro + ' ' + s.name)) {
          rows.push({ kind: '章节', action: 'open-reader', id: ch.id, title: ch.title, snippet: ch.intro });
          chN++;
        }
      });
      chs.forEach(function (ch) {
        ch.kpIds.forEach(function (kid) {
          if (kpN >= 4) return;
          var kp = kpById[kid];
          if (hit(kp.title + ' ' + kp.body + ' ' + kp.exam + ' ' + ch.title)) {
            rows.push({ kind: '知识点', action: 'open-kp', id: kp.id, title: kp.title, snippet: kp.body });
            kpN++;
          }
        });
      });
      chs.forEach(function (ch) {
        ch.questionIds.forEach(function (qid) {
          if (qN >= 2) return;
          var q = questionById[qid];
          if (hit(q.stem + ' ' + q.options.join(' ') + ' ' + q.explanation)) {
            rows.push({ kind: '题目', action: 'open-question', id: q.id, title: q.stem.length > 28 ? q.stem.slice(0, 28) + '…' : q.stem, snippet: q.explanation });
            qN++;
          }
        });
      });
      if (rows.length) { groups.push({ subject: s, rows: rows }); total += rows.length; }
    });
    return { groups: groups, total: total };
  }

  function subjectRowHTML(s, rows) {
    var pct = subjectPct(s);
    var html = '<section class="subject-row glass shine" data-tone="' + s.tone + '">' +
      '<div class="subject-row-main">' +
      '<div class="subject-row-cover">' + bookCover(s, 'sm') + '</div>' +
      '<div class="subject-row-info"><span class="eyebrow">' + esc(s.code) + ' · ' + s.chapterIds.length + ' 章</span><h3>' + esc(s.name) + '</h3><p>' + esc(s.desc) + '</p>' +
      '<div class="subject-row-meta"><span>' + s.kpCount + ' 个知识点</span><span>' + s.questionCount + ' 道例题</span><span>掌握度 ' + pct + '%</span></div></div>' +
      '<button type="button" class="icon-btn" data-action="open-subject" data-id="' + s.id + '" aria-label="打开' + esc(s.name) + '">' + ic('chevronRight', 18) + '</button>' +
      '</div>';
    if (rows && rows.length) {
      html += '<div class="match-list">' + rows.map(function (r) {
        return '<button type="button" class="match-row" data-action="' + r.action + '" data-id="' + r.id + '">' +
          '<span class="match-kind">' + r.kind + '</span>' +
          '<span class="match-copy"><strong>' + esc(r.title) + '</strong><span>' + esc(r.snippet) + '</span></span>' +
          ic('chevronRight', 16) +
          '</button>';
      }).join('') + '</div>';
    }
    html += '</section>';
    return html;
  }

  function libResultsHTML() {
    var q = state.ui.query.trim();
    if (q) {
      var res = searchLibrary(q);
      if (!res.total) {
        return '<div class="empty-state" style="margin-top:16px"><span class="empty-icon">' + ic('search', 24) + '</span><h3>没有找到相关内容</h3><p>换个更短的关键词试试，例如「极限」「矩阵」「边际」。</p><button type="button" class="btn btn-secondary" data-action="lib-clear">清空搜索</button></div>';
      }
      var html = '<div class="library-meta-row"><span>找到 <strong>' + res.total + '</strong> 条相关内容</span><span>关键词「' + esc(q) + '」</span></div>';
      html += res.groups.map(function (g) { return subjectRowHTML(g.subject, g.rows); }).join('');
      return html;
    }
    if (state.ui.filter !== 'all' && subjectById[state.ui.filter]) {
      var s = subjectById[state.ui.filter];
      var rows = s.chapterIds.map(function (cid) {
        var ch = chapterById[cid];
        var idx = s.chapterIds.indexOf(cid);
        return { action: 'open-reader', id: ch.id, title: '第 ' + (idx + 1) + ' 章 · ' + ch.title, snippet: ch.intro };
      });
      return '<div class="library-meta-row"><span><strong>' + esc(s.name) + '</strong> · 章节目录</span><span>' + s.chapterIds.length + ' 章 · ' + s.kpCount + ' 个知识点</span></div>' +
        '<section class="subject-row glass shine" data-tone="' + s.tone + '">' +
        '<div class="subject-row-main"><div class="subject-row-cover">' + bookCover(s, 'sm') + '</div>' +
        '<div class="subject-row-info"><span class="eyebrow">' + esc(s.code) + ' · ' + s.chapterIds.length + ' 章</span><h3>' + esc(s.name) + '</h3><p>' + esc(s.desc) + '</p>' +
        '<div class="subject-row-meta"><span>' + s.kpCount + ' 个知识点</span><span>' + s.questionCount + ' 道例题</span><span>掌握度 ' + subjectPct(s) + '%</span></div></div>' +
        '<button type="button" class="icon-btn" data-action="open-subject" data-id="' + s.id + '" aria-label="打开' + esc(s.name) + '详情">' + ic('chevronRight', 18) + '</button></div>' +
        '<div class="match-list">' + rows.map(function (r) {
          return '<button type="button" class="match-row" data-action="' + r.action + '" data-id="' + r.id + '">' +
            '<span class="match-kind">章节</span><span class="match-copy"><strong>' + esc(r.title) + '</strong><span>' + esc(r.snippet) + '</span></span>' + ic('chevronRight', 16) + '</button>';
        }).join('') + '</div></section>';
    }
    var grid = STUDY.subjects.map(function (s) {
      var pct = subjectPct(s);
      return '<article class="book-card"><button type="button" class="book-card-btn" data-action="open-subject" data-id="' + s.id + '">' +
        bookCover(s) +
        '<span class="book-card-info">' +
        '<span class="book-card-head"><span class="book-card-name">' + esc(s.name) + '</span><span class="book-card-code">' + esc(s.code) + '</span></span>' +
        '<span class="book-card-desc">' + esc(s.desc) + '</span>' +
        '<span class="book-card-progress"><span class="progress-track"><span class="progress-fill" style="--v:' + (pct / 100).toFixed(2) + '"></span></span><span>' + pct + '%</span></span>' +
        '</span></button></article>';
    }).join('');
    return '<div class="library-meta-row"><span>共 <strong>' + STUDY.totals.subjects + '</strong> 门学科 · <strong>' + STUDY.totals.chapters + '</strong> 章</span><span><strong>' + STUDY.totals.kps + '</strong> 个知识点 · <strong>' + STUDY.totals.questions + '</strong> 道例题</span></div>' +
      '<div class="book-grid">' + grid + '</div>' +
      '<div class="note-strip" style="margin-top:18px">' + ic('info', 15) + '<span>书库说明：内置 ' + (STUDY.subjects.length - QR.subjects.filter(function (b) { return !!subjectById[b.id]; }).length) + ' 门学科的原创复习讲义；点右上角「扫码加书」识别教材二维码即可把更多教材加入书库。全部内容保存在本机，不联网、不上传。</span></div>';
  }

  function libraryHTML() {
    var chips = '<button type="button" class="chip ' + (state.ui.filter === 'all' ? 'is-active' : '') + '" data-action="lib-filter" data-id="all" aria-pressed="' + (state.ui.filter === 'all') + '">全部</button>' +
      STUDY.subjects.map(function (s) {
        var on = state.ui.filter === s.id;
        return '<button type="button" class="chip ' + (on ? 'is-active' : '') + '" data-action="lib-filter" data-id="' + s.id + '" aria-pressed="' + on + '">' + esc(s.short) + '</button>';
      }).join('');
    return '<div class="screen">' +
      '<header class="tab-head"><div><span class="eyebrow">教材库 · ' + STUDY.totals.subjects + ' 门学科 · ' + STUDY.totals.kps + ' 个知识点</span><h1>把厚书读薄</h1><p class="tab-sub">原创复习讲义示例书库：按学科浏览、检索知识点，或上传重点图片直接组卷。</p></div>' +
      '<button type="button" class="btn btn-primary btn-sm qr-add-btn" data-action="open-qr">' + ic('qr', 17) + ' 扫码加书</button></header>' +
      '<div class="search-box">' + ic('search', 19) +
      '<label class="sr-only" for="libSearch">搜索教材库</label>' +
      '<input id="libSearch" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="搜索学科、章节、知识点或题干" data-input="lib-search" value="' + esc(state.ui.query) + '">' +
      '<button type="button" class="search-clear" id="libClear" data-action="lib-clear" aria-label="清空搜索"' + (state.ui.query ? '' : ' hidden') + '>' + ic('x', 17) + '</button>' +
      '</div>' +
      '<div class="filter-rail od-rail" role="group" aria-label="按学科筛选">' + chips + '</div>' +
      '<div id="libResults">' + libResultsHTML() + '</div>' +
      '</div>';
  }

  function updateLibResults() {
    var box = document.getElementById('libResults');
    if (box) box.innerHTML = libResultsHTML();
  }
  function syncLibChips() {
    Array.prototype.forEach.call(app.querySelectorAll('.chip[data-action="lib-filter"]'), function (c) {
      var on = c.getAttribute('data-id') === state.ui.filter;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ── SUBJECT ───────────────────────────────────────────── */
  function subjectHTML() {
    var s = subjectById[view.id];
    var mastered = 0;
    s.chapterIds.forEach(function (cid) { if (state.mastery[cid] === 'mastered') mastered++; });
    var head = navHead('nav', null, '教材库 · ' + esc(s.code), '教材详情', null, '返回教材库');
    var html = '<div class="screen" data-tone="' + s.tone + '">' + head;
    html += '<section class="subject-hero"><div class="subject-hero-cover">' + bookCover(s, 'md') + '</div>' +
      '<div class="subject-hero-info"><span class="eyebrow">' + esc(s.code) + ' · ' + s.chapterIds.length + ' CHAPTERS</span><h2>' + esc(s.name) + '</h2><p>' + esc(s.desc) + '</p></div></section>';
    html += '<div class="stats-strip">' +
      '<div class="stat-box od-stat"><strong>' + s.chapterIds.length + '</strong><span>章节</span></div>' +
      '<div class="stat-box od-stat"><strong>' + s.kpCount + '</strong><span>知识点</span></div>' +
      '<div class="stat-box od-stat"><strong>' + s.questionCount + '</strong><span>例题</span></div>' +
      '</div>';
    html += '<div class="subsection-head"><h2>章节目录</h2><span>已掌握 ' + mastered + ' / ' + s.chapterIds.length + ' 章</span></div>';
    html += '<div class="chapter-list">' + s.chapterIds.map(function (cid, i) {
      var ch = chapterById[cid];
      var st = state.mastery[cid] || 'new';
      var fav = state.favorites.indexOf(cid) >= 0;
      return '<article class="chapter-card glass shine stagger" data-tone="' + s.tone + '" style="--delay:' + (i * 50) + 'ms">' +
        '<div class="chapter-card-top">' +
        '<button type="button" class="chapter-open" data-action="open-reader" data-id="' + ch.id + '">' +
        '<span class="chapter-no">CHAPTER ' + pad2(i + 1) + '</span>' +
        '<span class="chapter-title">' + esc(ch.title) + '</span>' +
        '<span class="chapter-intro">' + esc(ch.intro) + '</span>' +
        '</button>' +
        '<button type="button" class="icon-btn fav-btn ' + (fav ? 'is-on' : '') + '" data-action="toggle-fav" data-id="' + ch.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? '取消收藏' : '收藏') + '「' + esc(ch.title) + '」">' + ic('bookmark', 18) + '</button>' +
        '</div>' +
        '<div class="chapter-card-foot"><span class="chapter-meta">' + ch.kpIds.length + ' 个知识点 · ' + ch.questionIds.length + ' 道例题</span><span class="status-pill" data-state="' + st + '">' + statusLabel(st) + '</span></div>' +
        '</article>';
    }).join('') + '</div>';
    html += '</div>';
    return html;
  }

  /* ── READER ────────────────────────────────────────────── */
  function readerHTML() {
    var ch = chapterById[view.id];
    var s = subjectById[ch.subjectId];
    var idx = s.chapterIds.indexOf(ch.id);
    var st = state.mastery[ch.id] || 'new';
    var fav = state.favorites.indexOf(ch.id) >= 0;
    var favBtn = '<button type="button" class="icon-btn fav-btn ' + (fav ? 'is-on' : '') + '" data-action="toggle-fav" data-id="' + ch.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? '取消收藏' : '收藏') + '本章">' + ic('bookmark', 19) + '</button>';
    var html = '<div class="screen reader-screen" data-tone="' + s.tone + '">';
    html += navHead('open-subject', s.id, esc(s.name) + ' · ' + esc(s.code), '精读讲义', favBtn, '返回' + esc(s.name));
    html += '<header class="reader-hero"><span class="eyebrow">CHAPTER ' + pad2(idx + 1) + ' · ' + esc(s.short) + '</span><h1>' + esc(ch.title) + '</h1><p class="reader-intro">' + esc(ch.intro) + '</p></header>';
    html += '<div class="reader-tools">' +
      '<div class="mastery-group" role="group" aria-label="章节掌握度">' +
      [['new', '未学'], ['learning', '学习中'], ['mastered', '已掌握']].map(function (m) {
        return '<button type="button" class="mastery-btn ' + (st === m[0] ? 'is-on' : '') + '" data-action="set-mastery" data-state="' + m[0] + '" data-id="' + ch.id + '" aria-pressed="' + (st === m[0]) + '">' + m[1] + '</button>';
      }).join('') + '</div>' +
      '<span class="muted" style="font-size:12px">' + ch.kpIds.length + ' 个知识点</span>' +
      '</div>';
    html += '<div class="kp-list">' + ch.kpIds.map(function (kid, i) {
      var kp = kpById[kid];
      return '<article class="kp-card glass shine stagger" data-kp="' + kp.id + '" data-tone="' + s.tone + '" style="--delay:' + (Math.min(i, 6) * 45) + 'ms">' +
        '<div class="kp-head"><span class="kp-num">' + pad2(kp.index + 1) + '</span><h3 class="kp-title">' + esc(kp.title) + '</h3></div>' +
        '<p class="kp-body">' + esc(kp.body) + '</p>' +
        '<div class="exam-tip">' + ic('sparkle', 16) + '<span class="exam-tip-copy"><span class="exam-tip-label">考场提示</span><span class="exam-tip-text">' + esc(kp.exam) + '</span></span></div>' +
        '</article>';
    }).join('') + '</div>';
    html += '<section class="chapter-finish glass shine"><span class="eyebrow">本章自测</span><h2>用 ' + ch.questionIds.length + ' 道题检验一下</h2><p>题目全部来自本章知识点，交卷后立即判分并给出逐题解析；做错的题会自动进入错题本。</p>' +
      '<button type="button" class="btn btn-primary btn-full" data-action="practice-chapter" data-id="' + ch.id + '">' + ic('edit', 18) + ' 开始本章自测</button></section>';
    var prevId = idx > 0 ? s.chapterIds[idx - 1] : null;
    var nextId = idx < s.chapterIds.length - 1 ? s.chapterIds[idx + 1] : null;
    html += '<div class="pager-row">';
    html += prevId ? '<button type="button" class="btn btn-secondary pager-btn" data-action="open-reader" data-id="' + prevId + '"><span class="pager-dir">上一章</span><span class="pager-name">' + esc(chapterById[prevId].title) + '</span></button>' : '<span aria-hidden="true"></span>';
    html += nextId ? '<button type="button" class="btn btn-secondary pager-btn next" data-action="open-reader" data-id="' + nextId + '"><span class="pager-dir">下一章</span><span class="pager-name">' + esc(chapterById[nextId].title) + '</span></button>' : '<span aria-hidden="true"></span>';
    html += '</div>';
    html += '</div>';
    return html;
  }

  /* ── BUILDER ───────────────────────────────────────────── */
  function builderPool(b) {
    var subj = subjectById[b.subjectId];
    if (!subj) return [];
    var linked = uniq(b.points.filter(function (p) { return p.include; }).map(function (p) { return p.chapterId; }).filter(function (cid) {
      return chapterById[cid] && chapterById[cid].subjectId === subj.id;
    }));
    var chapters = linked.length ? linked : subj.chapterIds.slice();
    var pool = STUDY.questions.filter(function (q) { return chapters.indexOf(q.chapterId) >= 0; });
    if (!pool.length) pool = STUDY.questions.filter(function (q) { return q.subjectId === subj.id; });
    return pool;
  }
  function poolCounts(pool, difficulty) {
    var out = { single: 0, multi: 0, judge: 0 };
    pool.forEach(function (q) {
      if (difficulty === 'basic' && q.difficulty !== 1) return;
      if (difficulty === 'advanced' && q.difficulty !== 2) return;
      if (out[q.type] !== undefined) out[q.type]++;
    });
    return out;
  }
  function ensureCounts(b) {
    var av = poolCounts(builderPool(b), b.settings.difficulty);
    ['single', 'multi', 'judge'].forEach(function (k) {
      var v = parseInt(b.settings[k], 10);
      if (isNaN(v) || v < 0) v = 0;
      b.settings[k] = Math.min(v, av[k]);
    });
    return av;
  }
  function defaultPaperTitle(subj) { return subj.short + ' · 重点冲刺卷'; }
  function uniquePaperTitle(base) {
    var t = base, n = 2;
    while (state.papers.some(function (p) { return p.title === t; })) { t = base + '（' + n + '）'; n++; }
    return t;
  }

  function builderStep1HTML() {
    var b = state.builder, imgs = b.images || [];
    if (b.analyzing) {
      var first = imgs[0] || { dataUrl: '', name: '' };
      var steps = ['读取图片内容', '识别重点条目', '匹配教材章节', '整理重点清单'];
      return '<div class="builder-panel glass shine">' +
        '<p class="builder-lead">正在整理你上传的重点图片。解析为 <strong>本地模拟流程</strong>，图片只在当前设备读取与展示，不会上传。</p>' +
        '<div class="analysis-box" id="analysisBox">' +
        '<div class="scan-stage">' + (first.dataUrl ? '<img class="od-media" src="' + first.dataUrl + '" alt="' + esc(first.name) + ' 预览">' : '') + '<span class="scan-beam"></span></div>' +
        '<div class="analysis-steps">' + steps.map(function (s, i) {
          return '<div class="analysis-step" data-analysis-step="' + i + '"><span class="step-dot"></span><span>' + s + '</span></div>';
        }).join('') + '</div>' +
        '<div class="analysis-status-row"><span>正在模拟解析，不会上传图片</span><span id="analysisPct">0%</span></div>' +
        '<span class="progress-track"><span class="progress-fill" id="analysisBar" style="--v:0"></span></span>' +
        '</div>' +
        '<div class="builder-actions"><button type="button" class="btn btn-secondary btn-full" data-action="cancel-analysis">取消解析</button></div>' +
        '</div>';
    }
    var html = '<div class="builder-panel glass shine">';
    html += '<p class="builder-lead">上传老师的 <strong>重点提示、板书或复习提纲</strong> 图片，我们会把它整理成一份可编辑的重点清单，作为组卷依据。</p>';
    html += '<div class="field-block"><div class="field-label">上传重点图片 <span class="field-hint">最多 6 张 · 单张 ≤ 5MB</span></div>';
    html += '<input type="file" class="file-input" id="fileInput" accept="image/*" multiple data-change="files" tabindex="-1" aria-hidden="true">';
    html += '<button type="button" class="upload-zone" id="uploadZone" data-action="pick-images">' +
      '<span class="upload-icon">' + ic('upload', 24) + '</span>' +
      '<span class="upload-title">点击选择，或把图片拖到这里</span>' +
      '<span class="upload-sub">支持 JPG / PNG / WEBP · 图片仅在本机读取</span>' +
      '</button>';
    if (imgs.length) {
      html += '<div class="preview-list-label"><strong>已选 ' + imgs.length + ' 张图片</strong><span>点右上角 × 可移除</span></div>';
      html += '<div class="preview-grid">' + imgs.map(function (img) {
        return '<div class="preview-item">' +
          '<img class="od-media" src="' + img.dataUrl + '" alt="' + esc(img.name) + '">' +
          '<button type="button" class="preview-remove" data-action="remove-image" data-id="' + img.id + '" aria-label="移除 ' + esc(img.name) + '"><span>' + ic('x', 14) + '</span></button>' +
          '<span class="preview-name">' + esc(img.name) + '</span>' +
          '</div>';
      }).join('') + '</div>';
    }
    html += '</div>';
    html += '<div class="note-strip">' + ic('info', 15) + '<span>解析为本地模拟：会按图片数量从当前学科中抽取知识点生成示例清单，不调用真实识图服务；图片会真实读取并在上方预览，清单生成后可逐条修改。</span></div>';
    html += '<div class="builder-actions">' +
      (imgs.length ? '<button type="button" class="btn btn-secondary" data-action="clear-images">清空</button>' : '') +
      '<button type="button" class="btn btn-primary" data-action="analyze-images"' + (imgs.length ? '' : ' disabled') + '>' + ic('scan', 18) + ' 开始解析</button>' +
      '</div>';
    html += '</div>';
    return html;
  }

  function pointCardHTML(p, i, subj) {
    var opts = subj.chapterIds.map(function (cid) {
      return '<option value="' + cid + '"' + (cid === p.chapterId ? ' selected' : '') + '>' + esc(chapterById[cid].title) + '</option>';
    }).join('');
    return '<div class="point-card ' + (p.include ? '' : 'is-off') + '" data-tone="' + subj.tone + '">' +
      '<div class="point-top">' +
      '<label class="point-include"><input type="checkbox" class="check-input" data-change="point-include" data-id="' + p.id + '"' + (p.include ? ' checked' : '') + '>纳入组卷</label>' +
      '<span class="point-index">' + pad2(i + 1) + '</span>' +
      '<button type="button" class="point-del" data-action="delete-point" data-id="' + p.id + '" aria-label="删除第 ' + (i + 1) + ' 条重点">' + ic('trash', 17) + '</button>' +
      '</div>' +
      '<textarea class="point-textarea" data-input="point-text" data-id="' + p.id + '" rows="3" placeholder="写下一句重点提示…" aria-label="第 ' + (i + 1) + ' 条重点内容">' + esc(p.text) + '</textarea>' +
      '<div class="point-link-row"><label class="point-link-label" for="ptch-' + p.id + '">关联章节</label>' +
      '<select class="point-select" id="ptch-' + p.id + '" data-change="point-chapter" data-id="' + p.id + '">' + opts + '</select></div>' +
      '</div>';
  }

  function builderStep2HTML() {
    var b = state.builder;
    var subj = subjectById[b.subjectId] || STUDY.subjects[0];
    var pts = b.points;
    var inc = pts.filter(function (p) { return p.include; }).length;
    var lead = b.images.length
      ? '已从 <strong>' + b.images.length + ' 张图片</strong> 整理出 <strong>' + pts.length + ' 条重点（模拟解析）</strong>。请核对文字并选择对应章节，不准确的内容可以直接修改或删除。'
      : '已恢复上次的 <strong>重点清单（' + pts.length + ' 条）</strong>。图片不会跨会话保留，你可以核对文字与章节后继续组卷。';
    var html = '<div class="builder-panel glass shine">';
    html += '<p class="builder-lead">' + lead + '</p>';
    html += '<div class="field-block" role="group" aria-labelledby="pickSubjLabel"><div class="field-label" id="pickSubjLabel">所属学科 <span class="field-hint">决定组卷题库</span></div><div class="subject-picker">' +
      STUDY.subjects.map(function (s) {
        var on = s.id === subj.id;
        return '<button type="button" class="subject-pick ' + (on ? 'is-on' : '') + '" data-action="pick-subject" data-id="' + s.id + '" aria-pressed="' + on + '">' + esc(s.short) + '</button>';
      }).join('') + '</div></div>';
    html += '<div class="field-block"><div class="field-label">重点清单 <span class="field-hint">已勾选 ' + inc + ' / ' + pts.length + ' 条</span></div>';
    if (pts.length) {
      html += '<div class="point-list">' + pts.map(function (p, i) { return pointCardHTML(p, i, subj); }).join('') + '</div>';
    } else {
      html += '<p class="field-help" style="margin:0 0 8px">清单为空，可点击下方按钮手动添加一条重点。</p>';
    }
    html += '<button type="button" class="add-point-btn" data-action="add-point">' + ic('plus', 17) + ' 手动添加一条重点</button></div>';
    html += '<div class="note-strip">' + ic('info', 15) + '<span>以上清单由本地模拟解析生成，仅作为组卷依据；你可以改写文字、更换章节、取消勾选或删除条目。</span></div>';
    html += '<div class="builder-actions">' +
      '<button type="button" class="btn btn-secondary" data-action="builder-step" data-step="1">上一步</button>' +
      '<button type="button" class="btn btn-primary" data-action="builder-step" data-step="3"' + (inc ? '' : ' disabled') + '>下一步：配置试卷</button>' +
      '</div>';
    html += '</div>';
    return html;
  }

  function builderStep3HTML() {
    var b = state.builder;
    var subj = subjectById[b.subjectId] || STUDY.subjects[0];
    var st = b.settings;
    var pool = builderPool(b);
    var av = ensureCounts(b);
    var total = st.single + st.multi + st.judge;
    var incPts = b.points.filter(function (p) { return p.include; });
    var linked = uniq(incPts.map(function (p) { return p.chapterId; }).filter(function (cid) {
      return chapterById[cid] && chapterById[cid].subjectId === subj.id;
    }));
    var scope = linked.length ? (linked.length <= 2 ? linked.map(function (cid) { return chapterById[cid].title; }).join('、') : linked.length + ' 个关联章节') : '当前学科题库';

    function countField(key, label, sub) {
      var v = st[key];
      return '<div class="field-block"><div class="field-label">' + label + ' <span class="field-hint">' + sub + '</span></div>' +
        '<div class="count-row">' +
        '<button type="button" class="step-btn" data-action="count-dec" data-key="' + key + '" aria-label="减少' + label + '数量"' + (v <= 0 ? ' disabled' : '') + '>' + ic('minus', 18) + '</button>' +
        '<span class="count-value"><strong>' + v + '</strong><span>题</span></span>' +
        '<button type="button" class="step-btn" data-action="count-inc" data-key="' + key + '" aria-label="增加' + label + '数量"' + (v >= av[key] ? ' disabled' : '') + '>' + ic('plus', 18) + '</button>' +
        '<span class="count-note">题池可抽 ' + av[key] + ' 题</span>' +
        '</div></div>';
    }

    var html = '<div class="builder-panel glass shine">';
    html += '<p class="builder-lead">根据 <strong>' + incPts.length + ' 条重点</strong> 与关联章节，配置题型、难度和时长。当前题池共 <strong>' + pool.length + ' 题</strong>（单选 ' + av.single + ' · 多选 ' + av.multi + ' · 判断 ' + av.judge + '）。</p>';

    html += '<div class="field-block"><label class="field-label" for="paperTitle">试卷名称 <span class="field-hint">留空则使用默认标题</span></label>' +
      '<input type="text" class="text-input" id="paperTitle" data-input="paper-title" maxlength="40" autocomplete="off" placeholder="' + esc(defaultPaperTitle(subj)) + '" value="' + esc(b.title) + '"></div>';

    html += countField('single', '单项选择题', '每题 1 分');
    html += countField('multi', '多项选择题', '漏选、错选不得分');
    html += countField('judge', '判断题', '每题 1 分');

    html += '<div class="field-block" role="group" aria-labelledby="diffLabel"><div class="field-label" id="diffLabel">试卷难度 <span class="field-hint">按题目星级筛选</span></div><div class="choice-grid">' +
      [['all', '全部', '不限难度'], ['basic', '基础', '★ 基础题'], ['advanced', '进阶', '★★ 进阶题']].map(function (d) {
        var on = st.difficulty === d[0];
        return '<button type="button" class="choice-btn ' + (on ? 'is-on' : '') + '" data-action="set-difficulty" data-value="' + d[0] + '" aria-pressed="' + on + '"><span class="choice-main">' + d[1] + '</span><span class="choice-sub">' + d[2] + '</span></button>';
      }).join('') + '</div></div>';

    html += '<div class="field-block" role="group" aria-labelledby="durLabel"><div class="field-label" id="durLabel">考试时长 <span class="field-hint">到时会自动交卷</span></div><div class="choice-grid four">' +
      [[15, '快速自测'], [25, '标准一套'], [40, '完整模拟'], [60, '深度模拟']].map(function (d) {
        var on = st.duration === d[0];
        return '<button type="button" class="choice-btn tall ' + (on ? 'is-on' : '') + '" data-action="set-duration" data-value="' + d[0] + '" aria-pressed="' + on + '"><span class="choice-main">' + d[0] + ' 分钟</span><span class="choice-sub">' + d[1] + '</span></button>';
      }).join('') + '</div></div>';

    html += '<div class="paper-summary">' + ic('info', 16) + '<span>预计 <strong>' + total + ' 题</strong>，满分 <strong>100 分</strong>，限时 <strong>' + st.duration + ' 分钟</strong>。题目优先来自 <strong>' + esc(scope) + '</strong>，同知识点匹配的题目会被优先抽取。</span></div>';

    html += '<div class="builder-actions">' +
      '<button type="button" class="btn btn-secondary" data-action="builder-step" data-step="2">上一步</button>' +
      '<button type="button" class="btn btn-primary" data-action="generate-paper"' + (total > 0 ? '' : ' disabled') + '>生成试卷</button>' +
      '</div>';
    html += '</div>';
    return html;
  }

  function builderHTML() {
    var b = state.builder;
    return '<div class="screen builder-screen">' +
      '<header class="tab-head"><div><span class="eyebrow">重点图片组卷</span><h1>把重点变成一张试卷</h1><p class="tab-sub">上传考试重点图片，整理成可编辑清单，再按题型、难度与时长生成专属试卷。</p></div></header>' +
      stepperHTML(b.step) +
      (b.step === 1 ? builderStep1HTML() : b.step === 2 ? builderStep2HTML() : builderStep3HTML()) +
      '</div>';
  }

  /* ── BUILDER actions ───────────────────────────────────── */
  function handleFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    var b = state.builder;
    var room = 6 - b.images.length;
    if (room <= 0) { toast('最多上传 6 张图片，可先移除部分图片'); return; }
    var accepted = [], skipped = 0;
    files.forEach(function (f) {
      if (f.type && f.type.indexOf('image/') !== 0) { skipped++; return; }
      if (f.size > 5 * 1024 * 1024) { skipped++; return; }
      if (accepted.length >= room) { skipped++; return; }
      accepted.push(f);
    });
    if (!accepted.length) { toast('请选择 5MB 以内的 JPG / PNG / WEBP 图片'); return; }
    var pending = accepted.length, added = 0;
    var done = function () {
      pending--;
      if (pending > 0) return;
      if (view.name === 'builder' && b.step === 1) render(true);
      if (added) toast('已添加 ' + added + ' 张图片' + (skipped ? '，另有 ' + skipped + ' 张未添加' : ''));
      else toast('图片读取失败，请重试');
    };
    accepted.forEach(function (f) {
      var reader = new FileReader();
      reader.onload = function () {
        b.images.push({ id: uid('img'), name: f.name || '重点图片', dataUrl: String(reader.result || '') });
        added++;
        done();
      };
      reader.onerror = function () { skipped++; done(); };
      reader.readAsDataURL(f);
    });
  }

  function removeImage(id) {
    var b = state.builder;
    b.images = b.images.filter(function (img) { return img.id !== id; });
    render(true);
  }

  function buildPoints(subjectId, count) {
    var subj = subjectById[subjectId];
    if (!subj) return [];
    var order = shuffle(subj.chapterIds.slice());
    var used = {}, out = [];
    for (var r = 0; out.length < count && r < 6; r++) {
      for (var oi = 0; oi < order.length && out.length < count; oi++) {
        var cid = order[oi];
        var ch = chapterById[cid];
        var avail = ch.kpIds.filter(function (kid) { return !used[kid]; });
        if (!avail.length) continue;
        var kid = avail[Math.floor(Math.random() * avail.length)];
        used[kid] = true;
        var kp = kpById[kid];
        var text = kp.title + '：' + kp.exam;
        if (text.length > 74) text = text.slice(0, 73) + '…';
        out.push({ id: uid('pt'), text: text, include: true, chapterId: cid, kpId: kid });
      }
    }
    return out;
  }

  function startAnalysis() {
    var b = state.builder;
    if (b.analyzing) return;
    if (!b.images.length) { toast('请先选择至少一张重点图片'); return; }
    b.analyzing = { pct: 0 };
    analysisStart = Date.now();
    render();
    if (analysisTimer) clearInterval(analysisTimer);
    analysisTimer = setInterval(tickAnalysis, 70);
  }
  function updateAnalysisDOM(pct) {
    var pctEl = document.getElementById('analysisPct');
    if (pctEl) pctEl.textContent = Math.round(pct) + '%';
    var bar = document.getElementById('analysisBar');
    if (bar) bar.style.setProperty('--v', (pct / 100).toFixed(3));
    var active = pct < 28 ? 0 : pct < 56 ? 1 : pct < 82 ? 2 : 3;
    Array.prototype.forEach.call(document.querySelectorAll('[data-analysis-step]'), function (el, i) {
      el.classList.toggle('is-done', i < active || pct >= 100);
      el.classList.toggle('is-on', i === active && pct < 100);
    });
  }
  function tickAnalysis() {
    var b = state.builder;
    if (!b.analyzing) { clearInterval(analysisTimer); analysisTimer = null; return; }
    var pct = Math.min(100, ((Date.now() - analysisStart) / ANALYSIS_MS) * 100);
    b.analyzing.pct = pct;
    updateAnalysisDOM(pct);
    if (pct >= 100) {
      clearInterval(analysisTimer);
      analysisTimer = null;
      finishAnalysis();
    }
  }
  function finishAnalysis() {
    var b = state.builder;
    b.analyzing = null;
    var count = Math.min(6, Math.max(3, b.images.length * 2));
    b.points = buildPoints(b.subjectId, count);
    b.step = 2;
    render();
    toast('已整理出 ' + b.points.length + ' 条重点，请核对清单');
  }
  function stopAnalysis() {
    if (analysisTimer) { clearInterval(analysisTimer); analysisTimer = null; }
    if (state.builder && state.builder.analyzing) state.builder.analyzing = null;
  }

  function pickSubject(id) {
    if (!subjectById[id]) return;
    var b = state.builder;
    b.subjectId = id;
    var subj = subjectById[id];
    b.points.forEach(function (p, i) {
      if (!chapterById[p.chapterId] || chapterById[p.chapterId].subjectId !== id) {
        p.chapterId = subj.chapterIds[i % subj.chapterIds.length];
        p.kpId = null;
      } else if (p.kpId && (!kpById[p.kpId] || kpById[p.kpId].chapterId !== p.chapterId)) {
        p.kpId = null;
      }
    });
    render(true);
  }

  function addPoint() {
    var b = state.builder;
    var subj = subjectById[b.subjectId] || STUDY.subjects[0];
    var p = { id: uid('pt'), text: '', include: true, chapterId: subj.chapterIds[0], kpId: null };
    b.points.push(p);
    render(true);
    setTimeout(function () {
      var ta = app.querySelector('.point-textarea[data-id="' + p.id + '"]');
      if (ta) { try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); } try { ta.scrollIntoView({ block: 'center' }); } catch (e2) { /* noop */ } }
    }, 40);
  }
  function deletePoint(id) {
    var b = state.builder;
    b.points = b.points.filter(function (p) { return p.id !== id; });
    render(true);
    toast('已删除这条重点');
  }

  function builderStep(target) {
    var b = state.builder;
    if (target === 1) {
      b.step = 1;
      render();
      return;
    }
    if (target === 2) {
      if (!b.points.length) { b.step = 1; render(); return; }
      b.step = 2;
      render();
      return;
    }
    if (target === 3) {
      var inc = b.points.filter(function (p) { return p.include; }).length;
      if (!inc) { toast('请至少勾选一条重点'); return; }
      b.step = 3;
      ensureCounts(b);
      render();
    }
  }

  function changeCount(key, delta) {
    if (['single', 'multi', 'judge'].indexOf(key) < 0) return;
    var b = state.builder;
    var av = poolCounts(builderPool(b), b.settings.difficulty);
    var v = (b.settings[key] || 0) + delta;
    v = Math.max(0, Math.min(av[key], v));
    b.settings[key] = v;
    render(true);
  }
  function setDifficulty(val) {
    if (['all', 'basic', 'advanced'].indexOf(val) < 0) return;
    var b = state.builder;
    b.settings.difficulty = val;
    ensureCounts(b);
    render(true);
  }
  function setDuration(val) {
    if ([15, 25, 40, 60].indexOf(val) < 0) return;
    state.builder.settings.duration = val;
    render(true);
  }

  function createPaper(o) {
    return {
      id: uid('p'),
      title: o.title,
      subjectId: o.subjectId,
      questionIds: o.questionIds.slice(),
      duration: o.duration,
      points: o.points || [],
      settings: o.settings || {},
      source: o.source || 'builder',
      createdAt: Date.now(),
      status: 'ready',
      answers: {},
      flags: {},
      current: 0,
      startedAt: null,
      deadline: null,
      submittedAt: null,
      result: null
    };
  }

  function generatePaper() {
    var b = state.builder;
    var subj = subjectById[b.subjectId];
    if (!subj) return;
    var pool = builderPool(b);
    ensureCounts(b);
    var st = b.settings;
    var total = st.single + st.multi + st.judge;
    if (total <= 0) { toast('请至少选择 1 道题'); render(true); return; }
    var kpSet = {};
    b.points.forEach(function (p) { if (p.include && p.kpId) kpSet[p.kpId] = true; });
    var chosen = [];
    ['single', 'multi', 'judge'].forEach(function (type) {
      var n = st[type];
      if (!n) return;
      var list = shuffle(pool.filter(function (q) { return q.type === type; }));
      list.sort(function (a, bb) { return (kpSet[bb.kpId] ? 1 : 0) - (kpSet[a.kpId] ? 1 : 0); });
      chosen = chosen.concat(list.slice(0, n));
    });
    if (!chosen.length) { toast('当前配置没有可抽取的题目'); return; }
    var title = (b.title || '').trim();
    if (!title) title = uniquePaperTitle(defaultPaperTitle(subj));
    var pts = b.points.filter(function (p) { return p.include; }).map(function (p) { return { text: p.text, chapterId: p.chapterId }; });
    var paper = createPaper({
      title: title,
      subjectId: subj.id,
      questionIds: chosen.map(function (q) { return q.id; }),
      duration: st.duration,
      points: pts,
      settings: { single: st.single, multi: st.multi, judge: st.judge, difficulty: st.difficulty, kpIds: Object.keys(kpSet) },
      source: 'builder'
    });
    state.papers.unshift(paper);
    pushRecent({ type: 'paper', dedupe: 'paper:' + paper.id, paperId: paper.id, text: '生成「' + paper.title + '」', sub: paper.questionIds.length + ' 题 · 限时 ' + paper.duration + ' 分钟' });
    state.builder = defaultBuilder(subj.id);
    startExam(paper.id);
    toast('试卷已生成，开始答题吧');
  }

  /* ── PAPERS ────────────────────────────────────────────── */
  function paperCardHTML(p, i) {
    var subj = subjectById[p.subjectId] || STUDY.subjects[0];
    var total = p.questionIds.length;
    var statusText = p.status === 'completed' ? '已完成' : p.status === 'in_progress' ? '作答中' : '待作答';
    var info = '', label = '开始答题', btnCls = 'btn-primary';
    if (p.status === 'completed' && p.result) {
      info = '<strong class="is-score">' + p.result.score + '</strong><span>分</span><span class="paper-state-text">答对 ' + p.result.correct + ' / ' + p.result.total + '</span>';
      label = '查看解析';
      btnCls = 'btn-secondary';
    } else if (p.status === 'in_progress') {
      var ans = examAnswered(p);
      info = '<strong>' + ans + '</strong><span>/ ' + total + ' 题</span><span class="paper-state-text">' + (ans ? '继续作答' : '尚未作答') + '</span>';
      label = '继续答题';
    } else {
      info = '<strong>' + total + '</strong><span>题待作答</span><span class="paper-state-text">约 ' + p.duration + ' 分钟</span>';
    }
    return '<article class="paper-card glass shine stagger" data-tone="' + subj.tone + '" style="--delay:' + (Math.min(i, 6) * 50) + 'ms">' +
      '<div class="paper-top"><span class="paper-subject">' + esc(subj.short) + ' · ' + esc(subj.code) + '</span><span class="paper-status" data-status="' + p.status + '">' + statusText + '</span></div>' +
      '<h3 class="paper-title">' + esc(p.title) + '</h3>' +
      '<p class="paper-meta">' + total + ' 题 · 满分 100 分 · 限时 ' + p.duration + ' 分钟 · ' + fmtWhen(p.createdAt) + '</p>' +
      '<div class="paper-bottom">' +
      '<div class="paper-info">' + info + '</div>' +
      '<div class="paper-actions"><button type="button" class="btn ' + btnCls + ' btn-sm" data-action="open-paper" data-id="' + p.id + '">' + label + '</button>' +
      '<button type="button" class="paper-del" data-action="delete-paper" data-id="' + p.id + '" aria-label="删除「' + esc(p.title) + '」">' + ic('trash', 18) + '</button></div>' +
      '</div></article>';
  }

  function papersHTML() {
    var head = '<header class="tab-head"><div><span class="eyebrow">我的试卷</span><h1>每次练习都有迹可循</h1><p class="tab-sub">生成的试卷会自动保存在本机，可随时继续作答、重新打开查看解析，或删除不需要的试卷。</p></div></header>';
    if (!state.papers.length) {
      return '<div class="screen">' + head +
        '<div class="empty-state"><span class="empty-icon">' + ic('file', 24) + '</span><h3>还没有试卷</h3><p>上传考试重点图片，整理清单并配置题型，几步就能生成一份专属复习卷；也可以从章节里直接开始自测。</p>' +
        '<button type="button" class="btn btn-primary" data-action="nav" data-view="builder">' + ic('scan', 18) + ' 去组卷</button></div></div>';
    }
    return '<div class="screen">' + head + '<div class="paper-list">' + state.papers.map(paperCardHTML).join('') + '</div></div>';
  }

  /* ── EXAM ──────────────────────────────────────────────── */
  function examAnswered(paper) {
    var n = 0;
    paper.questionIds.forEach(function (id) { if ((paper.answers[id] || []).length) n++; });
    return n;
  }
  function examFlagged(paper) {
    var n = 0;
    paper.questionIds.forEach(function (id) { if (paper.flags[id]) n++; });
    return n;
  }
  function examProgressHTML(paper) {
    var total = paper.questionIds.length;
    var ans = examAnswered(paper);
    var fl = examFlagged(paper);
    return '<div class="exam-progress-row"><span>已完成 <strong class="answered">' + ans + '</strong> / ' + total + ' 题</span><span>' + (fl ? '已标记 ' + fl + ' 题' : '还没有标记题目') + '</span></div>' +
      '<span class="progress-track"><span class="progress-fill" style="--v:' + (total ? (ans / total).toFixed(3) : '0') + '"></span></span>';
  }

  function examCardHTML(paper, i) {
    var q = questionById[paper.questionIds[i]];
    if (!q) return '';
    var meta = TYPE_META[q.type];
    var sel = (paper.answers[q.id] || []).slice().sort(function (a, b) { return a - b; });
    var flagged = !!paper.flags[q.id];
    var chapter = chapterById[q.chapterId];
    var opts = q.options.map(function (opt, oi) {
      var on = sel.indexOf(oi) >= 0;
      return '<button type="button" class="option-btn ' + (q.type === 'multi' ? 'is-multi ' : '') + (on ? 'is-selected' : '') + '" data-action="pick-option" data-qid="' + q.id + '" data-index="' + oi + '" aria-pressed="' + on + '">' +
        '<span class="option-key">' + letter(oi) + '</span>' +
        '<span class="option-text">' + esc(opt) + '</span>' +
        '<span class="option-mark">' + ic('check', 13) + '</span>' +
        '</button>';
    }).join('');
    return '<article class="question-card glass shine">' +
      '<div class="q-meta">' +
      '<span class="q-no">第 ' + (i + 1) + ' 题</span>' +
      '<span class="badge">' + meta.short + '</span>' +
      '<span class="badge soft">' + (q.difficulty === 1 ? '基础' : '进阶') + '</span>' +
      (chapter ? '<span class="badge soft">' + esc(chapter.title) + '</span>' : '') +
      '<button type="button" class="q-flag ' + (flagged ? 'is-on' : '') + '" data-action="toggle-flag" data-qid="' + q.id + '" aria-pressed="' + flagged + '" aria-label="' + (flagged ? '取消标记' : '标记本题') + '">' + ic('flag', 19) + '</button>' +
      '</div>' +
      '<p class="q-stem">' + esc(q.stem) + '</p>' +
      (meta.hint ? '<span class="q-hint">' + meta.hint + '</span>' : '') +
      '<div class="option-list" role="group" aria-label="选项">' + opts + '</div>' +
      '</article>';
  }

  function examHTML() {
    var p = getPaper(view.id);
    if (!p) return '';
    var total = p.questionIds.length;
    var i = Math.max(0, Math.min(total - 1, p.current || 0));
    var q = questionById[p.questionIds[i]];
    var eyebrow = '第 ' + (i + 1) + ' / ' + total + ' 题' + (q ? ' · ' + TYPE_META[q.type].short : '');
    return '<div class="screen exam-screen">' +
      '<div class="exam-top">' +
      '<button type="button" class="icon-btn" data-action="exit-exam" aria-label="退出答题">' + ic('arrowLeft', 20) + '</button>' +
      '<span class="exam-top-copy"><span class="eyebrow">' + eyebrow + '</span><span class="exam-top-title">' + esc(p.title) + '</span></span>' +
      '<span class="timer" id="examTimer" role="timer" aria-label="剩余时间"></span>' +
      '</div>' +
      '<div class="exam-progress" id="examProgress">' + examProgressHTML(p) + '</div>' +
      '<div id="examCard">' + examCardHTML(p, i) + '</div>' +
      '<div class="exam-nav">' +
      '<button type="button" class="btn btn-secondary" data-action="prev-question"' + (i <= 0 ? ' disabled' : '') + '>' + ic('arrowLeft', 18) + ' 上一题</button>' +
      '<button type="button" class="btn btn-primary" data-action="next-question"' + (i >= total - 1 ? ' disabled' : '') + '>下一题 ' + ic('arrowRight', 18) + '</button>' +
      '</div>' +
      '<div class="exam-footbar">' +
      '<button type="button" class="btn btn-secondary" data-action="open-answers">' + ic('list', 17) + ' 答题卡</button>' +
      '<button type="button" class="btn btn-primary" data-action="ask-submit">' + ic('check', 17) + ' 交卷</button>' +
      '</div>' +
      '</div>';
  }

  function stopExamTimer() {
    if (examTimer) { clearInterval(examTimer); examTimer = null; }
  }
  function tickExam() {
    if (view.name !== 'exam') { stopExamTimer(); return; }
    var p = getPaper(view.id);
    if (!p || p.status === 'completed') { stopExamTimer(); return; }
    if (!p.deadline) return;
    var remain = Math.max(0, Math.ceil((p.deadline - Date.now()) / 1000));
    var el = document.getElementById('examTimer');
    if (el) {
      el.innerHTML = ic('clock', 15) + '<span>' + fmtClock(remain) + '</span>';
      el.classList.toggle('is-urgent', remain <= 60);
    }
    if (remain <= 0) {
      stopExamTimer();
      setTimeout(function () {
        var cur = getPaper(view.id);
        if (view.name === 'exam' && cur && cur.status !== 'completed') submitCurrent(true);
      }, 0);
    }
  }
  function startExamTimer() {
    stopExamTimer();
    examTimer = setInterval(tickExam, 250);
    tickExam();
  }

  function startExam(id) {
    var p = getPaper(id);
    if (!p) { view = { name: 'papers' }; render(); return; }
    var now = Date.now();
    if (p.status !== 'in_progress') {
      p.status = 'in_progress';
      p.startedAt = now;
      p.deadline = now + p.duration * 60000;
    } else {
      if (!p.startedAt) p.startedAt = now;
      if (!p.deadline) p.deadline = Date.now() + p.duration * 60000;
    }
    p.current = Math.max(0, Math.min(p.questionIds.length - 1, p.current || 0));
    view = { name: 'exam', id: p.id, kpId: null };
    render();
  }

  function openPaper(id) {
    var p = getPaper(id);
    if (!p) return;
    if (p.status === 'completed') {
      view = { name: 'result', id: p.id, kpId: null };
      render();
    } else {
      startExam(id);
    }
  }

  function pickOption(qid, idx) {
    if (view.name !== 'exam') return;
    var p = getPaper(view.id);
    if (!p || p.status === 'completed') return;
    var q = questionById[qid];
    if (!q || isNaN(idx) || idx < 0 || idx >= q.options.length) return;
    var cur = (p.answers[qid] || []).slice();
    if (q.type === 'multi') {
      var at = cur.indexOf(idx);
      if (at >= 0) cur.splice(at, 1); else cur.push(idx);
      cur.sort(function (a, b) { return a - b; });
    } else {
      cur = [idx];
    }
    if (cur.length) p.answers[qid] = cur; else delete p.answers[qid];
    var card = document.getElementById('examCard');
    if (card) {
      Array.prototype.forEach.call(card.querySelectorAll('.option-btn'), function (b) {
        if (b.getAttribute('data-qid') !== qid) return;
        var on = cur.indexOf(parseInt(b.getAttribute('data-index'), 10)) >= 0;
        b.classList.toggle('is-selected', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    var prog = document.getElementById('examProgress');
    if (prog) prog.innerHTML = examProgressHTML(p);
    scheduleSave();
  }

  function toggleFlag(qid) {
    if (view.name !== 'exam') return;
    var p = getPaper(view.id);
    if (!p || p.status === 'completed') return;
    if (p.flags[qid]) delete p.flags[qid]; else p.flags[qid] = true;
    var on = !!p.flags[qid];
    var card = document.getElementById('examCard');
    if (card) {
      var btn = card.querySelector('.q-flag[data-qid="' + qid + '"]');
      if (btn) {
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.setAttribute('aria-label', on ? '取消标记' : '标记本题');
      }
    }
    var prog = document.getElementById('examProgress');
    if (prog) prog.innerHTML = examProgressHTML(p);
    scheduleSave();
  }

  function moveQuestion(delta) {
    if (view.name !== 'exam') return;
    var p = getPaper(view.id);
    if (!p) return;
    var next = Math.max(0, Math.min(p.questionIds.length - 1, (p.current || 0) + delta));
    p.current = next;
    render();
  }
  function jumpQuestion(idx) {
    if (view.name !== 'exam') return;
    var p = getPaper(view.id);
    if (!p || isNaN(idx)) return;
    p.current = Math.max(0, Math.min(p.questionIds.length - 1, idx));
    render();
  }

  function isCorrect(q, sel) {
    var s = (sel || []).slice().sort(function (a, b) { return a - b; });
    if (s.length !== q.answer.length) return false;
    for (var i = 0; i < s.length; i++) if (s[i] !== q.answer[i]) return false;
    return true;
  }

  function finishPaper(p) {
    var now = Date.now();
    var correct = 0;
    p.questionIds.forEach(function (qid) {
      var q = questionById[qid];
      var sel = (p.answers[qid] || []).slice().sort(function (a, b) { return a - b; });
      if (isCorrect(q, sel)) {
        correct++;
      } else {
        var old = state.wrong[qid];
        state.wrong[qid] = {
          questionId: qid,
          count: old ? (old.count || 1) + 1 : 1,
          last: now,
          lastSel: sel.slice()
        };
      }
    });
    var total = p.questionIds.length;
    p.status = 'completed';
    p.submittedAt = now;
    p.deadline = p.deadline || now;
    p.result = {
      correct: correct,
      total: total,
      wrongCount: total - correct,
      score: Math.round(correct / total * 100),
      timeUsed: Math.max(1, Math.min(p.duration * 60, Math.round((now - (p.startedAt || now)) / 1000)))
    };
    pushRecent({
      type: 'exam',
      dedupe: 'exam:' + p.id,
      paperId: p.id,
      text: '完成「' + p.title + '」',
      sub: '得分 ' + p.result.score + ' 分 · 答对 ' + correct + '/' + total + ' 题'
    });
    scheduleSave();
  }

  function submitCurrent(auto) {
    if (view.name !== 'exam') return;
    var p = getPaper(view.id);
    if (!p || p.status === 'completed') return;
    stopExamTimer();
    finishPaper(p);
    view = { name: 'result', id: p.id, kpId: null };
    render();
    toast(auto ? '时间到，已自动交卷' : '已交卷，成绩已生成');
  }

  function retakePaper(id) {
    var p = getPaper(id);
    if (!p) return;
    var np = createPaper({
      title: p.title,
      subjectId: p.subjectId,
      questionIds: p.questionIds.slice(),
      duration: p.duration,
      points: (p.points || []).slice(),
      settings: p.settings,
      source: 'retake'
    });
    state.papers.unshift(np);
    pushRecent({ type: 'paper', dedupe: 'paper:' + np.id, paperId: np.id, text: '生成「' + np.title + '」', sub: np.questionIds.length + ' 题 · 再练一遍' });
    startExam(np.id);
    toast('已生成新的练习卷');
  }

  function deletePaper(id) {
    state.papers = state.papers.filter(function (p) { return p.id !== id; });
    if (view.name === 'result' && view.id === id) view = { name: 'papers', id: null, kpId: null };
    render(true);
    toast('试卷已删除');
  }

  function startChapterPractice(chId) {
    var ch = chapterById[chId];
    if (!ch) return;
    var subj = subjectById[ch.subjectId];
    var base = ch.title + ' · 章节自测';
    var paper = createPaper({
      title: uniquePaperTitle(base),
      subjectId: subj.id,
      questionIds: ch.questionIds.slice(),
      duration: 15,
      points: [{ text: '本章重点自测', chapterId: ch.id }],
      settings: { single: 2, multi: 1, judge: 1, difficulty: 'all', source: 'chapter' },
      source: 'chapter'
    });
    state.papers.unshift(paper);
    pushRecent({ type: 'paper', dedupe: 'paper:' + paper.id, paperId: paper.id, text: '生成「' + paper.title + '」', sub: paper.questionIds.length + ' 题 · 限时 ' + paper.duration + ' 分钟' });
    startExam(paper.id);
    toast('章节自测卷已生成');
  }

  function startQuestionPractice(qid) {
    var q = questionById[qid];
    if (!q) return;
    var subj = subjectById[q.subjectId];
    var base = '错题重练 · ' + subj.short;
    var paper = createPaper({
      title: uniquePaperTitle(base),
      subjectId: subj.id,
      questionIds: [q.id],
      duration: 10,
      points: [{ text: kpById[q.kpId] ? kpById[q.kpId].title : '错题重练', chapterId: q.chapterId }],
      settings: { single: q.type === 'single' ? 1 : 0, multi: q.type === 'multi' ? 1 : 0, judge: q.type === 'judge' ? 1 : 0, difficulty: 'all', source: 'wrong' },
      source: 'wrong'
    });
    state.papers.unshift(paper);
    pushRecent({ type: 'paper', dedupe: 'paper:' + paper.id, paperId: paper.id, text: '生成「' + paper.title + '」', sub: '1 题 · 限时 ' + paper.duration + ' 分钟' });
    startExam(paper.id);
    toast('单题练习已生成');
  }

  /* ── RESULT ────────────────────────────────────────────── */
  function reviewOptionsHTML(q, sel) {
    return q.options.map(function (opt, oi) {
      var inAns = q.answer.indexOf(oi) >= 0;
      var chosen = sel.indexOf(oi) >= 0;
      var cls = '', tag = '';
      if (inAns) { cls = 'is-correct'; tag = '正确答案'; }
      else if (chosen) { cls = 'is-wrong'; tag = '你的选择'; }
      return '<div class="review-opt ' + cls + '"><span class="ro-key">' + letter(oi) + '</span><span class="ro-text">' + esc(opt) + '</span>' + (tag ? '<span class="ro-tag">' + tag + '</span>' : '') + '</div>';
    }).join('');
  }

  function resultHTML() {
    var p = getPaper(view.id);
    if (!p || !p.result) return '';
    var r = p.result;
    var subj = subjectById[p.subjectId] || STUDY.subjects[0];
    var total = p.questionIds.length;
    var title = r.score >= 90 ? '状态极佳，重点已经稳稳拿下' : r.score >= 80 ? '掌握扎实，再把错题打磨一遍就更稳了' : r.score >= 60 ? '基础过关，重点章节再巩固一轮' : '别急，先把错题背后的知识点补起来';
    var html = '<div class="screen result-screen" data-tone="' + subj.tone + '">';
    html += '<div class="exam-top">' +
      '<button type="button" class="icon-btn" data-action="nav" data-view="papers" aria-label="返回试卷列表">' + ic('arrowLeft', 20) + '</button>' +
      '<span class="exam-top-copy"><span class="eyebrow">成绩单 · RESULT</span><span class="exam-top-title">' + esc(p.title) + '</span></span>' +
      '<button type="button" class="icon-btn" data-action="nav" data-view="home" aria-label="回到首页">' + ic('home', 19) + '</button>' +
      '</div>';
    html += '<section class="result-hero glass shine">' +
      '<span class="eyebrow">模拟考试成绩</span>' +
      '<div class="score-ring" role="img" aria-label="得分 ' + r.score + ' 分，满分 100 分">' +
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<circle class="ring-track" cx="18" cy="18" r="15.9154943" stroke-width="7"></circle>' +
      '<circle class="ring-value" cx="18" cy="18" r="15.9154943" stroke-width="7" style="--target:' + (100 - r.score).toFixed(2) + '"></circle>' +
      '</svg>' +
      '<span class="score-copy"><strong>' + r.score + '</strong><span>分 / 100</span></span>' +
      '</div>' +
      '<h2 class="result-title">' + title + '</h2>' +
      '<p class="result-sub">' + esc(subj.name) + ' · ' + total + ' 题 · 用时 ' + fmtUsed(r.timeUsed) + ' · ' + fmtWhen(p.submittedAt) + '</p>' +
      '<div class="result-stats">' +
      '<div class="result-stat od-stat"><strong>' + r.correct + '</strong><span>答对</span></div>' +
      '<div class="result-stat od-stat"><strong>' + r.wrongCount + '</strong><span>答错</span></div>' +
      '<div class="result-stat od-stat"><strong>' + fmtClock(r.timeUsed) + '</strong><span>用时</span></div>' +
      '</div>' +
      '<div class="result-actions">' +
      '<button type="button" class="btn btn-secondary" data-action="retake-paper" data-id="' + p.id + '">' + ic('refresh', 17) + ' 再练一遍</button>' +
      '<button type="button" class="btn btn-primary" data-action="nav" data-view="papers">' + ic('file', 17) + ' 试卷列表</button>' +
      '</div></section>';

    html += '<section class="review-section"><div class="section-head"><h2>逐题解析</h2><span class="section-meta">' + r.correct + ' / ' + total + ' 题正确</span></div><div class="review-list">';
    html += p.questionIds.map(function (qid, i) {
      var q = questionById[qid];
      var sel = (p.answers[qid] || []).slice().sort(function (a, b) { return a - b; });
      var ok = isCorrect(q, sel);
      var inBook = !!state.wrong[qid];
      var foot = '';
      if (inBook) {
        foot = '<div class="review-foot"><button type="button" class="btn btn-secondary" data-action="remove-wrong" data-qid="' + q.id + '">移出错题本</button></div>';
      } else if (!ok) {
        foot = '<div class="review-foot"><button type="button" class="btn btn-secondary" data-action="add-wrong" data-qid="' + q.id + '">' + ic('plus', 15) + ' 加入错题本</button></div>';
      }
      return '<article class="review-card glass shine stagger" data-tone="' + subj.tone + '" style="--delay:' + (Math.min(i, 6) * 45) + 'ms">' +
        '<div class="review-top"><span class="review-no">第 ' + (i + 1) + ' 题</span><span class="badge">' + TYPE_META[q.type].short + '</span><span class="badge soft">' + (q.difficulty === 1 ? '基础' : '进阶') + '</span>' +
        '<span class="review-result ' + (ok ? 'ok' : 'bad') + '">' + ic(ok ? 'check' : 'x', 14) + (ok ? '回答正确' : '回答错误') + '</span></div>' +
        '<p class="review-stem">' + esc(q.stem) + '</p>' +
        '<div class="review-options">' + reviewOptionsHTML(q, sel) + '</div>' +
        '<div class="answer-compare">' +
        '<span>你的答案：<strong class="' + (ok ? 'ok' : 'bad') + '">' + (sel.length ? sel.map(letter).join('') : '未作答') + '</strong></span>' +
        '<span>正确答案：<strong class="ok">' + q.answer.map(letter).join('') + '</strong></span>' +
        '<span>知识点：' + esc(kpById[q.kpId] ? kpById[q.kpId].title : '') + '</span>' +
        '</div>' +
        '<div class="explain-box"><span class="explain-label">解析</span><span class="explain-text">' + esc(q.explanation) + '</span></div>' +
        foot +
        '</article>';
    }).join('');
    html += '</div></section>';

    html += '<div class="result-end">' +
      (r.wrongCount > 0 ? '<button type="button" class="btn btn-secondary btn-full" data-action="nav" data-view="wrong">' + ic('book', 17) + ' 去错题本巩固 ' + r.wrongCount + ' 道错题</button>' : '') +
      '<button type="button" class="btn btn-ghost btn-full" data-action="nav" data-view="home">回到首页</button>' +
      '</div>';
    html += '</div>';
    return html;
  }

  /* ── WRONG BOOK ────────────────────────────────────────── */
  function wrongCardHTML(id, i) {
    var q = questionById[id];
    var w = state.wrong[id] || { count: 1, last: Date.now(), lastSel: [] };
    var ch = chapterById[q.chapterId];
    var subj = subjectById[q.subjectId];
    var sel = (w.lastSel || []).slice().sort(function (a, b) { return a - b; });
    return '<article class="wrong-card glass shine stagger" data-tone="' + subj.tone + '" style="--delay:' + (Math.min(i, 6) * 45) + 'ms">' +
      '<div class="wrong-meta"><span class="q-no">第 ' + (q.index + 1) + ' 题</span><span class="badge">' + esc(subj.short) + '</span><span class="badge soft">' + TYPE_META[q.type].short + '</span>' +
      '<span class="badge soft">' + esc(ch.title) + '</span>' +
      '<span class="wrong-count">出错 ' + (w.count || 1) + ' 次 · ' + fmtWhen(w.last) + '</span></div>' +
      '<p class="wrong-stem">' + esc(q.stem) + '</p>' +
      '<div class="review-options">' + reviewOptionsHTML(q, sel) + '</div>' +
      '<div class="explain-box"><span class="explain-label">解析</span><span class="explain-text">' + esc(q.explanation) + '</span></div>' +
      '<div class="wrong-foot">' +
      '<button type="button" class="btn btn-primary" data-action="practice-question" data-qid="' + q.id + '">' + ic('play', 15) + ' 重做此题</button>' +
      '<button type="button" class="btn btn-secondary" data-action="open-reader" data-id="' + ch.id + '">' + ic('book', 15) + ' 回看章节</button>' +
      '<button type="button" class="btn btn-secondary" data-action="remove-wrong" data-qid="' + q.id + '">移出错题本</button>' +
      '</div></article>';
  }

  function wrongHTML() {
    var head = '<header class="tab-head"><div><span class="eyebrow">错题本</span><h1>错题不是负担，是线索</h1><p class="tab-sub">每次交卷后的错题会自动收进这里，按出错次数排序，并附上正确答案、解析与所属章节。</p></div></header>';
    var ids = Object.keys(state.wrong).filter(function (id) { return !!questionById[id]; });
    if (!ids.length) {
      return '<div class="screen">' + head +
        '<div class="empty-state"><span class="empty-icon">' + ic('check', 24) + '</span><h3>错题本还是空的</h3><p>完成一次试卷后，做错的题目会自动收进这里，并附上解析与所属章节，方便集中攻克。</p>' +
        '<button type="button" class="btn btn-primary" data-action="nav" data-view="builder">' + ic('scan', 18) + ' 去组卷</button></div></div>';
    }
    ids.sort(function (a, b) {
      var wa = state.wrong[a], wb = state.wrong[b];
      return (wb.count || 1) - (wa.count || 1) || (wb.last || 0) - (wa.last || 0);
    });
    var totalCount = 0, chSet = [];
    ids.forEach(function (id) {
      totalCount += state.wrong[id].count || 1;
      var cid = questionById[id].chapterId;
      if (chSet.indexOf(cid) < 0) chSet.push(cid);
    });
    return '<div class="screen">' + head +
      '<div class="wrong-summary glass shine">' +
      '<span class="wrong-summary-copy"><strong>' + ids.length + ' 道错题</strong><span>覆盖 ' + chSet.length + ' 个章节 · 累计出错 ' + totalCount + ' 次</span></span>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="wrong-clear">清空</button>' +
      '</div>' +
      '<div class="wrong-list">' + ids.map(wrongCardHTML).join('') + '</div></div>';
  }

  function removeWrong(qid) {
    if (!state.wrong[qid]) return;
    delete state.wrong[qid];
    render(true);
    toast('已移出错题本');
  }
  function addWrong(qid) {
    var q = questionById[qid];
    if (!q || state.wrong[qid]) return;
    var p = getPaper(view.id);
    state.wrong[qid] = {
      questionId: qid,
      count: 1,
      last: Date.now(),
      lastSel: p && p.answers && p.answers[qid] ? p.answers[qid].slice() : []
    };
    render(true);
    toast('已加入错题本');
  }

  /* ── QR textbook unlock ────────────────────────────────── */
  function parseQrPayload(text) {
    var m = /^moyu:\/\/book\/([a-z0-9-]+)\?code=([A-Za-z0-9-]+)$/.exec(String(text || '').trim());
    if (!m) return null;
    return { id: m[1], code: m[2] };
  }

  function qrStatusMsg(msg, type) {
    var el = document.getElementById('qrStatus');
    if (!el) { toast(msg); return; }
    el.hidden = false;
    el.className = 'qr-status' + (type ? ' is-' + type : '');
    el.innerHTML = ic(type === 'error' ? 'alert' : type === 'ok' ? 'check' : 'qr', 16) + '<span>' + esc(msg) + '</span>';
  }

  function decodeQrImage(src, done) {
    if (typeof window.jsQR !== 'function') { done(new Error('decoder')); return; }
    var img = new Image();
    img.onload = function () {
      try {
        var w = img.naturalWidth || img.width;
        var h = img.naturalHeight || img.height;
        if (!w || !h) { done(new Error('empty')); return; }
        var max = 1400;
        if (Math.max(w, h) > max) {
          var k = max / Math.max(w, h);
          w = Math.round(w * k);
          h = Math.round(h * k);
        }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        var data = ctx.getImageData(0, 0, w, h);
        var result = window.jsQR(data.data, data.width, data.height, { inversionAttempts: 'attemptBoth' });
        done(null, result && result.data ? result.data : null);
      } catch (err) { done(err); }
    };
    img.onerror = function () { done(new Error('load')); };
    img.src = src;
  }

  function handleQrPayload(text) {
    var parsed = parseQrPayload(text);
    if (!parsed || !QR.subjectById[parsed.id]) {
      qrStatusMsg('未识别到墨屿教材二维码，请换一张清晰的教材二维码图片。', 'error');
      return;
    }
    var src = QR.subjectById[parsed.id];
    if (src.qr && src.qr.code !== parsed.code) {
      qrStatusMsg('二维码校验未通过：教材编号与校验码不匹配。', 'error');
      return;
    }
    state.ui.query = '';
    if (subjectById[src.id]) {
      state.ui.filter = src.id;
      view = { name: 'library', id: null, kpId: null };
      render();
      toast('《' + src.name + '》已在教材库中');
      return;
    }
    mergeQrBook(src.id);
    if (state.added.indexOf(src.id) < 0) state.added.push(src.id);
    saveNow();
    state.ui.filter = 'all';
    view = { name: 'library', id: null, kpId: null };
    render();
    toast('已添加《' + src.name + '》到教材库');
  }

  function scanSampleQr(id) {
    var src = QR.subjectById[id];
    if (!src || !src.qr) return;
    qrStatusMsg('正在识别「' + src.name + '」二维码…', 'info');
    decodeQrImage(src.qr.image, function (err, text) {
      if (text) { handleQrPayload(text); return; }
      if (err) { handleQrPayload(src.qr.payload); return; }
      qrStatusMsg('没有识别到二维码，请换一张更清晰的图片。', 'error');
    });
  }

  function handleQrFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type || '')) { qrStatusMsg('请选择图片文件（JPG / PNG / WEBP）。', 'error'); return; }
    if (file.size > 5 * 1024 * 1024) { qrStatusMsg('图片超过 5MB，请压缩后再试。', 'error'); return; }
    qrStatusMsg('正在识别二维码…', 'info');
    var reader = new FileReader();
    reader.onload = function () {
      decodeQrImage(String(reader.result), function (err, text) {
        if (text) { handleQrPayload(text); return; }
        if (err) { qrStatusMsg('图片读取失败，请换一张再试。', 'error'); return; }
        qrStatusMsg('没有识别到二维码，请换一张更清晰的图片。', 'error');
      });
    };
    reader.onerror = function () { qrStatusMsg('图片读取失败，请换一张再试。', 'error'); };
    reader.readAsDataURL(file);
  }

  /* ── SHEETS ────────────────────────────────────────────── */
  function sheetHead(title, desc) {
    return '<div class="sheet-grip"></div>' +
      '<div class="sheet-head"><div class="sheet-head-copy"><h2 class="sheet-title" id="sheetTitle">' + title + '</h2>' + (desc ? '<p class="sheet-desc">' + desc + '</p>' : '') + '</div>' +
      '<button type="button" class="icon-btn" data-sheet-action="dismiss" aria-label="关闭">' + ic('x', 18) + '</button></div>';
  }

  function sheetHTML(s) {
    var html = '';
    if (s.kind === 'exam-date') {
      return sheetHead('设置考试日期', '首页倒计时会按这个日期计算，帮你安排每天的复习节奏。') +
        '<label class="date-field-label" for="examDateInput">考试日期</label>' +
        '<input class="date-input" type="date" id="examDateInput" value="' + esc(state.examDate) + '" min="' + todayStr() + '">' +
        '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-sheet-action="dismiss">取消</button><button type="button" class="btn btn-primary" data-action="save-exam-date">保存日期</button></div>';
    }
    if (s.kind === 'qr') {
      var samples = (QR.subjects || []).map(function (b) {
        var has = !!subjectById[b.id];
        return '<button type="button" class="qr-sample' + (has ? ' is-added' : '') + '" data-action="qr-sample" data-id="' + b.id + '" data-tone="' + b.tone + '" aria-label="识别《' + esc(b.name) + '》的二维码">' +
          '<img src="' + esc(b.qr.image) + '" alt="' + esc(b.name) + ' 教材二维码">' +
          '<span class="qr-sample-copy"><strong>' + esc(b.name) + '</strong><span>' + (has ? '已在教材库' : esc(b.qr.code)) + '</span></span>' +
          '</button>';
      }).join('');
      return sheetHead('扫码添加教材', '上传教材封底的二维码图片，或直接点下方示例码识别。解码与校验完全在本机完成，不联网。') +
        '<input type="file" class="file-input" id="qrFileInput" accept="image/*" data-change="qr-file" tabindex="-1" aria-hidden="true">' +
        '<button type="button" class="upload-zone qr-upload" data-action="qr-pick">' +
        '<span class="upload-icon">' + ic('qr', 24) + '</span>' +
        '<span class="upload-title">上传二维码图片</span>' +
        '<span class="upload-sub">支持 JPG / PNG / WEBP · 单张 ≤ 5MB</span>' +
        '</button>' +
        '<div id="qrStatus" class="qr-status" role="status" aria-live="polite" hidden></div>' +
        '<div class="qr-samples-head"><span>示例教材二维码</span><span>点击识别</span></div>' +
        '<div class="qr-samples">' + samples + '</div>' +
        '<div class="note-strip">' + ic('info', 15) + '<span>识别协议 moyu://book/&lt;编号&gt;?code=…；校验通过后教材会出现在「教材库」，可正常阅读、组卷与练习。</span></div>';
    }
    if (s.kind === 'answers') {
      var p = getPaper(view.id);
      if (!p) return '';
      var total = p.questionIds.length;
      var cur = p.current || 0;
      var ans = examAnswered(p), fl = examFlagged(p);
      var cells = p.questionIds.map(function (qid, i) {
        var cls = [];
        if ((p.answers[qid] || []).length) cls.push('is-answered');
        if (i === cur) cls.push('is-current');
        if (p.flags[qid]) cls.push('is-flagged');
        return '<button type="button" class="answer-cell ' + cls.join(' ') + '" data-action="jump-question" data-index="' + i + '" aria-label="第 ' + (i + 1) + ' 题' + ((p.answers[qid] || []).length ? '，已作答' : '，未作答') + (p.flags[qid] ? '，已标记' : '') + '">' + (i + 1) + '</button>';
      }).join('');
      return sheetHead('答题卡', '已作答 ' + ans + ' / ' + total + ' 题 · 已标记 ' + fl + ' 题') +
        '<div class="answer-grid">' + cells + '</div>' +
        '<div class="answer-legend">' +
        '<span class="legend-item"><span class="legend-swatch current"></span>当前题</span>' +
        '<span class="legend-item"><span class="legend-swatch answered"></span>已作答</span>' +
        '<span class="legend-item"><span class="legend-swatch"></span>未作答</span>' +
        '<span class="legend-item"><span class="legend-swatch flagged"></span>已标记</span>' +
        '</div>' +
        '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-sheet-action="dismiss">继续答题</button><button type="button" class="btn btn-primary" data-action="ask-submit">交卷</button></div>';
    }
    if (s.kind === 'submit') {
      var sp = getPaper(view.id);
      if (!sp) return '';
      var stTotal = sp.questionIds.length;
      var answered = examAnswered(sp);
      var unanswered = stTotal - answered;
      var flagged = examFlagged(sp);
      return sheetHead('确认交卷？', unanswered > 0 ? '还有 ' + unanswered + ' 道题未作答，未作答的题目将按错误计分。' : '所有题目都已作答，交卷后会立即判分并生成逐题解析。') +
        '<div class="confirm-stats">' +
        '<div class="confirm-stat od-stat"><strong>' + answered + '</strong><span>已作答</span></div>' +
        '<div class="confirm-stat od-stat"><strong>' + unanswered + '</strong><span>未作答</span></div>' +
        '<div class="confirm-stat od-stat"><strong>' + flagged + '</strong><span>已标记</span></div>' +
        '</div>' +
        '<div class="confirm-warn">' + ic(unanswered > 0 ? 'alert' : 'info', 16) + '<span>' + (unanswered > 0 ? '交卷后不能再修改答案，未作答与答错的题目都会进入错题本。' : '交卷后将立即判分，并把答错的题目自动收进错题本。') + '</span></div>' +
        '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-sheet-action="dismiss">再检查一下</button><button type="button" class="btn btn-primary" data-action="confirm-submit">确认交卷</button></div>';
    }
    if (s.kind === 'exit') {
      return sheetHead('暂时离开？', '当前作答进度会自动保存到「试卷」，你可以稍后继续。计时仍在进行，超时后会自动交卷。') +
        '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-sheet-action="dismiss">继续答题</button><button type="button" class="btn btn-primary" data-action="confirm-exit">保存并退出</button></div>';
    }
    if (s.kind === 'delete-paper') {
      var dp = getPaper(s.id);
      if (!dp) return '';
      return sheetHead('删除这份试卷？', '「' + esc(dp.title) + '」的作答记录与成绩将一并删除，且无法恢复。') +
        '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-sheet-action="dismiss">取消</button><button type="button" class="btn btn-danger" data-action="confirm-delete-paper" data-id="' + dp.id + '">删除试卷</button></div>';
    }
    if (s.kind === 'wrong-clear') {
      var n = Object.keys(state.wrong).length;
      return sheetHead('清空错题本？', '将移除全部 ' + n + ' 道错题记录，已完成的试卷与成绩不受影响，且无法恢复。') +
        '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-sheet-action="dismiss">取消</button><button type="button" class="btn btn-danger" data-action="confirm-clear-wrong">清空错题本</button></div>';
    }
    if (s.kind === 'question') {
      var q = questionById[s.qid];
      if (!q) return '';
      var ch = chapterById[q.chapterId];
      var subj = subjectById[q.subjectId];
      return sheetHead('题目预览', esc(subj.name) + ' · ' + esc(ch.title)) +
        '<p class="q-stem" style="margin-top:14px">' + esc(q.stem) + '</p>' +
        '<div class="review-options">' + reviewOptionsHTML(q, []) + '</div>' +
        '<div class="explain-box"><span class="explain-label">解析</span><span class="explain-text">' + esc(q.explanation) + '</span></div>' +
        '<div class="sheet-actions"><button type="button" class="btn btn-secondary" data-action="open-reader" data-id="' + ch.id + '">去对应章节</button><button type="button" class="btn btn-primary" data-sheet-action="dismiss">关闭</button></div>';
    }
    return html;
  }

  /* ── RENDER ────────────────────────────────────────────── */
  function render(keepScroll) {
    if (sheet) closeSheet(true);
    if (view.name === 'exam') {
      var ep = getPaper(view.id);
      if (!ep) view = { name: 'papers', id: null, kpId: null };
      else if (ep.status === 'completed') view = { name: 'result', id: ep.id, kpId: null };
    }
    if (view.name === 'result') {
      var rp = getPaper(view.id);
      if (!rp || !rp.result) view = { name: 'papers', id: null, kpId: null };
    }
    if (view.name === 'subject' && !subjectById[view.id]) view = { name: 'library', id: null, kpId: null };
    if (view.name === 'reader' && !chapterById[view.id]) view = { name: 'library', id: null, kpId: null };

    if (view.name !== 'builder') stopAnalysis();

    var isExam = view.name === 'exam';
    var immersive = isExam || view.name === 'result';
    if (!isExam) stopExamTimer();
    phoneScreen.classList.toggle('is-immersive', immersive);
    phoneContent.classList.toggle('is-immersive', immersive);
    tabbar.hidden = immersive;

    var activeTab = TAB_OF[view.name] || '';
    Array.prototype.forEach.call(tabbar.querySelectorAll('.tab'), function (btn) {
      var on = btn.getAttribute('data-view') === activeTab;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });

    var html = '';
    switch (view.name) {
      case 'home': html = homeHTML(); break;
      case 'library': html = libraryHTML(); break;
      case 'subject': html = subjectHTML(); break;
      case 'reader': html = readerHTML(); break;
      case 'builder': html = builderHTML(); break;
      case 'papers': html = papersHTML(); break;
      case 'exam': html = examHTML(); break;
      case 'result': html = resultHTML(); break;
      case 'wrong': html = wrongHTML(); break;
      default: html = homeHTML();
    }

    var prevScroll = phoneContent.scrollTop;
    app.innerHTML = html;
    phoneContent.scrollTop = keepScroll ? prevScroll : 0;

    if (isExam) startExamTimer();

    if (view.name === 'reader' && view.kpId) {
      var kid = view.kpId;
      view.kpId = null;
      var kpEl = app.querySelector('[data-kp="' + kid + '"]');
      if (kpEl) {
        setTimeout(function () {
          try { kpEl.scrollIntoView({ block: 'center' }); } catch (e) { try { kpEl.scrollIntoView(); } catch (e2) { /* noop */ } }
        }, 80);
      }
    }
    scheduleSave();
  }

  function nav(name, id) {
    if (!name) return;
    view = { name: name, id: id || null, kpId: null };
    render();
  }

  function openSubject(id) {
    if (!subjectById[id]) return;
    view = { name: 'subject', id: id, kpId: null };
    render();
  }

  function openReader(chId, kpId) {
    var ch = chapterById[chId];
    if (!ch) return;
    var subj = subjectById[ch.subjectId];
    var idx = subj.chapterIds.indexOf(ch.id);
    pushRecent({
      type: 'reader',
      dedupe: 'reader:' + ch.id,
      chapterId: ch.id,
      text: '阅读「' + ch.title + '」',
      sub: subj.name + ' · 第 ' + (idx + 1) + ' 章'
    });
    view = { name: 'reader', id: ch.id, kpId: kpId || null };
    render();
  }

  function toggleFav(chId) {
    if (!chapterById[chId]) return;
    var at = state.favorites.indexOf(chId);
    var on;
    if (at >= 0) { state.favorites.splice(at, 1); on = false; }
    else { state.favorites.push(chId); on = true; }
    Array.prototype.forEach.call(app.querySelectorAll('[data-action="toggle-fav"]'), function (b) {
      if (b.getAttribute('data-id') !== chId) return;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var lbl = b.getAttribute('aria-label') || '';
      if (lbl.indexOf('收藏') === 0 || lbl.indexOf('取消收藏') === 0) {
        b.setAttribute('aria-label', on ? lbl.replace(/^收藏/, '取消收藏') : lbl.replace(/^取消收藏/, '收藏'));
      }
    });
    scheduleSave();
    toast(on ? '已收藏本章' : '已取消收藏');
  }

  function setMastery(chId, st) {
    var ch = chapterById[chId];
    if (!ch || ['new', 'learning', 'mastered'].indexOf(st) < 0) return;
    if (st === 'new') delete state.mastery[chId];
    else state.mastery[chId] = st;
    if (st !== 'new') {
      var subj = subjectById[ch.subjectId];
      var idx = subj.chapterIds.indexOf(chId);
      pushRecent({
        type: 'mastery',
        dedupe: 'mastery:' + chId,
        chapterId: chId,
        mastered: st === 'mastered',
        state: st,
        text: (st === 'mastered' ? '已掌握「' : '正在学习「') + ch.title + '」',
        sub: subj.name + ' · 第 ' + (idx + 1) + ' 章'
      });
    }
    render(true);
    toast(st === 'mastered' ? '已标记为「已掌握」' : st === 'learning' ? '已标记为「学习中」' : '已重置为「未学」');
  }

  function saveExamDate(val) {
    if (!val || !/^\d{4}-\d{2}-\d{2}$/.test(val)) { toast('请选择考试日期'); return; }
    if (parseDate(val) < startOfToday()) { toast('考试日期不能早于今天'); return; }
    state.examDate = val;
    scheduleSave();
    render();
    toast('考试日期已更新');
  }

  /* ── EVENT HANDLERS ────────────────────────────────────── */
  function handleAction(action, t) {
    var id = t.getAttribute('data-id');
    switch (action) {
      case 'nav': nav(t.getAttribute('data-view')); break;
      case 'open-subject': if (id) openSubject(id); break;
      case 'open-reader': if (id) openReader(id, null); break;
      case 'open-kp': var kp = kpById[id]; if (kp) openReader(kp.chapterId, kp.id); break;
      case 'open-question': if (questionById[id]) openSheet('question', { qid: id }); break;
      case 'open-exam-date': openSheet('exam-date'); break;
      case 'open-qr': openSheet('qr'); break;
      case 'lib-filter': state.ui.filter = id || 'all'; state.ui.query = ''; view = { name: 'library', id: null, kpId: null }; render(); break;
      case 'lib-clear':
        state.ui.query = '';
        state.ui.filter = 'all';
        render(true);
        var inp = document.getElementById('libSearch');
        if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }
        break;
      case 'toggle-fav': toggleFav(id); break;
      case 'set-mastery': setMastery(id, t.getAttribute('data-state')); break;
      case 'practice-chapter': startChapterPractice(id); break;
      case 'practice-question': startQuestionPractice(t.getAttribute('data-qid')); break;
      case 'pick-images': var fi = document.getElementById('fileInput'); if (fi) fi.click(); break;
      case 'remove-image': removeImage(id); break;
      case 'clear-images': state.builder.images = []; render(true); toast('已清空图片'); break;
      case 'analyze-images': startAnalysis(); break;
      case 'cancel-analysis': stopAnalysis(); render(true); toast('已取消解析'); break;
      case 'pick-subject': pickSubject(id); break;
      case 'add-point': addPoint(); break;
      case 'delete-point': deletePoint(id); break;
      case 'builder-step': builderStep(parseInt(t.getAttribute('data-step'), 10)); break;
      case 'count-dec': changeCount(t.getAttribute('data-key'), -1); break;
      case 'count-inc': changeCount(t.getAttribute('data-key'), 1); break;
      case 'set-difficulty': setDifficulty(t.getAttribute('data-value')); break;
      case 'set-duration': setDuration(parseInt(t.getAttribute('data-value'), 10)); break;
      case 'generate-paper': generatePaper(); break;
      case 'open-paper': openPaper(id); break;
      case 'delete-paper': openSheet('delete-paper', { id: id }); break;
      case 'confirm-delete-paper': deletePaper(id); break;
      case 'exit-exam': openSheet('exit'); break;
      case 'confirm-exit': view = { name: 'papers', id: null, kpId: null }; render(); toast('作答进度已保存'); break;
      case 'pick-option': pickOption(t.getAttribute('data-qid'), parseInt(t.getAttribute('data-index'), 10)); break;
      case 'toggle-flag': toggleFlag(t.getAttribute('data-qid')); break;
      case 'prev-question': moveQuestion(-1); break;
      case 'next-question': moveQuestion(1); break;
      case 'open-answers': openSheet('answers'); break;
      case 'ask-submit': openSheet('submit'); break;
      case 'jump-question': jumpQuestion(parseInt(t.getAttribute('data-index'), 10)); break;
      case 'confirm-submit': submitCurrent(false); break;
      case 'retake-paper': retakePaper(id); break;
      case 'remove-wrong': removeWrong(t.getAttribute('data-qid')); break;
      case 'add-wrong': addWrong(t.getAttribute('data-qid')); break;
      case 'wrong-clear': openSheet('wrong-clear'); break;
      case 'confirm-clear-wrong': state.wrong = {}; render(); toast('错题本已清空'); break;
      default: break;
    }
  }

  phoneScreen.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-action], [data-sheet-action]') : null;
    if (!t) return;
    if (t.hasAttribute('data-sheet-action')) {
      closeSheet();
      return;
    }
    var action = t.getAttribute('data-action');
    if (action === 'save-exam-date') {
      var dateInput = document.getElementById('examDateInput');
      var val = dateInput ? dateInput.value : '';
      closeSheet(true);
      saveExamDate(val);
      return;
    }
    if (action === 'qr-pick') {
      var qfi = document.getElementById('qrFileInput');
      if (qfi) qfi.click();
      return;
    }
    if (action === 'qr-sample') {
      scanSampleQr(t.getAttribute('data-id'));
      return;
    }
    if (sheet) closeSheet(true);
    handleAction(action, t);
  });

  phoneScreen.addEventListener('change', function (e) {
    var el = e.target.closest ? e.target.closest('[data-change="qr-file"]') : null;
    if (!el) return;
    handleQrFile(el.files && el.files[0]);
    el.value = '';
  });

  phoneContent.addEventListener('input', function (e) {
    var el = e.target.closest ? e.target.closest('[data-input]') : null;
    if (!el) return;
    var kind = el.getAttribute('data-input');
    if (kind === 'lib-search') {
      state.ui.query = el.value;
      if (el.value.trim()) { state.ui.filter = 'all'; syncLibChips(); }
      updateLibResults();
      var c = document.getElementById('libClear');
      if (c) c.hidden = !el.value;
    } else if (kind === 'point-text') {
      var p = findPoint(el.getAttribute('data-id'));
      if (p) { p.text = el.value; scheduleSave(); }
    } else if (kind === 'paper-title') {
      state.builder.title = el.value;
      scheduleSave();
    }
  });

  phoneContent.addEventListener('change', function (e) {
    var el = e.target.closest ? e.target.closest('[data-change]') : null;
    if (!el) return;
    var kind = el.getAttribute('data-change');
    var id = el.getAttribute('data-id');
    if (kind === 'files') {
      var files = el.files;
      handleFiles(files);
      el.value = '';
    } else if (kind === 'point-include') {
      var p = findPoint(id);
      if (p) { p.include = !!el.checked; render(true); }
    } else if (kind === 'point-chapter') {
      var pc = findPoint(id);
      if (pc) {
        if (pc.chapterId !== el.value) { pc.chapterId = el.value; pc.kpId = null; }
        render(true);
      }
    }
  });

  /* Drag & drop onto upload zone */
  phoneContent.addEventListener('dragover', function (e) {
    e.preventDefault();
    var z = e.target.closest ? e.target.closest('.upload-zone') : null;
    if (z) z.classList.add('is-drag');
  });
  phoneContent.addEventListener('dragleave', function (e) {
    var z = e.target.closest ? e.target.closest('.upload-zone') : null;
    if (z) z.classList.remove('is-drag');
  });
  phoneContent.addEventListener('drop', function (e) {
    e.preventDefault();
    var z = e.target.closest ? e.target.closest('.upload-zone') : null;
    if (!z) return;
    z.classList.remove('is-drag');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  });

  /* Follow-the-finger sheen on glass cards */
  phoneScreen.addEventListener('pointermove', function (e) {
    var card = e.target.closest ? e.target.closest('.shine') : null;
    if (!card) return;
    var r = card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet) {
      closeSheet();
    }
  });

  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') saveNow();
  });

  /* ── Boot ──────────────────────────────────────────────── */
  render();
  if (!storage) {
    setTimeout(function () { toast('本地存储不可用，本次记录仅在当前会话中保留'); }, 500);
  }
})();
