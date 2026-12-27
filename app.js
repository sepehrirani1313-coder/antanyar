/* آنتن‌یار — منطق برنامه */
(function () {
  'use strict';

  var D = APP.DATA;
  var view = document.getElementById('view');
  var toastEl = document.getElementById('toast');
  var crashEl = document.getElementById('crash');

  /* ---------------- crash overlay ---------------- */
  function showCrash(msg) {
    if (!crashEl) return;
    crashEl.hidden = false;
    crashEl.innerHTML = '<strong>خطایی در برنامه رخ داد</strong><div style="direction:ltr;white-space:pre-wrap">'
      + String(msg).replace(/</g, '&lt;') + '</div>';
    var b = document.createElement('button');
    b.className = 'btn btn--sm';
    b.style.cssText = 'margin-top:14px;direction:rtl';
    b.textContent = 'بستن';
    b.addEventListener('click', function () { crashEl.hidden = true; });
    crashEl.appendChild(b);
  }
  window.addEventListener('error', function (e) {
    showCrash((e.message || 'خطای ناشناخته') + '\n' + (e.filename || '') + ':' + (e.lineno || ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    showCrash('Promise: ' + (e.reason && e.reason.message ? e.reason.message : String(e.reason)));
  });

  /* ---------------- helpers ---------------- */
  var FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  function fa(n) { return String(n).replace(/\d/g, function (d) { return FA_DIGITS[+d]; }); }
  function enDigits(s) {
    return String(s || '')
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  /* مثل esc ولی [[کد]] را به کد لاتین راست‌به‌چپ‌نشکن تبدیل می‌کند */
  function rich(s) {
    return esc(s).replace(/\[\[(.+?)\]\]/g, function (_, c) {
      return '<bdi class="code">' + c + '</bdi>';
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function parseISO(iso) { return new Date(iso + 'T00:00:00'); }
  function addDaysISO(iso, n) {
    var d = parseISO(iso);
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function dayDiff(fromISO, toISO) {
    return Math.round((parseISO(toISO) - parseISO(fromISO)) / 86400000);
  }
  function faDate(iso) {
    try {
      return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })
        .format(parseISO(iso));
    } catch (e) { return iso; }
  }
  function luhnValid(d) {
    var sum = 0, alt = false;
    for (var i = d.length - 1; i >= 0; i--) {
      var n = +d[i];
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n; alt = !alt;
    }
    return d.length > 0 && sum % 10 === 0;
  }
  function imeiCheckDigit(first14) {
    var sum = 0;
    for (var i = 0; i < 14; i++) {
      var n = +first14[i];
      if (i % 2 === 1) { n *= 2; if (n > 9) n -= 9; }
      sum += n;
    }
    return String((10 - (sum % 10)) % 10);
  }
  function fmtImei(d) {
    if (!d) return '';
    if (d.length <= 8) return d;
    if (d.length <= 14) return d.slice(0, 8) + ' ' + d.slice(8);
    return d.slice(0, 8) + ' ' + d.slice(8, 14) + ' ' + d.slice(14);
  }
  function modelInfo(id) {
    for (var g = 0; g < D.modelGroups.length; g++) {
      var ms = D.modelGroups[g].models;
      for (var i = 0; i < ms.length; i++) if (ms[i].id === id) return ms[i];
    }
    return null;
  }
  function methodInfo(id) {
    for (var i = 0; i < D.methods.length; i++) if (D.methods[i].id === id) return D.methods[i];
    return null;
  }
  function telHref(code) { return 'tel:' + code.replace(/#/g, '%23'); }
  function uid() {
    try { if (crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }
  function copyText(t) {
    if (!t) return;
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
        toast('کپی شد');
      } catch (e) { toast('کپی نشد'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { toast('کپی شد'); }, fallback);
    } else fallback();
  }
  function downloadFile(name, content, type) {
    try {
      var blob = new Blob([content], { type: type });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      return true;
    } catch (e) { toast('دانلود نشد؛ متن را کپی کن'); return false; }
  }

  /* ---------------- visits counter ---------------- */
  var VISITS_BASE = 'https://abacus.jasoncameron.dev';
  var VISITS_PATH = '/antanyar-u5wv/visits';
  var visitsValue = null;
  function isVisitOptOut() {
    try { return localStorage.getItem('antanyar.optout') === '1'; } catch (e) { return false; }
  }
  function visitsFetch(action) {
    return fetch(VISITS_BASE + '/' + action + VISITS_PATH, { cache: 'no-store' })
      .then(function (r) { return r.json(); });
  }
  function applyVisitValue(j) {
    if (j && typeof j.value === 'number') {
      visitsValue = j.value;
      try { localStorage.setItem('antanyar.visits', String(j.value)); } catch (e) { }
    } else if (j && j.error === 'Key not found') {
      visitsValue = 0;
      try { localStorage.setItem('antanyar.visits', '0'); } catch (e) { }
    }
    refreshVisitUI();
  }
  function refreshVisitUI() {
    var el = document.getElementById('visit-count');
    if (el) el.textContent = (visitsValue == null ? '—' : fa(visitsValue));
  }
  function recordVisit() {
    try {
      var v = parseInt(localStorage.getItem('antanyar.visits') || '', 10);
      if (!isNaN(v)) visitsValue = v;
    } catch (e) { }
    var last = '';
    try { last = localStorage.getItem('antanyar.visitdate') || ''; } catch (e) { }
    var today = todayISO();
    var skipHit = location.protocol === 'file:' || location.hostname.indexOf('--preview.') > -1;
    var p;
    if (!skipHit && !isVisitOptOut() && last !== today) {
      p = visitsFetch('hit');
      try { localStorage.setItem('antanyar.visitdate', today); } catch (e) { }
    } else {
      p = visitsFetch('get');
    }
    p.then(applyVisitValue, function () { });
  }

  /* ---------------- state ---------------- */
  var KEY = 'antanyar.v1';
  var defaultState = {
    modelId: '', imei: '', status: 'unknown', activatedAt: '', antenna: 'unknown',
    hasSecond: '', priority: '', traveler: null, checkedAt: ''
  };
  var state = loadState();
  function loadState() {
    var s = {};
    Object.keys(defaultState).forEach(function (k) { s[k] = defaultState[k]; });
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      Object.keys(defaultState).forEach(function (k) { if (raw[k] !== undefined) s[k] = raw[k]; });
    } catch (e) { }
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }

  function countdownInfo() {
    if (state.status !== 'illegal' || !state.activatedAt) return null;
    var today = todayISO();
    var deadline = addDaysISO(state.activatedAt, 30);
    var left = dayDiff(today, deadline);
    var dayNo = Math.min(30, Math.max(1, 31 - left));
    return { left: left, dayNo: dayNo, deadline: deadline, expired: left <= 0 };
  }

  /* ---------------- wizard logic ---------------- */
  function recommend(s) {
    var m = modelInfo(s.modelId);
    var checkm8 = !!(m && m.checkm8);
    var hasAndroid = s.hasSecond === 'android';
    var hasAnySecond = s.hasSecond === 'android' || s.hasSecond === 'iphone';
    var out = [];
    function add(id, score, reason) { if (score > 0) out.push({ id: id, score: score, reason: reason }); }

    if (hasAndroid) {
      add('bridge',
        4 + (s.priority === 'calls' ? 3 : 0) + (s.antenna !== 'works' ? 1 : 0)
        - (s.priority === 'safe' ? 1 : 0) - (s.priority === 'internet' ? 1 : 0),
        'گوشی اندروید داری؛ آیتل سریع‌ترین راه برای برگشتن تماس و کد پیامکی روی آیفون است.');
    }

    if (hasAnySecond) {
      add('secondphone',
        3 + (s.priority === 'safe' ? 3 : 0) + (s.priority === 'cost' ? 2 : 0)
        + (s.priority === 'internet' ? 2 : 0) + (s.antenna === 'works' ? 1 : 0) - (s.priority === 'calls' ? 1 : 0),
        'گوشی دوم رجیسترشده داری؛ این روش امن‌ترین و بی‌دردسرترین است.');
    }

    add('gadget',
      (hasAnySecond ? 0 : 1) + (s.antenna !== 'works' ? 1 : 0) + (s.priority === 'calls' ? 1 : 0)
      - (s.priority === 'safe' ? 1 : 0),
      'برای وقتی است که گوشی دوم نداری و اپ واسطه هم نمی‌خواهی؛ ولی بازارش ناپایدار است.');

    add('tricks',
      (s.antenna === 'cut' ? 3 : 1) + (s.antenna === 'works' ? 2 : 0) + (s.priority === 'cost' ? 2 : 0),
      'همین حالا و رایگان؛ برای برگرداندن فوری آنتن امتحانش کن (موقت است).');

    add('official',
      (s.traveler === 1 ? 4 : 0) + (s.priority === 'safe' ? 2 : 0) + (s.antenna === 'new' ? 2 : 0)
      + (s.status === 'illegal' ? 1 : 0),
      s.traveler === 1 ? 'پاسپورت مسافرتی داری؛ ثبت رسمی خیال آدم را راحت می‌کند.'
        : 'به پاسپورت مسافرتی نیاز دارد و در ۱۴۰۵ هزینه‌اش سنگین است.');

    add('imei',
      (checkm8 ? 3 : -3) + (s.priority === 'cost' ? 1 : 0) - (s.priority === 'safe' ? 1 : 0) - 1,
      checkm8 ? 'مدل تو قدیمی است و تغییر IMEI از نظر فنی ممکن است؛ ولی ریسک قانونی دارد.'
        : 'مدل تو جدید است؛ تغییر IMEI روی آن عملاً ممکن نیست.');

    add('esim',
      (s.priority === 'internet' ? 2 : 0) + (hasAnySecond ? 0 : 1) - 1,
      'فقط اینترنت می‌دهد؛ اگر اینترنت می‌خواهی امتحانش کن.');

    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 3);
  }

  function wizardSteps(draft) {
    var steps = ['model', 'antenna', 'status'];
    if (draft.status !== 'legal') steps.push('date');
    steps.push('second', 'priority', 'traveler');
    return steps;
  }
  var wiz = null;
  var wizStep = 0;
  function resetWizard() {
    wiz = {};
    Object.keys(defaultState).forEach(function (k) { wiz[k] = state[k]; });
    if (!wiz.antenna) wiz.antenna = 'unknown';
    if (!wiz.status) wiz.status = 'unknown';
    wizStep = 0;
  }

  /* ---------------- profile (.mobileconfig) ---------------- */
  function buildProfile(apn, ipMask) {
    var u1 = uid(), u2 = uid(), safeApn = esc(apn);
    var mask = (ipMask === '1' ? '1' : (ipMask === '2' ? '2' : '3'));
    return '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n' +
      '<plist version="1.0">\n<dict>\n' +
      '  <key>PayloadContent</key>\n  <array>\n    <dict>\n' +
      '      <key>PayloadDisplayName</key><string>Cellular</string>\n' +
      '      <key>PayloadIdentifier</key><string>com.apple.cellular</string>\n' +
      '      <key>PayloadType</key><string>com.apple.cellular</string>\n' +
      '      <key>PayloadUUID</key><string>' + u1 + '</string>\n' +
      '      <key>PayloadVersion</key><integer>1</integer>\n' +
      '      <key>APNs</key>\n      <array>\n        <dict>\n' +
      '          <key>AllowedProtocolMask</key><integer>' + mask + '</integer>\n' +
      '          <key>AllowedProtocolMaskInDomesticRoaming</key><integer>' + mask + '</integer>\n' +
      '          <key>AllowedProtocolMaskInRoaming</key><integer>' + mask + '</integer>\n' +
      '          <key>AuthenticationType</key><string>PAP</string>\n' +
      '          <key>DefaultProtocolMask</key><integer>' + mask + '</integer>\n' +
      '          <key>EnableXLAT464</key><true/>\n' +
      '          <key>Name</key><string>' + safeApn + '</string>\n' +
      '          <key>ProxyServer</key><string></string>\n' +
      '          <key>Username</key><string></string>\n' +
      '        </dict>\n        <dict>\n' +
      '          <key>AllowedProtocolMask</key><integer>' + mask + '</integer>\n' +
      '          <key>AllowedProtocolMaskInDomesticRoaming</key><integer>' + mask + '</integer>\n' +
      '          <key>AllowedProtocolMaskInRoaming</key><integer>' + mask + '</integer>\n' +
      '          <key>AuthenticationType</key><string>CHAP</string>\n' +
      '          <key>DefaultProtocolMask</key><integer>' + mask + '</integer>\n' +
      '          <key>EnableXLAT464</key><true/>\n' +
      '          <key>Name</key><string>' + safeApn + '</string>\n' +
      '          <key>Username</key><string></string>\n' +
      '        </dict>\n      </array>\n' +
      '      <key>AttachAPN</key>\n      <dict>\n' +
      '        <key>AllowedProtocolMask</key><integer>' + mask + '</integer>\n' +
      '        <key>AuthenticationType</key><string>PAP</string>\n' +
      '        <key>Name</key><string>' + safeApn + '</string>\n' +
      '        <key>Username</key><string></string>\n' +
      '      </dict>\n' +
      '    </dict>\n  </array>\n' +
      '  <key>PayloadDisplayName</key><string>پروفایل آنتن ' + safeApn + '</string>\n' +
      '  <key>PayloadIdentifier</key><string>ir.antanyar.profile.' + safeApn.replace(/[^A-Za-z0-9._-]/g, '') + '</string>\n' +
      '  <key>PayloadOrganization</key><string>آنتن‌یار</string>\n' +
      '  <key>PayloadRemovalDisallowed</key><false/>\n' +
      '  <key>PayloadType</key><string>Configuration</string>\n' +
      '  <key>PayloadUUID</key><string>' + u2 + '</string>\n' +
      '  <key>PayloadVersion</key><integer>1</integer>\n' +
      '</dict>\n</plist>\n';
  }

  /* ---------------- ics reminder ---------------- */
  function icsUtc(d) {
    return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }
  function downloadIcs() {
    if (!state.activatedAt) { toast('اول تاریخ اولین اتصال را ثبت کن'); return; }
    var deadline = addDaysISO(state.activatedAt, 30);
    var start = new Date(deadline + 'T09:00:00');
    var end = new Date(start.getTime() + 30 * 60000);
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AntanYar//FA', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + uid() + '@antanyar.local',
      'DTSTAMP:' + icsUtc(new Date()),
      'DTSTART:' + icsUtc(start),
      'DTEND:' + icsUtc(end),
      'SUMMARY:پایان مهلت ۳۰ روزه رجیستری آیفون',
      'DESCRIPTION:امروز آخرین روز آنتن گوشی ثبت‌نشده است. یکی از روش‌های آنتن‌یار را انتخاب کن.',
      'BEGIN:VALARM', 'TRIGGER:-P3D', 'ACTION:DISPLAY', 'DESCRIPTION:۳ روز تا قطع آنتن آیفون', 'END:VALARM',
      'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:امروز آخرین روز مهلت رجیستری است', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ];
    if (downloadFile('registry-deadline.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8')) {
      toast('فایل تقویم ساخته شد');
    }
  }

  /* ---------------- shared render bits ---------------- */
  function statusChip() {
    if (state.status === 'legal') return '<span class="chip chip--ok"><svg><use href="#i-check"></use></svg>قانونی</span>';
    if (state.status === 'illegal') return '<span class="chip chip--warn"><svg><use href="#i-alert"></use></svg>ثبت‌نشده</span>';
    return '<span class="chip">نامشخص</span>';
  }
  function statusLabel() {
    if (state.status === 'legal') return 'قانونی — ثبت‌شده در همتا';
    if (state.status === 'illegal') return 'ثبت‌نشده — مهلت ۳۰ روزه';
    return 'هنوز استعلام نگرفته‌ای';
  }
  function antennaLabel() {
    if (state.antenna === 'works') return 'آنتن دارد';
    if (state.antenna === 'cut') return 'آنتن قطع شده';
    if (state.antenna === 'new') return 'گوشی نو؛ هنوز فعال نشده';
    return 'نامشخص';
  }
  function icon(id) { return '<svg><use href="#' + id + '"></use></svg>'; }
  function pageHead(title, sub, back) {
    return '<div class="page-head">' +
      (back ? '<a class="back-btn" href="' + back + '" aria-label="بازگشت">' + icon('i-back') + '</a>' : '') +
      '<div><h1>' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>';
  }

  /* =========================================================
     VIEWS
  ========================================================= */

  /* ---------- home ---------- */
  function renderHome() {
    var m = modelInfo(state.modelId);
    var info = countdownInfo();
    var html = '';

    var isEmpty = !state.modelId && !state.imei && state.status === 'unknown';
    if (isEmpty) {
      html += '<section class="card card--accent hero hero__empty">' +
        '<h2 class="hero__title">' + icon('i-signal') + 'اول وضعیت گوشیت را مشخص کنیم</h2>' +
        '<p>مدل گوشی، نتیجهٔ استعلام و تاریخ اولین اتصال را بگو تا بگویم کدام روش برای تو مناسب است و چند روز مهلت داری.</p>' +
        '<div class="btn-row">' +
        '<a class="btn btn--primary" href="#/wizard">' + icon('i-compass') + 'تشخیص وضعیت</a>' +
        '<a class="btn" href="#/check">' + icon('i-card') + 'استعلام رجیستری</a>' +
        '</div></section>';
    } else {
      html += '<section class="card card--accent hero">' +
        '<div class="hero__row"><div>' +
        '<h2 class="hero__title">' + icon('i-signal') + 'وضعیت گوشی من</h2>' +
        '<p class="hero__sub">' + (m ? esc(m.label) : 'مدل ثبت نشده') + '</p>' +
        '</div>' + statusChip() + '</div>' +
        '<dl class="kv">' +
        '<dt>IMEI</dt><dd>' + (state.imei ? '<bdi class="code">' + esc(fmtImei(state.imei)) + '</bdi>' : '—') + '</dd>' +
        '<dt>وضعیت</dt><dd>' + statusLabel() + '</dd>' +
        '<dt>آنتن</dt><dd>' + antennaLabel() + '</dd>' +
        (state.activatedAt && state.status !== 'legal' ? '<dt>اولین اتصال</dt><dd>' + faDate(state.activatedAt) + '</dd>' : '') +
        '</dl>' +
        '<div class="btn-row mt-12">' +
        '<a class="btn btn--sm" href="#/wizard">' + icon('i-compass') + 'ویرایش / تشخیص</a>' +
        '<a class="btn btn--sm" href="#/check">' + icon('i-card') + 'استعلام</a>' +
        '</div></section>';

      if (info) {
        var progress = Math.max(0, Math.min(1, info.left / 30));
        var C = 2 * Math.PI * 48;
        var offset = C * (1 - progress);
        html += '<section class="card">' +
          '<div class="hero__row"><div>' +
          '<h3>مهلت ۳۰ روزه</h3>' +
          '<p>' + (info.expired ? 'مهلت تمام شده؛ آنتن قطع می‌شود یا شده است.' : 'روز ' + fa(info.dayNo) + ' از ۳۰ — تا پایان مهلت: ' + faDate(info.deadline)) + '</p>' +
          '</div></div>' +
          '<div class="countdown">' +
          '<div class="ring"><svg viewBox="0 0 112 112">' +
          '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fe0b0"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>' +
          '<circle class="ring__bg" cx="56" cy="56" r="48"/>' +
          '<circle class="ring__fg" cx="56" cy="56" r="48" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + offset.toFixed(1) + '"/>' +
          '</svg><div class="ring__center"><span class="ring__num">' + fa(Math.max(0, info.left)) + '</span><span class="ring__unit">روز مانده</span></div></div>' +
          '<div class="countdown__body"><strong>' + (info.expired ? 'مهلت تمام شده' : 'برای آنتن این گوشی وقت داری') + '</strong>' +
          '<span>یادآور را به تقویم آیفون اضافه کن تا ۳ روز قبل و روز آخر خبردار شوی.</span>' +
          '<button class="btn btn--sm" data-act="ics">' + icon('i-calendar') + 'افزودن یادآور به تقویم</button>' +
          '</div></div></section>';
      } else if (state.status === 'legal') {
        html += '<div class="callout callout--info mt-12">' + icon('i-shield') +
          '<div><strong>گوشی‌ات قانونی است</strong>کاری لازم نیست؛ فقط اگر دست‌دوم خریدی مطمئن شو انتقال مالکیت در همتا انجام شده است.</div></div>';
      } else if (state.status === 'illegal') {
        html += '<div class="callout callout--warn mt-12">' + icon('i-clock') +
          '<div><strong>تاریخ اولین اتصال را ثبت کن</strong>تا شمارش ۳۰ روز و یادآور تقویم فعال شود. از «ویرایش / تشخیص» تاریخ را وارد کن.</div></div>';
      }
    }

    html += '<div class="section">' +
      '<div class="section-title"><h2>دسترسی سریع</h2></div>' +
      '<div class="grid-2">' +
      '<a class="quick" href="' + telHref('*#06#') + '"><span class="quick__ico">' + icon('i-sim') + '</span><strong>نمایش IMEI</strong><span class="quick__sub">کد <bdi class="code">*#06#</bdi> را بگیر</span></a>' +
      '<a class="quick" href="#/check"><span class="quick__ico">' + icon('i-card') + '</span><strong>استعلام همتا</strong><span class="quick__sub">کد <bdi class="code">*7777#</bdi> و ثبت نتیجه</span></a>' +
      '<a class="quick" href="#/tools/profile"><span class="quick__ico">' + icon('i-bolt') + '</span><strong>پروفایل آنتن</strong><span class="quick__sub">ساخت و نصب mobileconfig</span></a>' +
      '<a class="quick" href="#/wizard"><span class="quick__ico">' + icon('i-compass') + '</span><strong>کدام روش؟</strong><span class="quick__sub">تشخیص بر اساس وضعیت تو</span></a>' +
      '</div></div>';

    html += '<div class="section"><div class="section-title"><h2>یادت باشه</h2></div>' +
      '<div class="callout">' + icon('i-clock') + '<div><strong>۳۰ روز مهلت</strong>گوشی ثبت‌نشده از اولین اتصال به شبکه ۳۰ روز آنتن دارد؛ بعد از آن اپراتور سرویسش را قطع می‌کند.</div></div>' +
      '<div class="callout">' + icon('i-info') + '<div><strong>هیچ اپی به‌تنهایی آنتن نمی‌دهد</strong>رجیستری را اپراتور اعمال می‌کند. اپ‌ها فقط پل هستند یا راهنما؛ در بخش «روش‌ها» واقعیت هر روش را ببین.</div></div>' +
      '<div class="callout">' + icon('i-card') + '<div><strong>قبل از خرید دست‌دوم</strong>با <bdi class="code">*7777#</bdi> استعلام بگیر و انتقال مالکیت را بخواه.</div></div>' +
      '</div>';

    html += '<p class="foot-note">آنتن‌یار یک راهنمای مستقل است؛ نه وابسته به اپراتور یا سامانهٔ همتا. اطلاعات را خودت هم بررسی کن.</p>';
    return html;
  }

  /* ---------- methods list ---------- */
  function renderMethods() {
    var html = pageHead('روش‌های دور زدن رجیستری', 'کدام‌شان به وضعیت تو می‌خورد؟');
    D.methods.forEach(function (mt) {
      html += '<button class="method-card" data-go="#/method/' + mt.id + '">' +
        '<span class="method-card__ico">' + icon(mt.icon) + '</span>' +
        '<span class="method-card__body"><strong>' + esc(mt.title) + '</strong><p>' + esc(mt.tagline) + '</p>' +
        '<span class="method-card__meta">' + mt.chips.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') + '</span></span>' +
        icon('i-chev') + '</button>';
    });
    html += '<div class="callout callout--info mt-12">' + icon('i-compass') +
      '<div><strong>نمی‌دانی کدام؟</strong>بخش «تشخیص» را باز کن؛ با چند سؤال، بهترین گزینه‌ها را رتبه‌بندی می‌کند.</div></div>';
    return html;
  }

  /* ---------- method detail ---------- */
  function renderMethod(id) {
    var mt = methodInfo(id);
    if (!mt) return pageHead('پیدا نشد', '', '#/methods') + '<div class="card"><p>این روش وجود ندارد.</p></div>';
    var html = pageHead(esc(mt.title), esc(mt.tagline), '#/methods');
    html += '<section class="card card--accent">' +
      '<div class="btn-row">' +
      mt.chips.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') +
      '</div>' +
      '<p class="mt-12">' + rich(mt.intro) + '</p>' +
      '</section>';

    html += '<section class="card"><h3>مشخصات</h3><dl class="kv">' +
      mt.facts.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') +
      '</dl></section>';

    html += '<section class="card"><h3>قدم‌به‌قدم</h3><ol class="steps">' +
      mt.steps.map(function (s) { return '<li><strong>' + rich(s.t) + '</strong><span>' + rich(s.d) + '</span></li>'; }).join('') +
      '</ol></section>';

    if (mt.needs && mt.needs.length) {
      html += '<section class="card"><h3>چه چیزهایی لازم است؟</h3><ul class="tick-list tick-list--warn">' +
        mt.needs.map(function (n) { return '<li>' + rich(n) + '</li>'; }).join('') + '</ul></section>';
    }
    if (mt.pros && mt.pros.length) {
      html += '<section class="card"><h3>خوبی‌ها</h3><ul class="tick-list">' +
        mt.pros.map(function (n) { return '<li>' + rich(n) + '</li>'; }).join('') + '</ul></section>';
    }
    if (mt.cons && mt.cons.length) {
      html += '<section class="card"><h3>مشکل‌ها و محدودیت‌ها</h3><ul class="tick-list tick-list--bad">' +
        mt.cons.map(function (n) { return '<li>' + rich(n) + '</li>'; }).join('') + '</ul></section>';
    }
    (mt.warnings || []).forEach(function (w) {
      var cls = w.level === 'danger' ? 'callout--danger' : (w.level === 'warn' ? 'callout--warn' : 'callout--info');
      var ic = w.level === 'danger' ? 'i-alert' : (w.level === 'warn' ? 'i-alert' : 'i-info');
      html += '<div class="callout ' + cls + '">' + icon(ic) + '<div><strong>' + rich(w.title) + '</strong>' + rich(w.text) + '</div></div>';
    });
    html += '<section class="card mt-12"><h3>جمع‌بندی</h3><p>' + rich(mt.verdict) + '</p></section>';

    if (mt.sources && mt.sources.length) {
      html += '<section class="card"><h3>منبع</h3>' +
        mt.sources.map(function (s) {
          return '<p><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '</a></p>';
        }).join('') + '</section>';
    }
    html += '<div class="btn-row mt-12"><a class="btn btn--primary" href="#/wizard">' + icon('i-compass') + 'این روش به من می‌خورد؟</a>' +
      '<a class="btn" href="#/methods">' + icon('i-layers') + 'همهٔ روش‌ها</a></div>';
    return html;
  }

  /* ---------- wizard ---------- */
  function renderWizard() {
    if (location.hash === '#/wizard/done') return renderWizardDone();
    if (!wiz) resetWizard();
    var steps = wizardSteps(wiz);
    if (wizStep >= steps.length) wizStep = steps.length - 1;
    var step = steps[wizStep];
    var total = steps.length;
    var html = pageHead('کدام روش برای من؟', 'سؤال ' + fa(wizStep + 1) + ' از ' + fa(total), wizStep > 0 ? null : '#/home');
    html += '<div class="wizard-progress">' + steps.map(function (_, i) {
      return '<i class="' + (i <= wizStep ? 'is-on' : '') + '"></i>';
    }).join('') + '</div>';

    if (step === 'model') {
      html += '<div class="card"><h3>مدل آیفونت چیست؟</h3>' +
        '<p>روی «تنظیمات ← عمومی ← دربارهٔ گوشی» یا روی جعبه نوشته شده. مدل برای تشخیص تغییر IMEI لازم است.</p>' +
        '<div class="field"><span>مدل</span><select id="wiz-model">' +
        '<option value="">انتخاب کن…</option>' +
        D.modelGroups.map(function (g) {
          return '<optgroup label="' + esc(g.label) + '">' + g.models.map(function (mm) {
            return '<option value="' + mm.id + '"' + (wiz.modelId === mm.id ? ' selected' : '') + '>' + esc(mm.label) + '</option>';
          }).join('') + '</optgroup>';
        }).join('') + '</select></div>' +
        '<div class="btn-row mt-12"><button class="btn btn--primary" data-act="wiz-model">' + icon('i-check') + 'ادامه</button></div></div>';
    } else if (step === 'antenna') {
      html += '<div class="card"><h3>الان گوشی چه وضعیتی دارد؟</h3>' +
        wizardChoice('antenna', 'works', 'آنتن دارد', 'سیم‌کارت می‌اندازم و آنتن می‌دهد') +
        wizardChoice('antenna', 'cut', 'آنتن قطع شده', 'سیم‌کارت آنتن ندارد یا وصل نمی‌شود') +
        wizardChoice('antenna', 'new', 'گوشی نو است', 'هنوز سیم‌کارت نگذاشته‌ام یا فعال نشده') +
        wizardChoice('antenna', 'unknown', 'نمی‌دانم', 'بعداً امتحان می‌کنم') + '</div>';
    } else if (step === 'status') {
      html += '<div class="card"><h3>استعلام همتا چه گفت؟</h3>' +
        wizardChoice('status', 'legal', 'قانونی است', 'پیامک گفته شناسه جزء شناسه‌های قانونی ثبت‌شده است') +
        wizardChoice('status', 'illegal', 'ثبت‌نشده است', 'پیامک گفته شناسه دستگاه قانونی نیست') +
        wizardChoice('status', 'unknown', 'استعلام نگرفته‌ام', 'الان با کد [[*7777#]] می‌گیری') + '</div>' +
        '<div class="callout callout--info">' + icon('i-card') +
        '<div><strong>استعلام سریع</strong>IMEI را با <bdi class="code">*#06#</bdi> ببین و بعد <bdi class="code">*7777#</bdi> را بگیر و گزینهٔ ۱ را بزن. <a href="#/check">راهنمای کامل</a></div></div>';
    } else if (step === 'date') {
      var def = wiz.activatedAt || (wiz.antenna === 'new' ? todayISO() : '');
      if (wiz.antenna === 'new' && !wiz.activatedAt) { wiz.activatedAt = def; }
      html += '<div class="card"><h3>اولین روز اتصال به شبکه</h3>' +
        '<p>روزی که برای اولین بار سیم‌کارت انداختی و گوشی آنتن داد (یا اگر گوشی نو است و هنوز آنتن نداده، امروز). شمارش ۳۰ روز از همین روز است.</p>' +
        '<div class="field"><span>تاریخ <button class="btn btn--sm btn--ghost" data-act="wiz-today">امروز</button></span>' +
        '<input type="date" id="wiz-date" value="' + esc(def) + '"></div>' +
        '<div class="btn-row mt-12">' +
        '<button class="btn btn--primary" data-act="wiz-date">' + icon('i-check') + 'ادامه</button>' +
        '<button class="btn" data-act="wiz-back">' + icon('i-back') + 'قبلی</button></div></div>';
    } else if (step === 'second') {
      html += '<div class="card"><h3>گوشی دوم رجیسترشده داری؟</h3>' +
        wizardChoice('hasSecond', 'android', 'بله، اندروید', 'اندروید ۱۲ به بالا') +
        wizardChoice('hasSecond', 'iphone', 'بله، آیفون', 'آیفون قدیمی رجیسترشده') +
        wizardChoice('hasSecond', 'none', 'نه، فقط همین گوشی', '') + '</div>';
    } else if (step === 'priority') {
      html += '<div class="card"><h3>مهم‌ترین نیازت چیست؟</h3>' +
        wizardChoice('priority', 'calls', 'تماس و پیامک', 'کدهای بانکی و تماس‌های مهم باید بیاید') +
        wizardChoice('priority', 'internet', 'فقط اینترنت', 'تماس مهم نیست؛ وای‌فای و دیتا بس است') +
        wizardChoice('priority', 'safe', 'امنیت و سادگی', 'نمی‌خواهم ریسک دسترسی‌های حساس را بپذیرم') +
        wizardChoice('priority', 'cost', 'کمترین هزینه', 'هزینهٔ اضافه نمی‌دهم') + '</div>';
    } else if (step === 'traveler') {
      html += '<div class="card"><h3>پاسپورت مسافرتی داری؟</h3>' +
        '<p>اگر گوشی را خودت از سفر آورده‌ای و پاسپورت با مهر ورود داری، می‌توانی با پرداخت حقوق ورودی آن را رسمی رجیستر کنی.</p>' +
        wizardChoice('traveler', '1', 'بله', 'پاسپورت با مهر ورود دارم') +
        wizardChoice('traveler', '0', 'نه', 'گوشی را از بازار یا واسطه کرده‌ام') + '</div>';
    }

    if (step !== 'model' && step !== 'date') {
      html += '<div class="btn-row mt-12"><button class="btn" data-act="wiz-back">' + icon('i-back') + 'قبلی</button></div>';
    }
    return html;
  }
  function wizardChoice(key, val, title, sub) {
    var on = String(wiz[key]) === String(val);
    return '<button class="choice' + (on ? ' is-on' : '') + '" data-act="wiz-choose" data-key="' + key + '" data-v="' + val + '">' +
      '<span class="choice__t">' + rich(title) + (sub ? '<span class="choice__s">' + rich(sub) + '</span>' : '') + '</span>' + icon('i-chev') + '</button>';
  }

  function renderWizardDone() {
    if (!state.priority) { wiz = null; wizStep = 0; location.hash = '#/wizard'; return ''; }
    var m = modelInfo(state.modelId);
    var html = pageHead('نتیجهٔ تشخیص', 'بر اساس جواب‌هایی که دادی');
    if (state.status === 'legal') {
      html += '<section class="card card--accent">' +
        '<span class="chip chip--ok">' + icon('i-check') + 'قانونی</span>' +
        '<h3 class="mt-8">گوشی‌ات قانونی است</h3>' +
        '<p>ثبت‌شده در همتا؛ آنتن نمی‌پرد. فقط اگر دست‌دوم خریده‌ای مطمئن شو انتقال مالکیت انجام شده است.</p>' +
        '<div class="btn-row mt-12"><a class="btn btn--primary" href="#/methods">' + icon('i-layers') + 'دیدن روش‌ها</a>' +
        '<a class="btn" href="#/wizard">' + icon('i-compass') + 'تغییر جواب‌ها</a></div></section>';
      return html;
    }
    if (state.status === 'unknown') {
      html += '<div class="callout callout--info">' + icon('i-info') +
        '<div><strong>اول استعلام بگیر</strong>نتیجه را در بخش استعلام ثبت کن تا تشخیص دقیق‌تر شود. <a href="#/check">استعلام رجیستری</a></div></div>';
    }
    var recs = recommend(state);
    if (!recs.length) {
      html += '<section class="card"><h3>پیشنهاد مشخصی پیدا نشد</h3><p>به بخش «روش‌ها» سر بزن و یکی را انتخاب کن.</p></section>';
    }
    recs.forEach(function (r, i) {
      var mt = methodInfo(r.id);
      if (!mt) return;
      html += '<section class="card result-card' + (i === 0 ? ' card--accent' : '') + '">' +
        '<span class="rank">' + (i === 0 ? 'پیشنهاد اول' : (i === 1 ? 'پیشنهاد دوم' : 'پیشنهاد سوم')) + '</span>' +
        '<h3>' + esc(mt.title) + '</h3>' +
        '<p>' + esc(r.reason) + '</p>' +
        '<p class="mt-8"><span class="chip">' + esc(mt.chips[0]) + '</span> <span class="chip">' + esc(mt.chips[1]) + '</span></p>' +
        '<a class="btn btn--primary btn--block" href="#/method/' + mt.id + '">' + icon('i-chev') + 'راهنمای این روش</a>' +
        '</section>';
    });
    if (m && m.checkm8) {
      html += '<div class="callout mt-12">' + icon('i-shield') +
        '<div><strong>مدل قدیمی</strong>مدل تو از سری checkm8 است؛ تغییر IMEI از نظر فنی ممکن است، ولی ریسک قانونی دارد.</div></div>';
    }
    html += '<div class="btn-row mt-12"><a class="btn" href="#/methods">' + icon('i-layers') + 'همهٔ روش‌ها</a>' +
      '<button class="btn" data-act="wiz-restart">' + icon('i-compass') + 'تغییر جواب‌ها</button></div>';
    html += '<p class="foot-note">این پیشنهاد بر اساس جواب‌های توست و جای تصمیم خودت را نمی‌گیرد.</p>';
    return html;
  }

  /* ---------- check (استعلام) ---------- */
  function renderCheck() {
    var html = pageHead('استعلام و ثبت نتیجه', 'سه قدم تا مشخص شدن وضعیت', '#/home');

    html += '<section class="card"><h3>۱. IMEI را پیدا کن</h3>' +
      '<p>کد <bdi class="code">*#06#</bdi> را شماره‌گیری کن؛ IMEI ۱۵ رقمی روی صفحه می‌آید. (گوشی دو سیم‌کارته دو IMEI نشان می‌دهد؛ اولی را بردار.)</p>' +
      '<div class="btn-row mt-8"><a class="btn" href="' + telHref('*#06#') + '">' + icon('i-phone') + 'نمایش IMEI</a></div>' +
      '<div class="field"><span>IMEI <em class="sub" id="chk-hint"></em></span>' +
      '<div class="input-group"><input id="chk-imei" dir="ltr" inputmode="numeric" autocomplete="off" placeholder="12345678 123456 7" value="' + esc(fmtImei(state.imei)) + '">' +
      '<button class="icon-btn" data-act="copy-imei" aria-label="کپی">' + icon('i-copy') + '</button></div>' +
      '<span class="sub">فقط رقم؛ فاصله‌ها خودش اضافه می‌شود.</span></div></section>';

    html += '<section class="card"><h3>۲. استعلام بگیر</h3>' +
      '<p>یکی از این راه‌ها را انتخاب کن:</p>' +
      '<ul class="tick-list mt-8">' +
      '<li><strong>کد دستوری:</strong> <bdi class="code">*7777#</bdi> را بگیر، گزینهٔ ۱ (استعلام اصالت) را بزن و IMEI را وارد کن؛ نتیجه پیامک می‌شود.</li>' +
      '<li><strong>پیامک:</strong> IMEI ۱۵ رقمی را به شمارهٔ <bdi class="code">7777</bdi> بفرست.</li>' +
      '<li><strong>سایت و اپ همتا:</strong> <a href="https://hamta.ntsw.ir" target="_blank" rel="noopener">hamta.ntsw.ir</a> یا اپلیکیشن همتا.</li>' +
      '</ul>' +
      '<div class="btn-row mt-8">' +
      '<a class="btn btn--primary" href="' + telHref('*7777#') + '">' + icon('i-phone') + 'شماره‌گیری <bdi class="code">*7777#</bdi></a>' +
      '<a class="btn" href="sms:7777">' + icon('i-message') + 'پیامک به ۷۷۷۷</a>' +
      '<a class="btn" href="https://hamta.ntsw.ir" target="_blank" rel="noopener">' + icon('i-globe') + 'سایت همتا</a>' +
      '</div></section>';

    html += '<section class="card"><h3>۳. نتیجه چه بود؟</h3>' +
      '<p>متن پیامک را با یکی از این دو تطبیق بده:</p>' +
      '<div class="callout callout--info">' + icon('i-info') +
      '<div><strong>متن پیامک</strong>«شناسه دستگاه جزء شناسه‌های قانونی ثبت شده است» یعنی قانونی. «شناسه دستگاه قانونی نیست» یعنی ثبت‌نشده و بعد از ۳۰ روز آنتن قطع می‌شود.</div></div>' +
      '<div class="field"><span>تاریخ اولین اتصال به شبکه</span>' +
      '<input type="date" id="chk-date" value="' + esc(state.activatedAt || '') + '">' +
      '<span class="sub">اگر «قانونی نیست» را زدی، شمارش ۳۰ روز از این تاریخ شروع می‌شود. اگر نمی‌دانی، امروز را بگذار.</span></div>' +
      '<div class="btn-row mt-12">' +
      '<button class="btn" data-act="res-legal">' + icon('i-check') + 'قانونی است</button>' +
      '<button class="btn" data-act="res-illegal">' + icon('i-alert') + 'قانونی نیست</button>' +
      '</div>' +
      '</section>';

    html += '<p class="foot-note">استعلام رایگان است. اگر در متن پیامک جملهٔ «این دستگاه قبلاً با یک سیم‌کارت روشن شده است» بود، گوشی کارکرده است.</p>';
    return html;
  }

  /* ---------- tools hub ---------- */
  function renderTools() {
    var items = [
      ['#/tools/profile', 'i-bolt', 'پروفایل آنتن (mobileconfig)', 'تنظیم APN و XLAT464 برای برگرداندن داده'],
      ['#/tools/imei', 'i-sim', 'ابزار IMEI', 'اعتبارسنجی، رقم کنترلی، کپی و ذخیره'],
      ['#/tools/codes', 'i-phone', 'کدهای دستوری و دایورت', 'نمایش IMEI، استعلام، دایورت'],
      ['#/tools/faq', 'i-info', 'پرسش‌های پرتکرار', 'جواب کوتاه سؤال‌های رایج'],
      ['#/tools/about', 'i-globe', 'منابع و درباره', 'منابع، تاریخ بازبینی و پاک‌کردن داده‌ها']
    ];
    var html = pageHead('ابزارها', 'چیزهای کوچکی که به کارت می‌آیند');
    items.forEach(function (it) {
      html += '<button class="method-card" data-go="' + it[0] + '">' +
        '<span class="method-card__ico">' + icon(it[1]) + '</span>' +
        '<span class="method-card__body"><strong>' + esc(it[2]) + '</strong><p>' + esc(it[3]) + '</p></span>' +
        icon('i-chev') + '</button>';
    });
    html += '<p class="foot-note">همه‌چیز داخل همین اپ انجام می‌شود و داده‌هایت فقط روی همین گوشی می‌ماند.</p>';
    return html;
  }

  /* ---------- profile tool ---------- */
  var opId = 'mcinet';
  var customApn = '';
  var ipMode = '3';
  function currentApn() {
    if (opId === 'custom') {
      var c = (customApn || '').replace(/[^A-Za-z0-9._-]/g, '');
      return c || 'mcinet';
    }
    for (var i = 0; i < D.operators.length; i++) if (D.operators[i].id === opId) return D.operators[i].apn;
    return 'mcinet';
  }
  function renderProfile() {
    var html = pageHead('پروفایل آنتن', 'برگرداندن داده و آنتن با تنظیمات شبکه', '#/tools');
    html += '<section class="card">' +
      '<p>این فایل تنظیمات iOS (<bdi class="code">.mobileconfig</bdi>) است که APN اپراتور، حالت IP و گزینهٔ XLAT464 را تنظیم می‌کند. بعضی فروشنده‌ها همین را به نام «تنظیمات ویژهٔ دور زدن رجیستری» می‌فروشند؛ این‌جا رایگان است. هر بار که می‌سازی UUID جدید می‌گیرد.</p>' +
      '<div class="field"><span>اپراتور سیم‌کارت</span><select id="op-select">' +
      D.operators.map(function (o) {
        return '<option value="' + o.id + '"' + (opId === o.id ? ' selected' : '') + '>' + esc(o.label) + ' — ' + esc(o.apn) + '</option>';
      }).join('') +
      '<option value="custom"' + (opId === 'custom' ? ' selected' : '') + '>دلخواه…</option>' +
      '</select></div>' +
      '<div class="field' + (opId === 'custom' ? '' : ' hide') + '" id="custom-apn-wrap"><span>APN دلخواه</span>' +
      '<input id="custom-apn" dir="ltr" autocomplete="off" placeholder="mcinet" value="' + esc(customApn) + '"></div>' +
      '<div class="field"><span>حالت IP</span><select id="ip-select">' +
      '<option value="3"' + (ipMode === '3' ? ' selected' : '') + '>IPv4 + IPv6 (پیش‌فرض)</option>' +
      '<option value="2"' + (ipMode === '2' ? ' selected' : '') + '>فقط IPv6 (برای مشکل اینترنت ایرانسل)</option>' +
      '<option value="1"' + (ipMode === '1' ? ' selected' : '') + '>فقط IPv4</option>' +
      '</select></div>' +
      '<div class="btn-row mt-12">' +
      '<button class="btn btn--primary" data-act="profile-download">' + icon('i-download') + 'دریافت پروفایل</button>' +
      '<button class="btn" data-act="profile-copy">' + icon('i-copy') + 'کپی متن پروفایل</button>' +
      '</div>' +
      '<div class="callout callout--warn">' + icon('i-alert') +
      '<div><strong>مهم</strong>نصب پروفایل در iOS فقط از Safari درست کار می‌کند. اگر این اپ را داخل مرورگر داخلی می‌بینی، صفحه را در Safari باز کن.</div></div>' +
      '</section>';

    html += '<section class="card"><h3>نصب پروفایل</h3><ol class="steps">' +
      '<li><strong>ریست شبکه</strong><span>قبل از نصب: Settings → General → Transfer or Reset iPhone → Reset → Reset Network Settings.</span></li>' +
      '<li><strong>دریافت</strong><span>اپراتور و حالت IP را انتخاب کن و «دریافت پروفایل» را بزن؛ در پیام Allow، گزینهٔ Allow را انتخاب کن.</span></li>' +
      '<li><strong>نصب</strong><span>Settings → Profile Downloaded → Install → رمز گوشی → دوباره Install.</span></li>' +
      '<li><strong>فعال‌سازی</strong><span>Settings → Cellular → Cellular Data: دیتا رومینگ (Data Roaming) و VoLTE را روشن کن و حالت شبکه را روی 5G یا LTE بگذار؛ گوشی را خاموش و روشن کن.</span></li>' +
      '<li><strong>تثبیت</strong><span>یک‌بار حالت پرواز را ۵ ثانیه روشن و خاموش کن. اگر باز هم خبری نبود، پروفایل را حذف کن و با UUID جدید دوباره بساز و نصب کن.</span></li>' +
      '</ol></section>';

    html += '<section class="card"><h3>نکته‌های تازه</h3><ul class="tick-list">' +
      '<li>فقط یک سیم‌کارت در گوشی باشد؛ دو سیم‌کارت هم‌زمان معمولاً آنتن را خراب می‌کند.</li>' +
      '<li>مشکل اینترنت (به‌خصوص ایرانسل): حالت IP را روی IPv6 بگذار و دوباره تست کن.</li>' +
      '<li>اگر نیمه‌شب آنتن می‌پرد، حالت شبکه را روی 2G بگذار؛ در بعضی موارد خودش تا صبح برمی‌گردد.</li>' +
      '<li>برای برگرداندن سریع آنتن در طول روز می‌توانی از شورتکات آماده استفاده کنی: <a href="https://www.icloud.com/shortcuts/9b2f6b908fb74058b2b1bf3ed4d08451" target="_blank" rel="noopener">شورتکات Anten</a> — در اپ Shortcuts نصب و اجرا می‌شود.</li>' +
      '</ul></section>';

    html += '<section class="card"><h3>حذف پروفایل</h3>' +
      '<p>Settings → General → VPN &amp; Device Management → پروفایل → Remove Profile.</p>' +
      '<div class="callout callout--info">' + icon('i-info') +
      '<div><strong>یادت باشه</strong>این پروفایل رجیستری را دور نمی‌زند و اثرش موقتی است؛ فقط تنظیمات داده را عوض می‌کند و با حذف پروفایل به حالت قبل برمی‌گردد.</div></div>' +
      '</section>';
    return html;
  }

  /* ---------- prices & registry costs ---------- */
  function fmtToman(n) {
    if (n == null) return '—';
    try { return Number(n).toLocaleString('fa-IR') + ' تومان'; } catch (e) { return fa(n) + ' تومان'; }
  }
  function renderPrices() {
    var P = (APP.PRICES || {});
    var html = pageHead('قیمت و رجیستری', 'رجیستری: ' + (P.updated ? esc(P.updated) : '—') + (P.marketUpdated ? ' • بازار: ' + esc(P.marketUpdated) : ''));
    html += '<section class="card card--accent">' +
      '<p>' + esc(P.note || '') + '</p>' +
      (P.source ? '<p class="mt-8"><a href="' + esc(P.source.url) + '" target="_blank" rel="noopener">' + esc(P.source.label) + '</a></p>' : '') +
      (P.marketSource ? '<p><a href="' + esc(P.marketSource.url) + '" target="_blank" rel="noopener">' + esc(P.marketSource.label) + '</a></p>' : '') +
      '<div class="callout callout--info">' + icon('i-info') +
      '<div><strong>قیمت بازار</strong>فعلاً فقط برای مدل‌هایی که منبع معتبر داشتند پر شده (قیمت رجیسترشده)؛ بقیه به‌زودی. قیمت‌ها روزانه نوسان دارند.</div></div>' +
      '</section>';
    (P.stopped || []).forEach(function (s) {
      html += '<div class="callout callout--warn">' + icon('i-alert') +
        '<div><strong>' + esc(s.label) + '</strong>' + esc(s.note) + '</div></div>';
    });
    html += '<div class="section-title mt-12"><h2>هزینهٔ رجیستری مسافری</h2><span>' + fa((P.models || []).length) + ' مدل</span></div>';
    (P.models || []).forEach(function (m) {
      html += '<div class="pm-row">' +
        '<div class="pm-row__head"><div class="pm-row__name">' + esc(m.label) + (m.priceLabel ? '<small>' + esc(m.priceLabel) + '</small>' : '') + '</div>' +
        (m.family ? '<span class="chip">' + esc(m.family) + '</span>' : '') + '</div>' +
        '<div class="pm-row__nums">' +
        '<div class="pm-num pm-num--reg"><span>رجیستری مسافری</span><strong>' + fmtToman(m.reg) + '</strong></div>' +
        '<div class="pm-num"><span>قیمت بازار (رجیسترشده)</span><strong class="' + (m.market == null ? 'muted' : '') + '">' + fmtToman(m.market) + '</strong>' + (m.marketNote ? '<small>' + esc(m.marketNote) + '</small>' : '') + '</div>' +
        '</div></div>';
    });
    html += '<p class="foot-note">هزینه‌ها با نرخ روز گمرک عوض می‌شود؛ قبل از پرداخت در سامانهٔ همتا یا گمرک بررسی کن. این صفحه فقط راهنمای تقریبی است.</p>';
    return html;
  }

  /* ---------- IMEI tool ---------- */
  function renderImeiTool() {
    var html = pageHead('ابزار IMEI', 'بررسی و ذخیرهٔ شناسهٔ گوشی', '#/tools');
    html += '<section class="card">' +
      '<div class="field"><span>IMEI ۱۵ رقمی <em class="sub" id="imei-hint"></em></span>' +
      '<div class="input-group"><input id="imei-input" dir="ltr" inputmode="numeric" autocomplete="off" placeholder="12345678 123456 7" value="' + esc(fmtImei(state.imei)) + '">' +
      '<button class="icon-btn" data-act="imei-paste" aria-label="چسباندن">' + icon('i-copy') + '</button></div>' +
      '<span class="sub">IMEI را با <bdi class="code">*#06#</bdi> ببین. فاصله‌ها را خودم اضافه می‌کنم.</span></div>' +
      '<div class="btn-row mt-12">' +
      '<button class="btn btn--primary" data-act="imei-save">' + icon('i-check') + 'ذخیره در وضعیت من</button>' +
      '<a class="btn" href="' + telHref('*#06#') + '">' + icon('i-phone') + 'نمایش IMEI</a>' +
      '</div>' +
      '<div class="btn-row mt-8"><button class="btn btn--sm" data-act="imei-complete" id="imei-complete-btn">تکمیل رقم کنترلی</button>' +
      '<button class="btn btn--sm" data-act="imei-copy">' + icon('i-copy') + 'کپی IMEI</button></div>' +
      '</section>';
    html += '<section class="card"><h3>IMEI چیست؟</h3>' +
      '<p>شناسهٔ ۱۵ رقمی دستگاه که اپراتور بر اساس آن رجیستری را اعمال می‌کند: ۸ رقم اول TAC (مدل)، ۶ رقم بعد سریال و رقم آخر رقم کنترلی است. IMEI-SV شانزده‌رقمی است ولی برای استعلام، همان ۱۵ رقم را می‌فرستند.</p></section>';
    return html;
  }

  /* ---------- codes tool ---------- */
  var fwdNumber = '';
  function renderCodes() {
    var html = pageHead('کدهای دستوری', 'نمایش IMEI، استعلام و دایورت', '#/tools');
    var rows = [
      ['نمایش IMEI', 'در هر گوشی: [[*#06#]]', '*#06#'],
      ['استعلام و خدمات همتا', 'گزینهٔ ۱ = استعلام اصالت', '*7777#'],
      ['لغو دایورت همهٔ تماس‌ها', 'روی خطی که سیم‌کارتش در گوشی دوم است', '##21#']
    ];
    html += '<section class="card"><h3>کدهای آماده</h3>';
    rows.forEach(function (r) {
      html += '<div class="divider"></div>' +
        '<strong>' + esc(r[0]) + '</strong>' +
        '<p class="small">' + rich(r[1]) + '</p>' +
        '<div class="btn-row mt-8"><a class="btn btn--sm btn--primary" href="' + telHref(r[2]) + '">' + icon('i-phone') + 'شماره‌گیری</a>' +
        '<button class="btn btn--sm" data-act="copy" data-text="' + esc(r[2]) + '">' + icon('i-copy') + '<bdi class="code">' + esc(r[2]) + '</bdi></button></div>';
    });
    html += '<div class="divider"></div>' +
      '<strong>پیامک استعلام</strong><p class="small">IMEI را به ۷۷۷۷ بفرست.</p>' +
      '<div class="btn-row mt-8"><a class="btn btn--sm" href="sms:7777">' + icon('i-message') + 'باز کردن پیامک</a></div>' +
      '</section>';

    html += '<section class="card"><h3>سازندهٔ کد دایورت</h3>' +
      '<p>شمارهٔ مقصد را وارد کن تا کد دایورت همهٔ تماس‌ها ساخته شود: <bdi class="code">*21*شماره#</bdi></p>' +
      '<div class="field"><span>شمارهٔ مقصد</span><input id="fwd-input" dir="ltr" inputmode="tel" autocomplete="off" placeholder="09121234567" value="' + esc(fwdNumber) + '"></div>' +
      '<div id="fwd-out" class="mt-8"></div>' +
      '</section>';
    html += '<div class="callout callout--info">' + icon('i-info') +
      '<div><strong>دایورت چطور است؟</strong>کد روی خطی گرفته می‌شود که سیم‌کارتش داخل گوشی رجیسترشده است. اگر اپراتور کد <bdi class="code">*21</bdi> را نپذیرفت، کد فعال‌سازی دایورت اپراتورت را از سایتش بگیر.</div></div>';
    return html;
  }

  /* ---------- FAQ ---------- */
  function renderFaq() {
    var html = pageHead('پرسش‌های پرتکرار', 'جواب کوتاه و بی‌تعارف', '#/tools');
    D.faq.forEach(function (f, i) {
      html += '<details class="acc"' + (i === 0 ? ' open' : '') + '><summary>' + rich(f.q) + icon('i-chev') + '</summary>' +
        '<div class="acc__body"><p>' + rich(f.a) + '</p></div></details>';
    });
    return html;
  }

  /* ---------- about ---------- */
  function renderAbout() {
    var html = pageHead('منابع و درباره', 'آخرین بازبینی محتوا: ' + esc(D.updated), '#/tools');
    html += '<section class="card card--accent">' +
      '<h3>آنتن‌یار چیست؟</h3>' +
      '<p>یک راهنمای مستقل برای کسی که آیفونش در ایران رجیستر نشده است: استعلام، شمارش مهلت ۳۰ روزه، مقایسهٔ صادقانهٔ روش‌ها، پروفایل آنتن و کدهای دستوری. هیچ اپی به‌تنهایی آنتن نمی‌دهد؛ پس این‌جا دنبال معجزه نگرد — دنبال تصمیم درست بگرد.</p>' +
      '</section>';
    html += '<section class="card"><h3>منابع</h3>';
    D.sources.forEach(function (s) {
      html += '<div class="divider"></div>' +
        '<p><span class="chip">' + esc(s.org) + '</span> ' + (s.date && s.date !== '—' ? '<span class="small muted">' + esc(s.date) + '</span>' : '') + '</p>' +
        '<p><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a></p>';
    });
    html += '</section>';
    html += '<div class="callout callout--warn">' + icon('i-alert') +
      '<div><strong>سلب مسئولیت</strong>قوانین، هزینه‌ها و رفتار اپراتورها تغییر می‌کند. این اپ مشاورهٔ عمومی است، نه وکالت یا تضمین. تغییر IMEI ریسک قانونی دارد و استفاده از اپ‌های واسطه مسئولیت امنیتی خودش را دارد.</div></div>';
    html += '<section class="card"><h3>نصب روی صفحهٔ اصلی</h3>' +
      '<p>در Safari دکمهٔ اشتراک‌گذاری (مربع با فلش) را بزن و «Add to Home Screen» را انتخاب کن؛ آنتن‌یار مثل یک اپ باز می‌شود و آفلاین هم کار می‌کند.</p></section>';
    html += '<section class="card"><h3>آمار بازدید</h3>' +
      '<p><span class="visit-num" id="visit-count">' + (visitsValue == null ? '—' : fa(visitsValue)) + '</span> <span class="small muted">بازدید</span></p>' +
      '<p class="small">هر مرورگر در روز فقط یک بار شمرده می‌شود؛ بدون کوکی و بدون شناسه. عدد عمومی است؛ برای دیدن عدد تازه دکمهٔ به‌روزرسانی را بزن.</p>' +
      '<div class="btn-row mt-8">' +
      '<button class="btn btn--sm" data-act="visit-refresh">' + icon('i-globe') + 'به‌روزرسانی عدد</button>' +
      '<button class="btn btn--sm" data-act="visit-toggle">' + (isVisitOptOut() ? 'فعال کردن شمارش بازدید من' : 'بازدیدهای خودم را نشمار') + '</button>' +
      '</div></section>';
    html += '<section class="card"><h3>داده‌های من</h3>' +
      '<p>همه‌چیز فقط در همین گوشی (localStorage) ذخیره می‌شود و جایی فرستاده نمی‌شود.</p>' +
      '<div class="btn-row mt-8"><button class="btn btn--danger btn--sm" data-act="clear-data">' + icon('i-trash') + 'پاک کردن داده‌های من</button></div></section>';
    html += '<p class="foot-note">ساخته‌شده برای آیفون‌های بدون آنتن؛ با نگاهی منصفانه به همهٔ راه‌ها.</p>';
    return html;
  }

  /* =========================================================
     ROUTER
  ========================================================= */
  function route() {
    var raw = (location.hash || '#/home').replace(/^#\/?/, '');
    if (!raw) raw = 'home';
    var parts = raw.split('/');
    var name = parts[0] || 'home';
    var arg = parts[1] ? decodeURIComponent(parts[1]) : '';

    var html = '';
    var tab = 'home';
    var title = 'آنتن‌یار | همراه دور زدن رجیستری آیفون';
    if (name === 'home') { html = renderHome(); tab = 'home'; }
    else if (name === 'methods') { html = renderMethods(); tab = 'methods'; title = 'روش‌ها | آنتن‌یار'; }
    else if (name === 'method') {
      var mt = methodInfo(arg);
      html = renderMethod(arg); tab = 'methods';
      if (mt) title = mt.title + ' | آنتن‌یار';
    }
    else if (name === 'wizard') { html = renderWizard(); tab = 'wizard'; title = (arg === 'done' ? 'نتیجهٔ تشخیص' : 'تشخیص وضعیت') + ' | آنتن‌یار'; }
    else if (name === 'prices') { html = renderPrices(); tab = 'prices'; title = 'قیمت رجیستری | آنتن‌یار'; }
    else if (name === 'check') { html = renderCheck(); tab = 'home'; title = 'استعلام رجیستری | آنتن‌یار'; }
    else if (name === 'tools') {
      tab = 'tools';
      var toolTitles = { profile: 'پروفایل آنتن', imei: 'ابزار IMEI', codes: 'کدهای دستوری', faq: 'پرسش‌های پرتکرار', about: 'منابع و درباره' };
      if (arg === 'profile') html = renderProfile();
      else if (arg === 'prices') html = renderPrices();
      else if (arg === 'imei') html = renderImeiTool();
      else if (arg === 'codes') html = renderCodes();
      else if (arg === 'faq') html = renderFaq();
      else if (arg === 'about') html = renderAbout();
      else html = renderTools();
      title = (toolTitles[arg] || 'ابزارها') + ' | آنتن‌یار';
    }
    else { html = renderHome(); tab = 'home'; }

    document.title = title;
    view.innerHTML = html;
    window.scrollTo(0, 0);
    var tabLinks = document.querySelectorAll('#tabs a');
    for (var i = 0; i < tabLinks.length; i++) {
      var on = tabLinks[i].getAttribute('data-tab') === tab;
      tabLinks[i].classList.toggle('is-on', on);
      if (on) tabLinks[i].setAttribute('aria-current', 'page');
      else tabLinks[i].removeAttribute('aria-current');
    }
    afterRender(name, arg);
  }

  function afterRender(name, arg) {
    if (name === 'check') setupCheck();
    if (name === 'tools' && arg === 'imei') setupImeiTool();
    if (name === 'tools' && arg === 'codes') setupCodes();
    if (name === 'tools' && arg === 'profile') setupProfile();
  }

  /* ---------------- per-view wiring ---------------- */
  function sanitizeImeiInput(input) {
    var digits = enDigits(input.value).replace(/\D/g, '').slice(0, 15);
    input.value = fmtImei(digits);
    return digits;
  }
  function imeiHint(digits) {
    if (!digits) return { text: '', cls: '' };
    if (digits.length === 15) {
      return luhnValid(digits)
        ? { text: 'IMEI معتبر است', cls: 'is-ok' }
        : { text: 'رقم کنترلی درست نیست', cls: 'is-bad' };
    }
    if (digits.length === 14) {
      return { text: 'یک رقم مانده؛ رقم کنترلی باید ' + fa(imeiCheckDigit(digits)) + ' باشد', cls: '' };
    }
    return { text: fa(digits.length) + ' از ۱۵ رقم', cls: '' };
  }

  function setupCheck() {
    var input = document.getElementById('chk-imei');
    var hint = document.getElementById('chk-hint');
    var date = document.getElementById('chk-date');
    if (!input) return;
    function refresh() {
      var d = sanitizeImeiInput(input);
      state.imei = d; save();
      var h = imeiHint(d);
      hint.textContent = h.text; hint.className = 'sub ' + h.cls;
    }
    input.addEventListener('input', refresh);
    refresh();
    if (date) date.addEventListener('change', function () {
      state.activatedAt = date.value; save();
      if (date.value) toast('تاریخ ثبت شد: ' + faDate(date.value));
    });
  }

  function setupImeiTool() {
    var input = document.getElementById('imei-input');
    var hint = document.getElementById('imei-hint');
    if (!input) return;
    function refresh() {
      var d = sanitizeImeiInput(input);
      var h = imeiHint(d);
      hint.textContent = h.text; hint.className = 'sub ' + h.cls;
      var btn = document.getElementById('imei-complete-btn');
      if (btn) btn.classList.toggle('hide', d.length !== 14);
      currentImei = d;
    }
    var currentImei = '';
    input.addEventListener('input', refresh);
    refresh();
    window.__imeiToolGet = function () { return currentImei; };
  }

  function setupCodes() {
    var input = document.getElementById('fwd-input');
    if (!input) return;
    function draw() {
      var num = enDigits(input.value).replace(/\D/g, '').slice(0, 15);
      fwdNumber = num;
      var out = document.getElementById('fwd-out');
      if (!out) return;
      if (!num) { out.innerHTML = '<span class="small muted">شماره را بنویس تا کد ساخته شود.</span>'; return; }
      var code = '*21*' + num + '#';
      out.innerHTML = '<div class="callout">' + icon('i-phone') +
        '<div><strong><bdi class="code">' + esc(code) + '</bdi></strong>' +
        '<div class="btn-row mt-8"><a class="btn btn--sm btn--primary" href="' + telHref(code) + '">' + icon('i-phone') + 'شماره‌گیری کد دایورت</a>' +
        '<button class="btn btn--sm" data-act="copy" data-text="' + esc(code) + '">' + icon('i-copy') + 'کپی</button></div></div></div>';
    }
    input.addEventListener('input', draw);
    draw();
  }

  function setupProfile() {
    var sel = document.getElementById('op-select');
    var wrap = document.getElementById('custom-apn-wrap');
    var inp = document.getElementById('custom-apn');
    var ipSel = document.getElementById('ip-select');
    if (!sel) return;
    sel.addEventListener('change', function () {
      opId = sel.value;
      if (wrap) wrap.classList.toggle('hide', opId !== 'custom');
    });
    if (inp) inp.addEventListener('input', function () { customApn = inp.value; });
    if (ipSel) ipSel.addEventListener('change', function () { ipMode = ipSel.value; });
  }

  /* =========================================================
     ACTIONS (click delegation)
  ========================================================= */
  var actions = {
    'copy': function (el) { copyText(el.getAttribute('data-text')); },
    'copy-imei': function () { copyText(state.imei || ''); if (!state.imei) toast('اول IMEI را وارد کن'); },

    'ics': function () { downloadIcs(); },

    'res-legal': function () {
      state.status = 'legal'; state.checkedAt = todayISO(); save();
      toast('ثبت شد: قانونی');
      location.hash = '#/home';
    },
    'res-illegal': function () {
      var inp = document.getElementById('chk-date');
      state.status = 'illegal'; state.checkedAt = todayISO();
      state.activatedAt = (inp && inp.value) || state.activatedAt || todayISO();
      save();
      toast('ثبت شد: ثبت‌نشده');
      location.hash = '#/home';
    },

    'imei-save': function () {
      var d = window.__imeiToolGet ? window.__imeiToolGet() : '';
      if (d.length !== 15) { toast('IMEI باید ۱۵ رقم باشد'); return; }
      state.imei = d; save(); toast('IMEI ذخیره شد');
    },
    'imei-copy': function () {
      var d = window.__imeiToolGet ? window.__imeiToolGet() : '';
      if (!d) { toast('IMEI خالی است'); return; }
      copyText(d);
    },
    'imei-complete': function () {
      var d = window.__imeiToolGet || function () { return ''; };
      var digits = d();
      if (digits.length !== 14) return;
      var full = digits + imeiCheckDigit(digits);
      state.imei = full; save();
      var input = document.getElementById('imei-input');
      if (input) { input.value = fmtImei(full); input.dispatchEvent(new Event('input')); }
      toast('رقم کنترلی اضافه شد');
    },
    'imei-paste': function () {
      var input = document.getElementById('imei-input');
      if (!input) return;
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(function (t) {
          input.value = enDigits(t).replace(/\D/g, '').slice(0, 15);
          input.dispatchEvent(new Event('input'));
        }, function () { toast('دسترسی به کلیپ‌بورد نداد؛ دستی بچسبان'); });
      } else { toast('این مرورگر چسباندن خودکار ندارد'); }
    },

    'profile-download': function () {
      var apn = currentApn();
      var xml = buildProfile(apn, ipMode);
      if (downloadFile('anten-apn-' + apn + '.mobileconfig', xml, 'application/x-apple-aspen-config')) {
        toast('پروفایل ساخته شد؛ در Safari بازش کن');
      }
    },
    'profile-copy': function () { copyText(buildProfile(currentApn(), ipMode)); },

    'visit-refresh': function () {
      visitsFetch('get').then(function (j) {
        applyVisitValue(j);
        toast(visitsValue == null ? 'عددی برنگشت' : 'عدد تازه شد');
      }, function () { toast('فعلاً در دسترس نیست'); });
    },
    'visit-toggle': function () {
      var on = !isVisitOptOut();
      try { localStorage.setItem('antanyar.optout', on ? '1' : '0'); } catch (e) { }
      toast(on ? 'از این به بعد بازدید این مرورگر شمرده نمی‌شود' : 'شمارش بازدید فعال شد');
      route();
    },

    'wiz-restart': function () { resetWizard(); location.hash = '#/wizard'; },
    'wiz-back': function () { if (wizStep > 0) wizStep--; renderInPlaceWizard(); },
    'wiz-today': function () {
      var inp = document.getElementById('wiz-date');
      if (inp) inp.value = todayISO();
    },
    'wiz-date': function () {
      var inp = document.getElementById('wiz-date');
      var v = inp && inp.value ? inp.value : todayISO();
      wiz.activatedAt = v;
      advanceWizard();
    },
    'wiz-model': function () {
      var sel = document.getElementById('wiz-model');
      if (!sel || !sel.value) { toast('مدل را انتخاب کن'); return; }
      wiz.modelId = sel.value;
      advanceWizard();
    },
    'wiz-choose': function (el) {
      var key = el.getAttribute('data-key');
      var v = el.getAttribute('data-v');
      if (key === 'traveler') v = (v === '1' ? 1 : 0);
      wiz[key] = v;
      if (key === 'status' && v === 'illegal' && !wiz.activatedAt) wiz.activatedAt = todayISO();
      if (key === 'antenna' && v === 'new' && !wiz.activatedAt) wiz.activatedAt = todayISO();
      advanceWizard();
    },
    'clear-data': function () {
      if (!confirm('همهٔ داده‌های ذخیره‌شده (IMEI، وضعیت و جواب‌ها) پاک شود؟')) return;
      try { localStorage.removeItem(KEY); } catch (e) { }
      state = loadState();
      resetWizard();
      toast('پاک شد');
      location.hash = '#/home';
    }
  };

  function advanceWizard() {
    var steps = wizardSteps(wiz);
    if (wizStep >= steps.length - 1) {
      // commit
      var wasStatus = state.status;
      Object.keys(defaultState).forEach(function (k) { if (wiz[k] !== undefined) state[k] = wiz[k]; });
      if (wiz.status === 'illegal' && wasStatus !== 'illegal') state.checkedAt = todayISO();
      if (state.status === 'legal') state.activatedAt = '';
      save();
      wiz = null;
      wizStep = 0;
      location.hash = '#/wizard/done';
      return;
    }
    wizStep++;
    renderInPlaceWizard();
  }
  function renderInPlaceWizard() {
    view.innerHTML = renderWizard();
    window.scrollTo(0, 0);
  }

  /* delegate clicks */
  view.addEventListener('click', function (e) {
    var go = e.target.closest ? e.target.closest('[data-go]') : null;
    if (go) { location.hash = go.getAttribute('data-go'); return; }
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var fn = actions[el.getAttribute('data-act')];
    if (fn) { e.preventDefault(); fn(el, e); }
  });

  /* ---------------- boot ---------------- */
  /* اگر میزبان نشان «ساخته‌شده با فریمیلک» را داخل DOM تزریق کند، پنهانش کن */
  function hideHostBadge() {
    try {
      var badges = document.querySelectorAll('freemilk-badge');
      for (var j = 0; j < badges.length; j++) {
        if (badges[j].parentNode) badges[j].parentNode.removeChild(badges[j]);
      }
    } catch (err) { }
    var kids = document.body ? document.body.children : [];
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (!el || el.id === 'app' || el.id === 'toast' || el.id === 'crash') continue;
      var tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'SVG') continue;
      try {
        var cs = getComputedStyle(el);
        var r = el.getBoundingClientRect();
        var txt = (el.textContent || '').trim();
        var looks = /freemilk|فری\s*میلک|فریمیلک/i.test(tag + ' ' + txt + ' ' + el.id + ' ' + el.className);
        if (looks && (cs.position === 'fixed' || cs.position === 'sticky' || cs.position === 'absolute') && r.height < 140) {
          el.style.setProperty('display', 'none', 'important');
        }
      } catch (err) { }
    }
  }
  setTimeout(hideHostBadge, 300);
  setTimeout(hideHostBadge, 1200);
  setTimeout(hideHostBadge, 2600);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hideHostBadge);
  }
  if (window.MutationObserver) {
    try {
      new MutationObserver(function () { setTimeout(hideHostBadge, 60); })
        .observe(document.body, { childList: true });
    } catch (err) { }
  }

  var topbar = document.getElementById('topbar');
  window.addEventListener('scroll', function () {
    if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 4);
  }, { passive: true });
  window.addEventListener('hashchange', route);

  if (!location.hash) location.hash = '#/home';
  route();
  recordVisit();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        try { reg.update(); } catch (e) { }
      }).catch(function () { });
    });
  }
})();
