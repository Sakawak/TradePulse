/* ============================================================
   TradePulse v5.0 — Storage, Sanitization, Native HTTP & Export
   ============================================================ */
(function () {
  'use strict';

  var TP = window.TP = window.TP || {};

  TP.VERSION = '5.0';

  TP.KEYS = {
    PROF: 'tp50_prof',
    APIS: 'tp50_apis',
    ORCH: 'tp50_orch',
    LEDGER: 'tp50_ledger',
    WL: 'tp50_wl',
    ADVISOR: 'tp50_advisor',
    LEARN: 'tp50_learn',
    CHECKLIST: 'tp50_checklist'
  };

  TP.DEF_PROFILE = {
    exp: 'Intermediate',
    market: 'EGX',
    risk: 'Medium',
    budget: 'Free Only'
  };

  TP.DEF_APIS = [
    { id: 'yahoo', grp: 'data', name: 'Yahoo Finance Native', desc: 'Free live EGX (.CA), Tadawul (.SR) & US via CapacitorHttp (no key)', key: '', noKey: true, on: true, st: 'idle' },
    { id: 'finnhub', grp: 'data', name: 'Finnhub', desc: 'US quotes & financials', key: '', on: true, st: 'idle' },
    { id: 'alphavantage', grp: 'data', name: 'Alpha Vantage', desc: 'Global quotes & indicators', key: '', on: true, st: 'idle' },
    { id: 'massive', grp: 'data', name: 'Massive (Polygon.io)', desc: 'Aggregates & prev-close bars', key: '', on: true, st: 'idle' },
    { id: 'twelvedata', grp: 'data', name: 'Twelve Data', desc: 'EGX, Tadawul & US quotes', key: '', on: true, st: 'idle' },
    { id: 'newsapi', grp: 'data', name: 'NewsAPI', desc: 'Global & local business headlines', key: '', on: true, st: 'idle' },
    { id: 'gnews', grp: 'data', name: 'GNews (gnews.io)', desc: 'Live EGX, Tadawul & US stock headlines', key: '', on: true, st: 'idle' },
    { id: 'gemini', grp: 'ai', name: 'Google Gemini', desc: 'Comma-separated keys + auto-probe text models', key: '', on: true, model: 'gemini-2.5-flash', models: ['gemini-2.5-flash', 'gemini-2.5-pro'], st: 'idle' },
    { id: 'groq', grp: 'ai', name: 'Groq', desc: 'Ultra-fast reasoning + auto-probe chat models', key: '', on: true, model: 'llama-3.3-70b-versatile', models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'openai/gpt-oss-120b'], st: 'idle' },
    { id: 'openrouter', grp: 'ai', name: 'OpenRouter', desc: 'Multi-model router (:free prioritized)', key: '', on: false, model: 'meta-llama/llama-3.3-70b-instruct:free', models: ['meta-llama/llama-3.3-70b-instruct:free', 'google/gemini-2.0-flash-exp:free'], st: 'idle' },
    { id: 'deepseek', grp: 'ai', name: 'DeepSeek', desc: 'Quantitative reasoning', key: '', on: false, model: 'deepseek-chat', models: ['deepseek-chat', 'deepseek-reasoner'], st: 'idle' },
    { id: 'openai', grp: 'ai', name: 'OpenAI', desc: 'GPT-4o-mini / GPT-4o', key: '', on: false, model: 'gpt-4o-mini', models: ['gpt-4o-mini', 'gpt-4o'], st: 'idle' },
    { id: 'custom_ai', grp: 'ai', name: 'Custom AI Provider', desc: 'OpenAI-compatible Base URL + Model + Key', key: '', on: false, baseUrl: 'https://api.example.com/v1/chat/completions', model: 'custom-model', models: [], st: 'idle' }
  ];

  /* ---- DOM & Formatting Helpers ---- */
  TP.$ = function (id) { return document.getElementById(id); };

  TP.esc = function (str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  TP.safeUrl = function (url) {
    var u = String(url || '').trim();
    if (/^https?:\/\//i.test(u)) return u;
    return '';
  };

  TP.nowTime = function () {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0') + ':' +
      String(d.getSeconds()).padStart(2, '0');
  };

  TP.isoDate = function () {
    var d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  };

  TP.parseFirstNumber = function (val) {
    if (typeof val === 'number' && !isNaN(val)) return val;
    var m = String(val || '').match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : 0;
  };

  TP.currencyFor = function (mkt) {
    return mkt === 'EGX' ? 'EGP' : mkt === 'US' ? 'USD' : 'SAR';
  };

  TP.defaultFeeFor = function (mkt) {
    return mkt === 'EGX' ? 0.30 : mkt === 'Tadawul' ? 0.25 : 0.08;
  };

  /* ---- Safe LocalStorage ---- */
  TP.safeLoad = function (k, fb) {
    try {
      var raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fb;
    } catch (e) {
      return fb;
    }
  };

  TP.safeSave = function (k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch (e) {
      return false;
    }
  };

  TP.firstSaved = function (keys, fb) {
    for (var i = 0; i < keys.length; i++) {
      var v = TP.safeLoad(keys[i], null);
      if (v !== null && v !== undefined) return v;
    }
    return fb;
  };

  /* ---- Toast & Error Banner ---- */
  var toastTimer = null;
  TP.toast = function (msg) {
    try {
      var el = TP.$('toastEl');
      if (!el) return;
      el.textContent = String(msg || '');
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3000);
    } catch (e) {}
  };

  TP.showFatalError = function (msg) {
    try {
      var b = TP.$('errorBanner');
      var m = TP.$('errorMsg');
      if (m) m.textContent = 'Runtime Error: ' + String(msg || 'Unknown error');
      if (b) b.style.display = 'block';
    } catch (e) {}
  };

  /* ---- Debug Console ---- */
  TP.debugLogs = [];
  TP.logDbg = function (prov, msg, lvl, ms) {
    var lat = typeof ms === 'number' ? ' (' + ms + 'ms)' : '';
    TP.debugLogs.unshift({ ts: TP.nowTime(), prov: String(prov), txt: String(msg) + lat, lvl: lvl || 'info' });
    if (TP.debugLogs.length > 80) TP.debugLogs.pop();
    TP.renderDebug();
  };

  TP.renderDebug = function () {
    var el = TP.$('debugBox');
    if (!el) return;
    if (!TP.debugLogs.length) {
      el.textContent = 'No API requests logged yet.';
      return;
    }
    el.innerHTML = TP.debugLogs.map(function (l) {
      var cls = l.lvl === 'ok' ? 'lok' : l.lvl === 'err' ? 'lerr' : 'lwrn';
      return '<div>[' + TP.esc(l.ts) + '] <strong>' + TP.esc(l.prov) + '</strong>: <span class="' + cls + '">' + TP.esc(l.txt) + '</span></div>';
    }).join('');
  };

  /* ---- Capacitor Plugin Detectors ---- */
  TP.isNativeCapHttp = function () {
    return !!(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp &&
      typeof window.Capacitor.Plugins.CapacitorHttp.request === 'function');
  };

  TP.isNativeAndroid = function () {
    return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  };

  TP.getCapFilesystem = function () {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) || null;
  };

  TP.getCapShare = function () {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share) || null;
  };

  /* ---- Unified Timeout-Safe Fetch (CapacitorHttp on Native, fetch on Web) ---- */
  TP.smartFetch = async function (url, opts) {
    opts = opts || {};
    var method = (opts.method || 'GET').toUpperCase();
    var timeoutMs = opts.timeoutMs || 15000;
    var headers = Object.assign({ 'Accept': 'application/json' }, opts.headers || {});
    var body = opts.body;

    if (TP.isNativeCapHttp()) {
      var capHeaders = Object.assign({
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36'
      }, headers);

      var req = {
        url: url,
        method: method,
        headers: capHeaders,
        connectTimeout: timeoutMs,
        readTimeout: timeoutMs
      };
      if (body !== undefined && method !== 'GET') {
        req.data = typeof body === 'string' ? (function () {
          try { return JSON.parse(body); } catch (e) { return body; }
        })() : body;
      }

      var res = await window.Capacitor.Plugins.CapacitorHttp.request(req);
      var status = (res && res.status) || 0;
      var ok = status >= 200 && status < 300;
      var raw = res ? res.data : null;
      var data = raw;
      if (typeof raw === 'string') {
        try { data = JSON.parse(raw); } catch (e) {}
      }
      var errText = '';
      if (!ok) {
        if (data && typeof data === 'object') {
          errText = 'HTTP ' + status + ' — ' + String((data.error && data.error.message) || data.message || data.detail || JSON.stringify(data)).slice(0, 110);
        } else {
          errText = 'HTTP ' + status + (raw ? (' — ' + String(raw).slice(0, 110)) : '');
        }
      }
      return { ok: ok, status: status, data: data, text: typeof raw === 'string' ? raw : JSON.stringify(raw || ''), err: errText, native: true };
    }

    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs) : null;
    try {
      var fetchOpts = { method: method, headers: headers };
      if (body !== undefined && method !== 'GET') {
        fetchOpts.body = typeof body === 'string' ? body : JSON.stringify(body);
      }
      if (ctrl) fetchOpts.signal = ctrl.signal;
      var r = await fetch(url, fetchOpts);
      var txt = '';
      try { txt = await r.text(); } catch (e) {}
      var json = null;
      try { json = txt ? JSON.parse(txt) : null; } catch (e) {}
      var errMsg = '';
      if (!r.ok) {
        var m = (json && json.error && json.error.message) || (json && json.message) || (json && json.detail) || txt;
        errMsg = 'HTTP ' + r.status + (m ? (' — ' + String(m).slice(0, 110)) : '');
      }
      return { ok: r.ok, status: r.status, data: json, text: txt, err: errMsg, native: false };
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  /* ---- State Migration (Seamless v4.1 -> v4.8 -> v5.0) ---- */
  TP.migrateProfile = function () {
    var raw = TP.firstSaved([TP.KEYS.PROF, 'tp48_prof', 'tp47_prof', 'tp46_prof', 'tp45_prof', 'tp43_prof', 'tp_v41_profile'], {}) || {};
    var merged = {
      exp: raw.exp || TP.DEF_PROFILE.exp,
      market: (raw.market === 'EGX' || raw.market === 'US' || raw.market === 'Tadawul') ? raw.market : TP.DEF_PROFILE.market,
      risk: raw.risk || TP.DEF_PROFILE.risk,
      budget: raw.budget || TP.DEF_PROFILE.budget
    };
    TP.safeSave(TP.KEYS.PROF, merged);
    return merged;
  };

  TP.migrateApis = function () {
    var saved = TP.firstSaved([TP.KEYS.APIS, 'tp48_apis', 'tp47_apis', 'tp46_apis', 'tp45_apis', 'tp43_apis', 'tp_v41_apis'], []);
    if (!Array.isArray(saved)) saved = [];
    var merged = TP.DEF_APIS.map(function (def) {
      var ex = saved.find(function (x) { return x && x.id === def.id; });
      var item = Object.assign({}, def, { models: Array.isArray(def.models) ? def.models.slice() : [] });
      if (ex) {
        if (typeof ex.key === 'string') item.key = ex.key;
        if (typeof ex.on === 'boolean') item.on = ex.on;
        if (typeof ex.model === 'string' && ex.model.trim()) item.model = ex.model.trim();
        if (typeof ex.baseUrl === 'string' && ex.baseUrl.trim()) item.baseUrl = ex.baseUrl.trim();
        if (Array.isArray(ex.models) && ex.models.length) item.models = ex.models.slice();
        if (ex.st === 'ok' || ex.st === 'err' || ex.st === 'idle') item.st = ex.st;
      }
      return item;
    });
    TP.safeSave(TP.KEYS.APIS, merged);
    return merged;
  };

  TP.migrateLedger = function () {
    var saved = TP.firstSaved([TP.KEYS.LEDGER, 'tp48_ledger', 'tp47_ledger', 'tp46_ledger', 'tp45_ledger', 'tp43_ledger'], []);
    if (!Array.isArray(saved)) saved = [];
    var normalized = saved.map(function (t) {
      if (!t || typeof t !== 'object') return null;
      return Object.assign({
        id: t.id || Date.now() + Math.floor(Math.random() * 1000),
        ts: t.ts || (TP.isoDate() + ' ' + TP.nowTime()),
        market: t.market || 'EGX',
        tf: t.tf || 'Daily',
        symbol: String(t.symbol || 'N/A').toUpperCase(),
        side: t.side === 'SELL' ? 'SELL' : 'BUY',
        entry: String(t.entry || '--'),
        target: String(t.target || '--'),
        stop: String(t.stop || '--'),
        riskPct: typeof t.riskPct === 'number' ? t.riskPct : 1.5,
        setup: t.setup || 'Signal Setup',
        mood: t.mood || 'Focused',
        status: t.status || 'OPEN (PAPER)',
        closed: !!t.closed,
        advisorGrade: t.advisorGrade || null,
        advisorVerdict: t.advisorVerdict || null,
        adviceRules: Array.isArray(t.adviceRules) ? t.adviceRules : [],
        outcome: t.outcome || null
      }, t);
    }).filter(Boolean);
    TP.safeSave(TP.KEYS.LEDGER, normalized);
    return normalized;
  };

  /* ---- Bulletproof Cross-Platform File Export (Android APK + Web + Fallback) ---- */
  TP.buildBackupObject = function () {
    return {
      app: 'TradePulse',
      schemaVersion: TP.VERSION,
      exportedAt: new Date().toISOString(),
      profile: TP.state.profile,
      orchMode: TP.state.orchMode,
      apiList: TP.state.apiList,
      watchlists: TP.state.watchlists,
      ledger: TP.state.ledger,
      advisor: TP.state.advisor,
      learn: TP.state.learn,
      checklist: TP.state.checklist
    };
  };

  TP.copyTextReliable = async function (text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  };

  TP.saveOrShareFile = async function (filename, content, mimeType, shareTitle) {
    var fs = TP.getCapFilesystem();
    var share = TP.getCapShare();

    /* 1. Native Android / iOS via Capacitor Filesystem + Share Sheet */
    if (TP.isNativeAndroid() && fs && typeof fs.writeFile === 'function') {
      var savedUri = null;
      var savedLocation = '';

      /* First write to Cache for guaranteed Share Sheet FileProvider compatibility */
      try {
        var cachePath = filename;
        var wRes = await fs.writeFile({
          path: cachePath,
          data: content,
          directory: 'CACHE',
          encoding: 'utf8',
          recursive: true
        });
        savedUri = wRes && wRes.uri ? wRes.uri : null;
        if (!savedUri && typeof fs.getUri === 'function') {
          var uRes = await fs.getUri({ path: cachePath, directory: 'CACHE' });
          savedUri = uRes && uRes.uri ? uRes.uri : null;
        }
      } catch (e1) {
        TP.logDbg('Export', 'Cache write failed: ' + (e1 && e1.message || e1), 'warn');
      }

      /* Also save a permanent copy to Documents/TradePulse when permitted */
      try {
        await fs.writeFile({
          path: 'TradePulse/' + filename,
          data: content,
          directory: 'DOCUMENTS',
          encoding: 'utf8',
          recursive: true
        });
        savedLocation = 'Documents/TradePulse/' + filename;
      } catch (e2) {
        /* Scoped storage on some Android versions may block Documents; Cache+Share still succeeds */
      }

      if (savedUri && share && typeof share.share === 'function') {
        try {
          await share.share({
            title: shareTitle || filename,
            text: 'TradePulse backup file: ' + filename,
            url: savedUri,
            dialogTitle: 'Save or Share ' + filename
          });
          return {
            ok: true,
            method: 'native-share',
            message: savedLocation ? ('Saved to ' + savedLocation + ' & opened Share Sheet') : ('Opened Android Share Sheet for ' + filename)
          };
        } catch (shareErr) {
          /* User cancelled share sheet; if Documents copy succeeded, report that */
          if (savedLocation) {
            return { ok: true, method: 'native-docs', message: 'Saved to ' + savedLocation };
          }
        }
      }

      if (savedLocation) {
        return { ok: true, method: 'native-docs', message: 'Saved to ' + savedLocation };
      }
    }

    /* 2. Mobile Web Share with File (when supported on touch devices) */
    try {
      if (typeof File !== 'undefined' && navigator.canShare && navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
        var f = new File([content], filename, { type: mimeType });
        if (navigator.canShare({ files: [f] })) {
          await navigator.share({ title: shareTitle || filename, files: [f] });
          return { ok: true, method: 'web-share', message: 'Shared ' + filename };
        }
      }
    } catch (e3) {
      if (e3 && e3.name === 'AbortError') {
        return { ok: false, cancelled: true, message: 'Export cancelled' };
      }
    }

    /* 3. Standard Web Browser Download (with delayed URL.revokeObjectURL so downloads never truncate) */
    if (!TP.isNativeAndroid()) {
      try {
        var blob = new Blob([content], { type: mimeType + ';charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          try { document.body.removeChild(a); } catch (e) {}
          try { URL.revokeObjectURL(url); } catch (e) {}
        }, 15000);
        return { ok: true, method: 'web-download', message: 'Downloaded ' + filename };
      } catch (e4) {
        TP.logDbg('Export', 'Blob download error: ' + (e4 && e4.message || e4), 'err');
      }
    }

    /* 4. Guaranteed Fallback: Copy to Clipboard + Open Viewer Modal */
    var copied = await TP.copyTextReliable(content);
    return {
      ok: false,
      fallback: true,
      copied: copied,
      message: copied ? 'Copied backup to clipboard & opened JSON viewer' : 'Opened JSON viewer — copy & save manually'
    };
  };

  TP.exportBackup = async function () {
    var data = TP.buildBackupObject();
    var jsonStr = JSON.stringify(data, null, 2);
    var filename = 'TradePulse-v5-backup-' + TP.isoDate() + '.json';
    var res = await TP.saveOrShareFile(filename, jsonStr, 'application/json', 'TradePulse JSON Backup');
    if (res.ok) {
      TP.toast(res.message + ' ✓');
      TP.logDbg('Backup', res.message, 'ok');
    } else if (res.cancelled) {
      TP.toast('Export cancelled');
    } else {
      window.openJsonModal('export', jsonStr, res.message);
      TP.toast(res.message);
    }
  };

  TP.exportCsvLedger = async function () {
    var rows = TP.state.ledger || [];
    if (!rows.length) {
      TP.toast('No logged trades to export yet');
      return;
    }
    function csvCell(v) {
      var s = String(v == null ? '' : v);
      if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    }
    var header = ['Timestamp', 'Market', 'Timeframe', 'Symbol', 'Side', 'Entry', 'Target', 'Stop', 'RiskPct', 'Setup', 'Mindset', 'AdvisorGrade', 'AdvisorVerdict', 'Status', 'ExitPrice', 'Outcome', 'RealizedR', 'FollowedAdvice', 'ExecutionTag', 'Notes'];
    var lines = [header.join(',')];
    rows.forEach(function (t) {
      var o = t.outcome || {};
      lines.push([
        t.ts, t.market, t.tf, t.symbol, t.side, t.entry, t.target, t.stop, t.riskPct,
        t.setup, t.mood, t.advisorGrade || '', t.advisorVerdict || '', t.status,
        o.exitPrice != null ? o.exitPrice : '', o.result || '', o.realizedR != null ? o.realizedR : '',
        o.compliance || '', o.mistake || '', o.notes || ''
      ].map(csvCell).join(','));
    });
    var csv = lines.join('\r\n');
    var filename = 'TradePulse-journal-' + TP.isoDate() + '.csv';
    var res = await TP.saveOrShareFile(filename, csv, 'text/csv', 'TradePulse Trade Journal CSV');
    if (res.ok) {
      TP.toast(res.message + ' ✓');
    } else if (!res.cancelled) {
      window.openJsonModal('export', csv, 'CSV ready — tap Copy to save into Sheets/Excel');
    }
  };

  TP.applyImportedBackup = function (rawText) {
    var d = JSON.parse(rawText);
    if (!d || typeof d !== 'object') throw new Error('Invalid JSON structure');
    if (d.profile && typeof d.profile === 'object') {
      TP.state.profile = Object.assign({}, TP.DEF_PROFILE, d.profile);
      TP.safeSave(TP.KEYS.PROF, TP.state.profile);
    }
    if (d.orchMode === 'parallel' || d.orchMode === 'sequential') {
      TP.state.orchMode = d.orchMode;
      TP.safeSave(TP.KEYS.ORCH, TP.state.orchMode);
    }
    if (Array.isArray(d.apiList)) {
      TP.safeSave(TP.KEYS.APIS, d.apiList);
      TP.state.apiList = TP.migrateApis();
    }
    if (d.watchlists && d.watchlists.EGX && d.watchlists.US && d.watchlists.Tadawul) {
      TP.state.watchlists = d.watchlists;
      TP.safeSave(TP.KEYS.WL, TP.state.watchlists);
    }
    if (Array.isArray(d.ledger)) {
      TP.safeSave(TP.KEYS.LEDGER, d.ledger);
      TP.state.ledger = TP.migrateLedger();
    }
    if (d.advisor && typeof d.advisor === 'object') {
      TP.state.advisor = d.advisor;
      TP.safeSave(TP.KEYS.ADVISOR, TP.state.advisor);
    }
    if (d.learn && typeof d.learn === 'object') {
      TP.state.learn = d.learn;
      TP.safeSave(TP.KEYS.LEARN, TP.state.learn);
    }
    if (Array.isArray(d.checklist)) {
      TP.state.checklist = d.checklist;
      TP.safeSave(TP.KEYS.CHECKLIST, TP.state.checklist);
    }
  };

  /* ---- Light-Dismiss Polyfill for <dialog closedby="any"> (Modern Web Guidance) ---- */
  TP.initDialogFallbacks = function () {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      var outside = function (e, dialog) {
        var r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      var dialogs = document.querySelectorAll('dialog[closedby="any"]');
      dialogs.forEach(function (dialog) {
        var pressedOutside = false;
        dialog.addEventListener('pointerdown', function (e) { pressedOutside = outside(e, dialog); });
        dialog.addEventListener('pointerup', function (e) {
          if (pressedOutside && outside(e, dialog) && dialog.open) dialog.close();
        });
      });
    }
  };
})();
