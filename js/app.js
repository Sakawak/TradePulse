/* ============================================================
   TradePulse v5.0 — Core App Controller
   DST-aware session clocks, Long/Short Position Sizer, Pre-Trade Checklist,
   Immutable Audit Journal + Close Modal, Settings & Backup Modals
   ============================================================ */
(function () {
  'use strict';

  var TP = window.TP = window.TP || {};

  var CHECKLIST_ITEMS = [
    'Trade aligns with higher-timeframe trend or clear support/resistance',
    'Fee-adjusted Net R:R is >= 1 : 1.5 (and verified in Position Sizer)',
    'Position risk is strictly capped at <= 1%–2% of total capital',
    'Stop-loss is placed at structural invalidation (never moved wider)',
    'No major earnings, CBE/Fed rate decision, or surprise catalyst imminent',
    'Mindset is Calm & Focused (zero FOMO, boredom, or revenge impulse)'
  ];

  /* ---- Global Error Recovery ---- */
  window.onerror = function (msg) {
    TP.showFatalError(msg);
    return false;
  };
  window.onunhandledrejection = function (ev) {
    var r = ev && ev.reason;
    TP.showFatalError((r && r.message) ? r.message : String(r || 'Unhandled error'));
  };
  window.hardResetStorage = function () {
    try { localStorage.clear(); } catch (e) {}
    location.reload();
  };

  /* ---- Initialize App State ---- */
  function initState() {
    var prof = TP.migrateProfile();
    var apis = TP.migrateApis();
    var orch = TP.firstSaved([TP.KEYS.ORCH, 'tp48_orch', 'tp47_orch', 'tp46_orch', 'tp45_orch'], 'parallel');
    if (orch !== 'parallel' && orch !== 'sequential') orch = 'parallel';
    TP.safeSave(TP.KEYS.ORCH, orch);

    var wl = TP.safeLoad(TP.KEYS.WL, null);
    if (!wl || !wl.EGX || !wl.US || !wl.Tadawul) {
      wl = TP.defWatchlists();
      TP.safeSave(TP.KEYS.WL, wl);
    }

    var chk = TP.safeLoad(TP.KEYS.CHECKLIST, null);
    if (!Array.isArray(chk) || chk.length !== CHECKLIST_ITEMS.length) {
      chk = CHECKLIST_ITEMS.map(function () { return false; });
    }

    TP.state = {
      profile: prof,
      apiList: apis,
      orchMode: orch,
      ledger: TP.migrateLedger(),
      watchlists: wl,
      advisor: TP.loadAdvisorState(),
      learn: TP.loadLearnState(),
      checklist: chk,
      activeMkt: prof.market || 'EGX',
      activeTf: 'Daily',
      sizerSide: 'BUY',
      ledgerFilter: 'all',
      liveFusion: null,
      liveNewsCache: null
    };
  }

  /* ---- Accurate DST-Aware Market Session Clocks (Intl.DateTimeFormat) ---- */
  function isMarketOpen(tz, openDays, startMin, endMin) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      var dow = dayMap[map.weekday];
      var hh = parseInt(map.hour, 10) % 24;
      var mm = parseInt(map.minute, 10);
      var mins = hh * 60 + mm;
      return openDays.indexOf(dow) !== -1 && mins >= startMin && mins < endMin;
    } catch (e) {
      return false;
    }
  }

  TP.updatePulse = function () {
    var sEGX = isMarketOpen('Africa/Cairo', [0, 1, 2, 3, 4], 600, 870);        /* Sun-Thu 10:00-14:30 */
    var sUS = isMarketOpen('America/New_York', [1, 2, 3, 4, 5], 570, 960);     /* Mon-Fri 09:30-16:00 */
    var sTad = isMarketOpen('Asia/Riyadh', [0, 1, 2, 3, 4], 600, 900);         /* Sun-Thu 10:00-15:00 */

    function tag(o) { return '<span class="s-tag ' + (o ? 's-open' : 's-closed') + '">' + (o ? 'OPEN' : 'CLOSED') + '</span>'; }
    if (TP.$('pulseIndices')) {
      TP.$('pulseIndices').innerHTML = '<span>EGX ' + tag(sEGX) + '</span><span>US ' + tag(sUS) + '</span><span>Tadawul ' + tag(sTad) + '</span>';
    }
    if (TP.$('lastSynced')) TP.$('lastSynced').textContent = TP.nowTime().slice(0, 5);

    var rbMode = TP.$('runtimeModeBadge');
    if (rbMode) {
      var nat = TP.isNativeCapHttp();
      rbMode.textContent = nat ? 'Native Android' : 'Web Mode';
      rbMode.className = 'pill ' + (nat ? 'pg' : 'pn');
    }

    var list = TP.state.watchlists[TP.state.activeMkt] || [];
    var avg = list.length ? Math.round(list.reduce(function (a, b) { return a + (Number(b.rsi) || 50); }, 0) / list.length) : 50;
    var rb = TP.$('rsiRegime');
    if (rb) {
      if (avg >= 68) { rb.textContent = 'RSI ' + avg + ': Hot'; rb.className = 'pill pr'; }
      else if (avg <= 34) { rb.textContent = 'RSI ' + avg + ': Oversold'; rb.className = 'pill pi'; }
      else { rb.textContent = 'RSI ' + avg + ': Balanced'; rb.className = 'pill pg'; }
    }
  };

  TP.getActiveApis = function (grp) {
    return TP.state.apiList.filter(function (a) {
      return a.grp === grp && a.on && (a.noKey || (a.key && a.key.trim().length > 3));
    });
  };

  TP.updateHeaderBadges = function () {
    var p = TP.state.profile;
    if (TP.$('hdrProfile')) TP.$('hdrProfile').textContent = p.exp + ' • ' + TP.state.activeMkt + ' • ' + p.risk + ' Risk';
    if (TP.$('planProfSummary')) TP.$('planProfSummary').textContent = p.exp + ' • ' + (TP.state.activeMkt === 'EGX' ? 'EGX (Thndr)' : TP.state.activeMkt) + ' • ' + p.risk + ' Risk';
    var d = TP.getActiveApis('data').length;
    var ai = TP.getActiveApis('ai').length;
    if (TP.$('apiCntBadge')) TP.$('apiCntBadge').textContent = String(d + ai);
    if (TP.$('fusionSub')) TP.$('fusionSub').textContent = (TP.state.orchMode === 'parallel' ? 'Parallel Voting' : 'Sequential Audit') + ' • ' + d + ' Data + ' + ai + ' AI APIs';
  };

  /* ---- Navigation & Subtabs ---- */
  window.switchTab = function (id) {
    ['advisor', 'signals', 'plan', 'monitor', 'learn'].forEach(function (t) {
      var sec = TP.$('tab-' + t);
      var nav = TP.$('nav-' + t);
      if (sec) sec.classList.toggle('active', t === id);
      if (nav) nav.classList.toggle('active', t === id);
    });
    if (id === 'advisor') TP.renderAdvisorAll();
    if (TP.$('mainScroll')) TP.$('mainScroll').scrollTop = 0;
  };

  window.setAdvisorSubtab = function (sub) {
    var map = [
      { key: 'coach', btn: 'advSubCoach', pane: 'paneAdvCoach' },
      { key: 'study', btn: 'advSubStudy', pane: 'paneAdvStudy' },
      { key: 'journal', btn: 'advSubJournal', pane: 'paneAdvJournal' }
    ];
    map.forEach(function (m) {
      if (TP.$(m.btn)) TP.$(m.btn).classList.toggle('active', m.key === sub);
      if (TP.$(m.pane)) TP.$(m.pane).style.display = m.key === sub ? 'flex' : 'none';
    });
    if (sub === 'journal') TP.renderLedger();
    if (sub === 'study') TP.renderAdvisorAll();
  };

  window.setSignalsSubtab = function (sub) {
    if (TP.$('subSigBtn')) TP.$('subSigBtn').classList.toggle('active', sub === 'ideas');
    if (TP.$('subNewsBtn')) TP.$('subNewsBtn').classList.toggle('active', sub === 'news');
    if (TP.$('paneIdeas')) TP.$('paneIdeas').style.display = sub === 'ideas' ? 'flex' : 'none';
    if (TP.$('paneNews')) TP.$('paneNews').style.display = sub === 'news' ? 'flex' : 'none';
    if (sub === 'news') TP.renderNews();
  };

  window.setLearnSubtab = function (sub) {
    var map = [
      { key: 'courses', btn: 'lrnSubCourses', pane: 'paneLearnCourses' },
      { key: 'quiz', btn: 'lrnSubQuiz', pane: 'paneLearnQuiz' },
      { key: 'lab', btn: 'lrnSubLab', pane: 'paneLearnLab' }
    ];
    map.forEach(function (m) {
      if (TP.$(m.btn)) TP.$(m.btn).classList.toggle('active', m.key === sub);
      if (TP.$(m.pane)) TP.$(m.pane).style.display = m.key === sub ? 'flex' : 'none';
    });
  };

  window.setMarket = function (m) {
    if (m !== 'EGX' && m !== 'US' && m !== 'Tadawul') return;
    TP.state.activeMkt = m;
    TP.state.profile.market = m;
    TP.state.liveFusion = null;
    TP.safeSave(TP.KEYS.PROF, TP.state.profile);

    var arr = ['EGX', 'US', 'Tadawul'];
    ['monMktSeg', 'sigMktSeg'].forEach(function (segId) {
      var seg = TP.$(segId);
      if (seg) {
        seg.querySelectorAll('.seg-b').forEach(function (btn, idx) {
          btn.classList.toggle('active', arr[idx] === m);
        });
      }
    });
    if (TP.$('posCur')) TP.$('posCur').textContent = TP.currencyFor(m);
    if (TP.$('pFee')) TP.$('pFee').value = TP.defaultFeeFor(m).toFixed(2);

    window.calcSizer();
    TP.updateHeaderBadges();
    TP.updatePulse();
    TP.renderWatchlist();
    TP.renderSignals();
    TP.renderNews();
    TP.renderAdvisorAll();
  };

  window.setTimeframe = function (tf) {
    TP.state.activeTf = tf;
    TP.state.liveFusion = null;
    TP.renderSignals();
  };

  window.globalRefresh = async function () {
    var btn = TP.$('refreshBtn');
    if (btn && btn.classList.contains('spin')) return;
    if (btn) btn.classList.add('spin');
    var res = await TP.syncMarketWatchlist(TP.state.activeMkt);
    if (TP.$('monStatusLbl')) {
      TP.$('monStatusLbl').textContent = res.count
        ? ('Synced ' + res.count + ' live quotes at ' + TP.nowTime())
        : 'Paper Snapshot (APK enables native Yahoo Finance)';
    }
    TP.renderAdvisorAll();
    setTimeout(function () {
      if (btn) btn.classList.remove('spin');
      TP.toast(res.count ? ('Synced ' + res.count + ' live ' + TP.state.activeMkt + ' quotes ✓') : ('Refreshed snapshot (' + TP.nowTime().slice(0, 5) + ')'));
    }, 250);
  };

  /* ---- Precision Position Sizer (LONG & SHORT) ---- */
  window.setSizerSide = function (side) {
    TP.state.sizerSide = side === 'SELL' ? 'SELL' : 'BUY';
    var seg = TP.$('sizerSideSeg');
    if (seg) {
      var btns = seg.querySelectorAll('.seg-b');
      if (btns[0]) btns[0].classList.toggle('active', TP.state.sizerSide === 'BUY');
      if (btns[1]) btns[1].classList.toggle('active', TP.state.sizerSide === 'SELL');
    }
    window.calcSizer();
  };

  window.calcSizer = function () {
    var cap = parseFloat((TP.$('pCap') && TP.$('pCap').value) || '0') || 0;
    var rp = parseFloat((TP.$('pRisk') && TP.$('pRisk').value) || '0') || 0;
    var en = parseFloat((TP.$('pEntry') && TP.$('pEntry').value) || '0') || 0;
    var st = parseFloat((TP.$('pStop') && TP.$('pStop').value) || '0') || 0;
    var tg = parseFloat((TP.$('pTgt') && TP.$('pTgt').value) || '0') || 0;
    var fp = (parseFloat((TP.$('pFee') && TP.$('pFee').value) || '0') || 0) / 100;
    var isLong = TP.state.sizerSide === 'BUY';

    var geomOk = en > 0 && st > 0 && tg > 0 && (isLong ? (st < en && tg > en) : (st > en && tg < en));
    var errEl = TP.$('oStopErr');
    if (errEl) {
      if (!geomOk && en > 0 && st > 0 && tg > 0) {
        errEl.style.display = 'block';
        errEl.innerHTML = isLong
          ? '<strong>Invalid LONG Setup:</strong> Stop-Loss must be below Entry and Target above Entry.'
          : '<strong>Invalid SHORT Setup:</strong> Stop-Loss must be above Entry and Target below Entry.';
      } else {
        errEl.style.display = 'none';
      }
    }

    var maxRisk = cap * (rp / 100);
    var stopDist = Math.abs(en - st);
    var rewardDist = isLong ? (tg - en) : (en - tg);
    var feePerShare = en * fp;
    var riskPerShare = stopDist + feePerShare;
    var shares = (geomOk && riskPerShare > 0 && en > 0)
      ? Math.floor(Math.min(maxRisk / riskPerShare, cap / (en * (1 + fp / 2))))
      : 0;
    var cost = shares * en;
    var estFees = shares * feePerShare;
    var netProf = shares * (rewardDist - feePerShare);
    var netRR = (shares * riskPerShare > 0) ? (netProf / (shares * riskPerShare)) : 0;
    var be = isLong ? (en * (1 + fp)) : (en * (1 - fp));

    var roundedProf = Math.round(netProf) || 0;
    if (TP.$('oShares')) TP.$('oShares').textContent = shares.toLocaleString();
    if (TP.$('oCost')) TP.$('oCost').textContent = Math.round(cost).toLocaleString();
    if (TP.$('oRisk')) TP.$('oRisk').textContent = Math.round(maxRisk).toLocaleString();
    if (TP.$('oBE')) TP.$('oBE').textContent = be > 0 ? be.toFixed(2) : '0.00';
    if (TP.$('oProf')) TP.$('oProf').textContent = (roundedProf >= 0 ? '+' : '') + roundedProf.toLocaleString();
    if (TP.$('oRR')) TP.$('oRR').textContent = '1 : ' + Math.max(0, netRR).toFixed(2);
    if (TP.$('oFees')) TP.$('oFees').textContent = Math.round(estFees).toLocaleString();

    var minRR = (TP.state.advisor && TP.state.advisor.thresholds && TP.state.advisor.thresholds.minRR) || 1.5;
    var warnEl = TP.$('oRRWarn');
    if (warnEl) {
      if (geomOk && netRR < minRR) {
        warnEl.style.display = 'block';
        warnEl.innerHTML = '<strong>Below Advisor Floor (1:' + minRR.toFixed(1) + '):</strong> Net R:R is 1:' + netRR.toFixed(2) + '. Wait for a better entry or pass.';
      } else {
        warnEl.style.display = 'none';
      }
    }
  };

  window.loadIntoSizer = function (idx) {
    var s = (TP.state.watchlists[TP.state.activeMkt] || [])[idx];
    if (!s) return;
    var p = Number(s.price) || 0;
    var atr = Math.max(1.5, Number(s.atrPct) || 2.2) / 100;
    window.setSizerSide('BUY');
    if (TP.$('pEntry')) TP.$('pEntry').value = p.toFixed(2);
    if (TP.$('pStop')) TP.$('pStop').value = (p * (1 - atr * 1.6)).toFixed(2);
    if (TP.$('pTgt')) TP.$('pTgt').value = (p * (1 + atr * 3.8)).toFixed(2);
    if (TP.$('sizerTickerLbl')) TP.$('sizerTickerLbl').textContent = 'Loaded ' + s.disp + ' (' + p.toFixed(2) + ') • ATR-calibrated stop';
    TP.state.lastSizerSym = s.disp;
    window.calcSizer();
    window.switchTab('plan');
    TP.toast('Loaded ' + s.disp + ' into Position Sizer ✓');
  };

  window.loadWatchToAdvisor = function (idx) {
    var s = (TP.state.watchlists[TP.state.activeMkt] || [])[idx];
    if (!s) return;
    var p = Number(s.price) || 0;
    var atr = Math.max(1.5, Number(s.atrPct) || 2.2) / 100;
    if (TP.$('advSymbol')) TP.$('advSymbol').value = s.disp;
    if (TP.$('advSide')) TP.$('advSide').value = s.s20 >= s.s50 ? 'BUY' : 'SELL';
    if (TP.$('advEntry')) TP.$('advEntry').value = p.toFixed(2);
    if (TP.$('advStop')) TP.$('advStop').value = (s.s20 >= s.s50 ? p * (1 - atr * 1.6) : p * (1 + atr * 1.6)).toFixed(2);
    if (TP.$('advTarget')) TP.$('advTarget').value = (s.s20 >= s.s50 ? p * (1 + atr * 3.8) : p * (1 - atr * 3.8)).toFixed(2);
    window.switchTab('advisor');
    window.setAdvisorSubtab('coach');
    window.evaluateAdvisor();
    TP.toast('Grading ' + s.disp + ' in Trading Advisor ✓');
  };

  window.loadSignalToAdvisor = function (side, idx) {
    var pool = (TP.SIGNALS_DB[TP.state.activeMkt] && TP.SIGNALS_DB[TP.state.activeMkt][TP.state.activeTf]) || TP.SIGNALS_DB.EGX.Daily;
    var arr = side === 'BUY' ? (TP.state.liveFusion ? TP.state.liveFusion.buy : pool.buy) : (TP.state.liveFusion ? TP.state.liveFusion.sell : pool.sell);
    var it = arr && arr[idx];
    if (!it) return;
    if (TP.$('advSymbol')) TP.$('advSymbol').value = it.t;
    if (TP.$('advSide')) TP.$('advSide').value = side;
    if (TP.$('advEntry')) TP.$('advEntry').value = TP.parseFirstNumber(it.en).toFixed(2);
    if (TP.$('advStop')) TP.$('advStop').value = TP.parseFirstNumber(it.st).toFixed(2);
    if (TP.$('advTarget')) TP.$('advTarget').value = TP.parseFirstNumber(it.tg).toFixed(2);
    if (TP.$('advTimeframe')) TP.$('advTimeframe').value = ['Daily', 'Weekly', 'Monthly', 'Quarterly'].indexOf(TP.state.activeTf) !== -1 ? TP.state.activeTf : 'Daily';
    window.switchTab('advisor');
    window.setAdvisorSubtab('coach');
    window.evaluateAdvisor();
    TP.toast('Loaded ' + it.t + ' signal into Advisor ✓');
  };

  window.sendSizerToAdvisor = function () {
    if (TP.$('advSymbol')) TP.$('advSymbol').value = TP.state.lastSizerSym || (TP.state.activeMkt === 'EGX' ? 'COMI' : TP.state.activeMkt === 'US' ? 'AAPL' : '1120.SR');
    if (TP.$('advSide')) TP.$('advSide').value = TP.state.sizerSide;
    if (TP.$('advEntry') && TP.$('pEntry')) TP.$('advEntry').value = TP.$('pEntry').value;
    if (TP.$('advStop') && TP.$('pStop')) TP.$('advStop').value = TP.$('pStop').value;
    if (TP.$('advTarget') && TP.$('pTgt')) TP.$('advTarget').value = TP.$('pTgt').value;
    if (TP.$('advRiskPct') && TP.$('pRisk')) TP.$('advRiskPct').value = TP.$('pRisk').value;
    window.switchTab('advisor');
    window.setAdvisorSubtab('coach');
    window.evaluateAdvisor();
    TP.toast('Plan sent to Trading Advisor ✓');
  };

  window.quickLogFromSizer = function () {
    window.sendSizerToAdvisor();
    window.logAdvisedTrade();
  };

  /* ---- Pre-Trade Discipline Checklist ---- */
  function renderChecklist() {
    var box = TP.$('preTradeChecklist');
    if (!box) return;
    var done = TP.state.checklist.filter(Boolean).length;
    if (TP.$('chkScoreBadge')) {
      TP.$('chkScoreBadge').textContent = done + '/' + CHECKLIST_ITEMS.length + (done === CHECKLIST_ITEMS.length ? ' Ready' : '');
      TP.$('chkScoreBadge').className = 'pill ' + (done === CHECKLIST_ITEMS.length ? 'pg-solid' : 'pg');
    }
    box.innerHTML = CHECKLIST_ITEMS.map(function (txt, i) {
      var c = !!TP.state.checklist[i];
      return '<label class="chk-item' + (c ? ' checked' : '') + '">' +
        '<input type="checkbox"' + (c ? ' checked' : '') + ' onchange="window.toggleChecklist(' + i + ',this.checked)" />' +
        '<span>' + TP.esc(txt) + '</span>' +
      '</label>';
    }).join('');
  }

  window.toggleChecklist = function (i, val) {
    TP.state.checklist[i] = !!val;
    TP.safeSave(TP.KEYS.CHECKLIST, TP.state.checklist);
    renderChecklist();
  };

  window.resetChecklist = function () {
    TP.state.checklist = CHECKLIST_ITEMS.map(function () { return false; });
    TP.safeSave(TP.KEYS.CHECKLIST, TP.state.checklist);
    renderChecklist();
    TP.toast('Pre-trade checklist reset');
  };

  /* ---- Immutable Audit Journal & Append-Only Trade Close ---- */
  window.logPaperTrade = function (side, idx) {
    var pool = (TP.SIGNALS_DB[TP.state.activeMkt] && TP.SIGNALS_DB[TP.state.activeMkt][TP.state.activeTf]) || TP.SIGNALS_DB.EGX.Daily;
    var arr = side === 'BUY' ? (TP.state.liveFusion ? TP.state.liveFusion.buy : pool.buy) : (TP.state.liveFusion ? TP.state.liveFusion.sell : pool.sell);
    var it = arr && arr[idx];
    if (!it) return;

    /* Auto-grade the signal with Advisor before logging so advice is linked */
    var ev = TP.evaluateTradePlan({
      market: TP.state.activeMkt,
      symbol: it.t,
      side: side,
      entry: TP.parseFirstNumber(it.en),
      stop: TP.parseFirstNumber(it.st),
      target: TP.parseFirstNumber(it.tg),
      riskPct: 1.5,
      setup: 'Signal Setup',
      mood: TP.state.advisor.currentMood || 'Focused'
    });

    TP.state.ledger.unshift({
      id: Date.now(),
      ts: TP.isoDate() + ' ' + TP.nowTime(),
      market: TP.state.activeMkt,
      tf: TP.state.activeTf,
      symbol: it.t,
      side: side,
      entry: it.en,
      target: it.tg,
      stop: it.st,
      riskPct: 1.5,
      plannedRR: ev.netRR,
      setup: 'Signal Setup',
      mood: ev.mood,
      status: 'OPEN (PAPER)',
      closed: false,
      advisorGrade: ev.grade,
      advisorVerdict: ev.verdict,
      adviceRules: ev.rules.map(function (r) {
        return { ruleId: r.ruleId, status: r.status, title: r.title, weight: r.weight };
      }),
      outcome: null
    });
    TP.safeSave(TP.KEYS.LEDGER, TP.state.ledger);
    TP.renderLedger();
    TP.renderAdvisorAll();
    TP.toast('Logged ' + side + ' ' + it.t + ' (Advisor Grade ' + ev.grade + ') ✓');
  };

  window.setLedgerFilter = function (f) {
    TP.state.ledgerFilter = f;
    var rail = TP.$('ledgerFilterRail');
    if (rail) {
      var keys = ['all', 'open', 'closed', 'wins', 'losses'];
      rail.querySelectorAll('.chip').forEach(function (c, i) {
        c.classList.toggle('active', keys[i] === f);
      });
    }
    TP.renderLedger();
  };

  TP.renderLedger = function () {
    var all = TP.state.ledger || [];
    var f = TP.state.ledgerFilter || 'all';
    var rows = all.filter(function (t) {
      if (f === 'open') return !t.closed;
      if (f === 'closed') return t.closed;
      if (f === 'wins') return t.closed && t.outcome && t.outcome.result === 'WIN';
      if (f === 'losses') return t.closed && t.outcome && t.outcome.result === 'LOSS';
      return true;
    });

    if (TP.$('ledgerCountLbl')) TP.$('ledgerCountLbl').textContent = all.length + ' Logged Trades (' + all.filter(function (t) { return t.closed; }).length + ' Closed)';
    var el = TP.$('ledgerList');
    if (!el) return;
    if (!rows.length) {
      el.innerHTML = '<div class="card mut" style="text-align:center;">No trades in this view yet. Grade a trade in Advisor or log any Signal.</div>';
      return;
    }

    el.innerHTML = rows.map(function (x) {
      var isB = x.side === 'BUY';
      var o = x.outcome;
      var statusBadge = x.closed && o
        ? '<span class="pill ' + (o.result === 'WIN' ? 'pg-solid' : o.result === 'LOSS' ? 'pr' : 'pn') + ' num">' + TP.esc(o.result) + ' ' + (o.realizedR >= 0 ? '+' : '') + Number(o.realizedR).toFixed(2) + 'R</span>'
        : '<span class="pill pi">OPEN (PAPER)</span>';
      var gradeBadge = x.advisorGrade ? '<span class="pill pg">Grade ' + TP.esc(x.advisorGrade) + '</span>' : '';
      var demoBadge = x.isDemo ? '<span class="pill pw">Sample</span>' : '';

      var bottomHtml = x.closed && o
        ? '<div class="card-subtle stk-xs" style="padding:8px 10px;">' +
            '<div class="row-b txs"><span>Exit: <strong class="num">' + Number(o.exitPrice).toFixed(2) + '</strong> • Advice: <strong>' + TP.esc(o.compliance) + '</strong></span><span class="mut">' + TP.esc(o.mistake || '') + '</span></div>' +
            (o.notes ? '<div class="mut">Lesson: ' + TP.esc(o.notes) + '</div>' : '') +
          '</div>'
        : '<button type="button" class="btn btn-p btn-sm btn-f" onclick="window.openCloseTradeModal(' + x.id + ')">Close Trade &amp; Train Advisor</button>';

      return '<div class="card stk-s" style="padding:11px 12px;">' +
        '<div class="row-b wrap">' +
          '<div class="row wrap" style="gap:5px;"><span class="xb tsm">' + TP.esc(x.symbol) + '</span><span class="pill ' + (isB ? 'pg' : 'pr') + '">' + x.side + '</span>' + gradeBadge + demoBadge + '</div>' +
          statusBadge +
        '</div>' +
        '<div class="mut">' + TP.esc(x.market) + ' • ' + TP.esc(x.tf || 'Daily') + ' • Setup: ' + TP.esc(x.setup || 'Signal') + ' • Mindset: ' + TP.esc(x.mood || 'Focused') + '</div>' +
        '<div class="g3">' +
          '<div class="metric-box"><div class="kpi-lbl">Entry</div><div class="txs xb num">' + TP.esc(x.entry) + '</div></div>' +
          '<div class="metric-box"><div class="kpi-lbl">Target</div><div class="txs xb num" style="color:var(--buy);">' + TP.esc(x.target) + '</div></div>' +
          '<div class="metric-box"><div class="kpi-lbl">Stop</div><div class="txs xb num" style="color:var(--sell);">' + TP.esc(x.stop) + '</div></div>' +
        '</div>' +
        bottomHtml +
        '<div class="mut" style="font-size:9.5px;">Immutable log: ' + TP.esc(x.ts) + '</div>' +
      '</div>';
    }).join('');
  };

  /* ---- Close Trade Dialog ---- */
  window.openCloseTradeModal = function (id) {
    var t = TP.state.ledger.find(function (x) { return x.id === id; });
    if (!t || t.closed) return;
    TP.$('clTradeId').value = String(id);
    TP.$('clTradeSummary').innerHTML = '<strong>' + TP.esc(t.side) + ' ' + TP.esc(t.symbol) + '</strong> (' + TP.esc(t.market) + ') • Entry ' + TP.esc(t.entry) + ' | Target ' + TP.esc(t.target) + ' | Stop ' + TP.esc(t.stop) + (t.advisorGrade ? (' • Advisor Grade: <strong>' + TP.esc(t.advisorGrade) + '</strong>') : '');
    var tgN = TP.parseFirstNumber(t.target);
    TP.$('clExitPrice').value = tgN > 0 ? tgN.toFixed(2) : '';
    TP.$('clCompliance').value = 'followed';
    TP.$('clMistake').value = 'Executed Plan Cleanly';
    TP.$('clNotes').value = '';
    window.previewCloseR();
    var dlg = TP.$('closeTradeDlg');
    if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
  };

  window.closeTradeModal = function () {
    var dlg = TP.$('closeTradeDlg');
    if (dlg && dlg.open) dlg.close();
  };

  window.previewCloseR = function () {
    var id = parseInt(TP.$('clTradeId').value, 10);
    var t = TP.state.ledger.find(function (x) { return x.id === id; });
    if (!t) return;
    var en = TP.parseFirstNumber(t.entry);
    var st = TP.parseFirstNumber(t.stop);
    var ex = parseFloat(TP.$('clExitPrice').value) || 0;
    var fee = TP.defaultFeeFor(t.market) / 100;
    var risk = Math.abs(en - st) + (en * fee);
    var pnlPerShare = t.side === 'BUY' ? ((ex - en) - (en * fee)) : ((en - ex) - (en * fee));
    var r = (risk > 0 && ex > 0) ? (pnlPerShare / risk) : 0;

    if (TP.$('clComputedR')) {
      TP.$('clComputedR').textContent = (r >= 0 ? '+' : '') + r.toFixed(2) + 'R';
      TP.$('clComputedR').style.color = r > 0.05 ? 'var(--buy)' : r < -0.05 ? 'var(--sell)' : 'var(--muted)';
    }
    if (TP.$('clOutcome') && ex > 0) {
      TP.$('clOutcome').value = r > 0.1 ? 'WIN' : r < -0.1 ? 'LOSS' : 'BE';
    }
  };

  window.confirmCloseTrade = function () {
    var id = parseInt(TP.$('clTradeId').value, 10);
    var t = TP.state.ledger.find(function (x) { return x.id === id; });
    if (!t || t.closed) return;
    var ex = parseFloat(TP.$('clExitPrice').value) || 0;
    if (ex <= 0) { TP.toast('Enter actual exit price'); return; }

    var en = TP.parseFirstNumber(t.entry);
    var st = TP.parseFirstNumber(t.stop);
    var fee = TP.defaultFeeFor(t.market) / 100;
    var risk = Math.abs(en - st) + (en * fee);
    var pnlPerShare = t.side === 'BUY' ? ((ex - en) - (en * fee)) : ((en - ex) - (en * fee));
    var r = risk > 0 ? +(pnlPerShare / risk).toFixed(2) : 0;
    var res = TP.$('clOutcome').value;

    t.closed = true;
    t.status = 'CLOSED (' + res + ')';
    t.outcome = {
      closedAt: TP.isoDate() + ' ' + TP.nowTime(),
      exitPrice: ex,
      result: res,
      realizedR: r,
      compliance: TP.$('clCompliance').value,
      mistake: TP.$('clMistake').value,
      notes: (TP.$('clNotes').value || '').trim().slice(0, 300)
    };

    TP.safeSave(TP.KEYS.LEDGER, TP.state.ledger);
    window.closeTradeModal();
    TP.runAdvisorStudyCycle(false);
    TP.renderLedger();
    TP.toast('Outcome recorded (' + (r >= 0 ? '+' : '') + r.toFixed(2) + 'R) & Advisor recalibrated ✓');
  };

  /* ---- Settings Modal & API Hub ---- */
  window.openSettings = function () {
    var p = TP.state.profile;
    if (TP.$('prExp')) TP.$('prExp').value = p.exp;
    if (TP.$('prMkt')) TP.$('prMkt').value = p.market;
    if (TP.$('prRisk')) TP.$('prRisk').value = p.risk;
    if (TP.$('prBudget')) TP.$('prBudget').value = p.budget;
    renderOrch();
    TP.renderApiHub();
    TP.renderDebug();
    var dlg = TP.$('settingsDlg');
    if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
  };

  window.closeSettings = function () {
    var dlg = TP.$('settingsDlg');
    if (dlg && dlg.open) dlg.close();
  };

  window.saveProfile = function (syncMarket) {
    TP.state.profile = {
      exp: (TP.$('prExp') && TP.$('prExp').value) || 'Intermediate',
      market: (TP.$('prMkt') && TP.$('prMkt').value) || 'EGX',
      risk: (TP.$('prRisk') && TP.$('prRisk').value) || 'Medium',
      budget: (TP.$('prBudget') && TP.$('prBudget').value) || 'Free Only'
    };
    TP.safeSave(TP.KEYS.PROF, TP.state.profile);
    if (syncMarket) window.setMarket(TP.state.profile.market);
    else {
      TP.updateHeaderBadges();
      TP.renderAdvisorAll();
    }
    TP.toast('Profile saved ✓');
  };

  function renderOrch() {
    var seg = TP.$('orchSeg');
    if (seg) {
      var bs = seg.querySelectorAll('.seg-b');
      if (bs[0]) bs[0].classList.toggle('active', TP.state.orchMode === 'parallel');
      if (bs[1]) bs[1].classList.toggle('active', TP.state.orchMode === 'sequential');
    }
    if (TP.$('orchDesc')) {
      TP.$('orchDesc').textContent = TP.state.orchMode === 'parallel'
        ? 'All enabled AIs vote independently and merge by real ticker consensus.'
        : 'Sequential chain: AI #1 drafts technical picks → AI #2 runs institutional Risk Audit.';
    }
  }

  window.setOrchMode = function (m) {
    TP.state.orchMode = m === 'sequential' ? 'sequential' : 'parallel';
    TP.safeSave(TP.KEYS.ORCH, TP.state.orchMode);
    renderOrch();
    TP.updateHeaderBadges();
  };

  TP.renderApiHub = function () {
    function card(a) {
      var dc = a.st === 'ok' ? 'dg' : a.st === 'err' ? 'da' : 'dgr';
      var keyRow = a.noKey
        ? '<div class="row-b"><span class="pill ' + (TP.isNativeCapHttp() ? 'pg' : 'pi') + '">' + (TP.isNativeCapHttp() ? 'Native CapacitorHttp Active' : 'Web Fetch Fallback') + '</span><button type="button" class="btn btn-s btn-xs" onclick="window.testApi(\'yahoo\')">Test EGX</button></div>'
        : '<div class="row" style="gap:6px;"><input class="inp" type="password" id="k-' + TP.esc(a.id) + '" value="' + TP.esc(a.key || '') + '" placeholder="Paste API Key..." /><button type="button" class="btn btn-s btn-xs" onclick="window.visKey(\'' + TP.esc(a.id) + '\')">Show</button><button type="button" class="btn btn-s btn-xs" onclick="window.testApi(\'' + TP.esc(a.id) + '\')">Test</button></div>';

      var modelSection = '';
      if (a.grp === 'ai' && a.id !== 'custom_ai') {
        var chips = (a.models || []).slice(0, 10).map(function (m) {
          var act = m === a.model ? ' active' : '';
          return '<button type="button" class="chip' + act + '" style="padding:3px 8px;font-size:9.5px;" data-api="' + TP.esc(a.id) + '" data-model="' + TP.esc(m) + '" onclick="window.selectModelChip(this.dataset.api,this.dataset.model)">' + TP.esc(m) + '</button>';
        }).join('');
        modelSection =
          '<div class="row" style="gap:6px;">' +
            '<input class="inp" id="m-' + TP.esc(a.id) + '" value="' + TP.esc(a.model || '') + '" placeholder="Model ID..." style="font-size:11px;padding:6px 8px;" />' +
            '<button type="button" class="btn btn-s btn-xs" style="white-space:nowrap;" onclick="window.fetchModels(\'' + TP.esc(a.id) + '\')">Models</button>' +
          '</div>' +
          (chips ? '<div class="rail" style="margin-top:2px;">' + chips + '</div>' : '');
      }
      var customSection = a.id === 'custom_ai'
        ? '<div class="g2"><input class="inp" id="u-custom_ai" value="' + TP.esc(a.baseUrl || '') + '" placeholder="Base URL" style="font-size:10.5px;" /><input class="inp" id="m-custom_ai" value="' + TP.esc(a.model || '') + '" placeholder="Model" style="font-size:10.5px;" /></div>'
        : '';

      return '<div class="card stk-xs" style="padding:10px 11px;">' +
        '<div class="row-b">' +
          '<div class="row" style="gap:7px;min-width:0;"><span class="sdot ' + dc + '"></span><div style="min-width:0;"><div class="txs xb">' + TP.esc(a.name) + '</div><div class="mut" style="font-size:10px;">' + TP.esc(a.desc) + '</div></div></div>' +
          '<label class="sw"><input type="checkbox"' + (a.on ? ' checked' : '') + ' onchange="window.togApi(\'' + TP.esc(a.id) + '\',this.checked)" /><span class="sl"></span></label>' +
        '</div>' +
        keyRow + modelSection + customSection +
      '</div>';
    }
    if (TP.$('apiDataBox')) TP.$('apiDataBox').innerHTML = TP.state.apiList.filter(function (a) { return a.grp === 'data'; }).map(card).join('');
    if (TP.$('apiAiBox')) TP.$('apiAiBox').innerHTML = TP.state.apiList.filter(function (a) { return a.grp === 'ai'; }).map(card).join('');
  };

  window.saveApis = function (silent) {
    TP.state.apiList.forEach(function (a) {
      var kEl = TP.$('k-' + a.id);
      if (kEl) a.key = kEl.value.trim();
      var mEl = TP.$('m-' + a.id);
      if (mEl && mEl.value.trim()) a.model = mEl.value.trim();
      if (a.id === 'custom_ai') {
        var uEl = TP.$('u-custom_ai');
        if (uEl) a.baseUrl = uEl.value.trim();
      }
    });
    TP.safeSave(TP.KEYS.APIS, TP.state.apiList);
    TP.updateHeaderBadges();
    if (!silent) TP.toast('API keys & models saved ✓');
  };

  window.togApi = function (id, checked) {
    var a = TP.state.apiList.find(function (x) { return x.id === id; });
    if (a) { a.on = !!checked; window.saveApis(true); }
  };

  window.visKey = function (id) {
    var el = TP.$('k-' + id);
    if (el) el.type = el.type === 'password' ? 'text' : 'password';
  };

  window.selectModelChip = function (id, model) {
    var a = TP.state.apiList.find(function (x) { return x.id === id; });
    if (!a) return;
    a.model = model;
    var el = TP.$('m-' + id);
    if (el) el.value = model;
    window.saveApis(true);
    TP.renderApiHub();
    TP.toast(a.name + ' model: ' + model);
  };

  window.clearDebugLog = function () {
    TP.debugLogs = [];
    TP.renderDebug();
  };

  window.resetCache = function () {
    try { localStorage.removeItem(TP.KEYS.WL); } catch (e) {}
    TP.state.watchlists = TP.defWatchlists();
    TP.state.liveFusion = null;
    TP.state.liveNewsCache = null;
    TP.renderWatchlist();
    TP.renderSignals();
    TP.renderNews();
    TP.updatePulse();
    TP.toast('Market cache reset (Keys, Ledger & Advisor preserved) ✓');
  };

  /* ---- Export / Import & JSON Viewer Modal ---- */
  window.exportBackup = function () { TP.exportBackup(); };
  window.exportCsvLedger = function () { TP.exportCsvLedger(); };

  window.openJsonModal = function (mode, prefillText, statusNote) {
    var dlg = TP.$('jsonDlg');
    var ta = TP.$('jsonTextarea');
    var note = TP.$('jsonStatusNote');
    var expBtns = TP.$('jsonExportBtns');
    var impBtns = TP.$('jsonImportBtns');

    if (mode === 'import') {
      TP.$('jsonDlgTitle').textContent = 'Paste JSON Backup to Restore';
      TP.$('jsonDlgSub').textContent = 'Paste previously exported TradePulse JSON below';
      ta.readOnly = false;
      ta.value = '';
      expBtns.style.display = 'none';
      impBtns.style.display = 'block';
    } else {
      TP.$('jsonDlgTitle').textContent = 'TradePulse JSON Backup';
      TP.$('jsonDlgSub').textContent = 'Copy or save this JSON anywhere safely';
      ta.readOnly = true;
      ta.value = prefillText || JSON.stringify(TP.buildBackupObject(), null, 2);
      expBtns.style.display = 'grid';
      impBtns.style.display = 'none';
    }

    if (statusNote) {
      note.style.display = 'block';
      note.textContent = statusNote;
    } else {
      note.style.display = 'none';
    }

    if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
  };

  window.closeJsonModal = function () {
    var dlg = TP.$('jsonDlg');
    if (dlg && dlg.open) dlg.close();
  };

  window.copyJsonBackup = async function () {
    var ta = TP.$('jsonTextarea');
    if (!ta || !ta.value) return;
    var ok = await TP.copyTextReliable(ta.value);
    TP.toast(ok ? 'Full JSON backup copied to clipboard ✓' : 'Select text and copy manually');
  };

  window.importPastedJson = function () {
    var ta = TP.$('jsonTextarea');
    if (!ta || !ta.value.trim()) { TP.toast('Paste JSON backup first'); return; }
    try {
      TP.applyImportedBackup(ta.value.trim());
      window.closeJsonModal();
      window.closeSettings();
      initUI();
      TP.toast('Backup restored successfully ✓');
    } catch (e) {
      TP.toast('Invalid JSON backup: ' + (e && e.message ? e.message : 'parse error'));
    }
  };

  window.importBackup = function (ev) {
    var f = ev && ev.target && ev.target.files && ev.target.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        TP.applyImportedBackup(String(rd.result || ''));
        window.closeSettings();
        initUI();
        TP.toast('Backup imported successfully ✓');
      } catch (e) {
        TP.toast('Invalid JSON backup file');
      }
    };
    rd.readAsText(f);
    ev.target.value = '';
  };

  /* ---- Full App Boot ---- */
  function initUI() {
    window.setMarket(TP.state.profile.market || 'EGX');
    window.calcSizer();
    renderChecklist();
    TP.updateHeaderBadges();
    TP.updatePulse();
    TP.renderWatchlist();
    TP.renderSignals();
    TP.renderLedger();
    TP.renderNews();
    TP.renderAdvisorAll();
    TP.initLearn();
  }

  document.addEventListener('DOMContentLoaded', function () {
    try {
      initState();
      TP.initDialogFallbacks();
      initUI();
      setInterval(TP.updatePulse, 60000);
    } catch (e) {
      TP.showFatalError(e && e.message ? e.message : String(e));
    }
  });
})();
