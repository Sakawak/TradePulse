/* ============================================================
   TradePulse v5.0 — Adaptive Self-Studying Trading Advisor
   Pre-trade grading, compliance attribution, rule auto-calibration,
   Tiltmeter psychology engine, and equity/edge analytics (100% local)
   ============================================================ */
(function () {
  'use strict';

  var TP = window.TP = window.TP || {};

  var RULE_DEFS = [
    { id: 'RR_FILTER', name: 'Net R:R Expectancy Filter', desc: 'Verifies fee-adjusted Reward:Risk meets adaptive minimum.' },
    { id: 'RISK_SIZE', name: 'Position Risk Cap', desc: 'Protects capital by capping risk % per trade & during drawdowns.' },
    { id: 'TREND_ALIGN', name: 'Trend Alignment (SMA20/50)', desc: 'Checks trade direction against moving-average market structure.' },
    { id: 'RSI_REGIME', name: 'RSI Exhaustion Guard', desc: 'Flags overbought entries on longs and oversold traps on shorts.' },
    { id: 'TILT_GUARD', name: 'Psychology & Tilt Guard', desc: 'Detects FOMO, Revenge, and Overconfidence before execution.' },
    { id: 'STREAK_GUARD', name: 'Losing Streak Cooldown', desc: 'Advises size reduction after consecutive losses to stop spirals.' },
    { id: 'SETUP_EDGE', name: 'Personal Setup Edge', desc: 'Learns which setups win or lose in your own trade history.' },
    { id: 'FEE_DRAG', name: 'Fee Drag Efficiency', desc: 'Prevents tight stops where EGX/broker fees eat >15% of risk.' }
  ];

  TP.defaultAdvisorState = function () {
    var rules = {};
    RULE_DEFS.forEach(function (r) {
      rules[r.id] = {
        weight: 1.0,
        triggers: 0,
        warnings: 0,
        followedCount: 0,
        ignoredCount: 0,
        correctCalls: 0,
        evaluatedCalls: 0,
        followedRSum: 0,
        ignoredRSum: 0
      };
    });
    return {
      cycles: 0,
      lastStudiedAt: null,
      thresholds: {
        minRR: 1.5,
        rsiOverbought: 70,
        rsiOversold: 30,
        maxFeeDragPct: 15
      },
      rules: rules,
      evolutionLog: [
        {
          ts: TP.isoDate() + ' ' + TP.nowTime(),
          msg: 'Advisor initialized with baseline institutional rules (Min R:R 1.50, RSI Guard 70/30). Log and close paper trades to trigger automatic self-study calibration.'
        }
      ],
      lastEval: null,
      currentMood: 'Focused'
    };
  };

  TP.loadAdvisorState = function () {
    var saved = TP.safeLoad(TP.KEYS.ADVISOR, null);
    var def = TP.defaultAdvisorState();
    if (!saved || typeof saved !== 'object') {
      TP.safeSave(TP.KEYS.ADVISOR, def);
      return def;
    }
    var merged = Object.assign({}, def, saved);
    merged.thresholds = Object.assign({}, def.thresholds, saved.thresholds || {});
    merged.rules = Object.assign({}, def.rules);
    RULE_DEFS.forEach(function (r) {
      if (saved.rules && saved.rules[r.id]) {
        merged.rules[r.id] = Object.assign({}, def.rules[r.id], saved.rules[r.id]);
      }
    });
    if (!Array.isArray(merged.evolutionLog)) merged.evolutionLog = def.evolutionLog;
    if (!merged.currentMood) merged.currentMood = 'Focused';
    TP.safeSave(TP.KEYS.ADVISOR, merged);
    return merged;
  };

  /* ---- Helper: Find ticker technicals in active or any watchlist ---- */
  function findTickerData(symbol, market) {
    var clean = String(symbol || '').trim().toUpperCase().replace(/\.(CA|SR)$/i, '');
    if (!clean) return null;
    var wl = (TP.state && TP.state.watchlists) || {};
    var pools = [wl[market] || []].concat(Object.keys(wl).filter(function (k) { return k !== market; }).map(function (k) { return wl[k]; }));
    for (var p = 0; p < pools.length; p++) {
      var arr = pools[p] || [];
      for (var i = 0; i < arr.length; i++) {
        var disp = String(arr[i].disp || '').toUpperCase().replace(/\.(CA|SR)$/i, '');
        var sym = String(arr[i].sym || '').toUpperCase().replace(/\.(CA|SR)$/i, '');
        if (disp === clean || sym === clean) return arr[i];
      }
    }
    return null;
  }

  /* ---- Compute Closed-Trade Statistics & Psychology Metrics ---- */
  TP.computeJournalAnalytics = function () {
    var ledger = (TP.state && TP.state.ledger) || [];
    var closed = ledger.filter(function (t) { return t.closed && t.outcome; });
    var chrono = closed.slice().reverse(); /* oldest -> newest for equity curve */

    var wins = 0, losses = 0, bes = 0;
    var grossWinR = 0, grossLossR = 0, totalR = 0;
    var peakR = 0, maxDdR = 0, curR = 0;
    var curve = [0];

    var followed = { n: 0, wins: 0, rSum: 0 };
    var partial = { n: 0, wins: 0, rSum: 0 };
    var ignored = { n: 0, wins: 0, rSum: 0 };

    var bySetup = {};
    var byMood = {};
    var byMarket = {};

    chrono.forEach(function (t) {
      var o = t.outcome;
      var r = typeof o.realizedR === 'number' && !isNaN(o.realizedR) ? o.realizedR : 0;
      if (o.result === 'WIN') { wins++; grossWinR += Math.max(0, r); }
      else if (o.result === 'LOSS') { losses++; grossLossR += Math.abs(Math.min(0, r)); }
      else { bes++; }

      totalR += r;
      curR += r;
      curve.push(+curR.toFixed(2));
      if (curR > peakR) peakR = curR;
      var dd = peakR - curR;
      if (dd > maxDdR) maxDdR = dd;

      var bucket = o.compliance === 'ignored' ? ignored : o.compliance === 'partial' ? partial : followed;
      bucket.n++;
      if (o.result === 'WIN') bucket.wins++;
      bucket.rSum += r;

      var setup = t.setup || 'Other';
      if (!bySetup[setup]) bySetup[setup] = { n: 0, wins: 0, rSum: 0 };
      bySetup[setup].n++;
      if (o.result === 'WIN') bySetup[setup].wins++;
      bySetup[setup].rSum += r;

      var mood = t.mood || 'Focused';
      if (!byMood[mood]) byMood[mood] = { n: 0, wins: 0, rSum: 0 };
      byMood[mood].n++;
      if (o.result === 'WIN') byMood[mood].wins++;
      byMood[mood].rSum += r;

      var mkt = t.market || 'EGX';
      if (!byMarket[mkt]) byMarket[mkt] = { n: 0, wins: 0, rSum: 0 };
      byMarket[mkt].n++;
      if (o.result === 'WIN') byMarket[mkt].wins++;
      byMarket[mkt].rSum += r;
    });

    /* Recent consecutive losses (newest first) */
    var lossStreak = 0;
    for (var i = 0; i < closed.length; i++) {
      if (closed[i].outcome.result === 'LOSS') lossStreak++;
      else break;
    }

    /* Tiltmeter (0-100: 100 = peak calm discipline, <55 = elevated tilt risk) */
    var recent = closed.slice(0, 6);
    var tiltScore = 88;
    if (recent.length) {
      var badMoods = recent.filter(function (t) {
        return ['FOMO', 'Revenge', 'Overconfident'].indexOf(t.mood) !== -1;
      }).length;
      var ignoredCnt = recent.filter(function (t) { return t.outcome && t.outcome.compliance === 'ignored'; }).length;
      tiltScore = Math.max(15, Math.min(100, 96 - (badMoods * 14) - (ignoredCnt * 12) - (lossStreak * 8)));
    }

    var n = closed.length;
    var winRate = n ? (wins / n) * 100 : 0;
    var expectancy = n ? (totalR / n) : 0;
    var profitFactor = grossLossR > 0 ? (grossWinR / grossLossR) : (grossWinR > 0 ? 9.99 : 0);
    var avgWinR = wins ? (grossWinR / wins) : 0;
    var avgLossR = losses ? (grossLossR / losses) : 0;

    var folAvgR = followed.n ? (followed.rSum / followed.n) : null;
    var ignAvgR = ignored.n ? (ignored.rSum / ignored.n) : null;
    var adviceLift = (folAvgR !== null && ignAvgR !== null) ? (folAvgR - ignAvgR) : null;
    var disciplinePct = n ? (((followed.n + partial.n * 0.5) / n) * 100) : null;

    return {
      totalLogged: ledger.length,
      openCount: ledger.length - n,
      closedCount: n,
      wins: wins,
      losses: losses,
      bes: bes,
      winRate: winRate,
      expectancy: expectancy,
      profitFactor: profitFactor,
      totalR: totalR,
      avgWinR: avgWinR,
      avgLossR: avgLossR,
      maxDdR: maxDdR,
      currentDdR: Math.max(0, peakR - curR),
      lossStreak: lossStreak,
      tiltScore: tiltScore,
      curve: curve,
      followed: followed,
      partial: partial,
      ignored: ignored,
      adviceLift: adviceLift,
      disciplinePct: disciplinePct,
      bySetup: bySetup,
      byMood: byMood,
      byMarket: byMarket
    };
  };

  /* ---- Core Pre-Trade Evaluator (Grades Plan + Issues Trackable Advice) ---- */
  TP.evaluateTradePlan = function (input) {
    var adv = TP.state.advisor;
    var prof = TP.state.profile;
    var analytics = TP.computeJournalAnalytics();

    var market = input.market || TP.state.activeMkt || 'EGX';
    var symbol = String(input.symbol || '').trim().toUpperCase() || 'TICKER';
    var side = input.side === 'SELL' ? 'SELL' : 'BUY';
    var entry = parseFloat(input.entry) || 0;
    var stop = parseFloat(input.stop) || 0;
    var target = parseFloat(input.target) || 0;
    var riskPct = parseFloat(input.riskPct) || 0;
    var setup = input.setup || 'Pullback to SMA20';
    var mood = input.mood || adv.currentMood || 'Focused';
    var feePct = typeof input.feePct === 'number' ? input.feePct : TP.defaultFeeFor(market);
    var feeDec = feePct / 100;

    var items = [];
    var score = 100;

    function addRule(ruleId, status, title, detail, basePenalty) {
      var rState = adv.rules[ruleId] || { weight: 1.0 };
      var w = rState.weight || 1.0;
      var penalty = Math.round((basePenalty || 0) * w);
      score -= penalty;
      items.push({
        ruleId: ruleId,
        status: status, /* 'pass' | 'warn' | 'block' */
        title: title,
        detail: detail,
        weight: +w.toFixed(2),
        penalty: penalty
      });
    }

    /* Validate Price Geometry */
    var validGeom = entry > 0 && stop > 0 && target > 0 &&
      (side === 'BUY' ? (stop < entry && target > entry) : (stop > entry && target < entry));

    var riskDist = Math.abs(entry - stop);
    var rewardDist = side === 'BUY' ? (target - entry) : (entry - target);
    var feePerShare = entry * feeDec;
    var netRiskPerShare = riskDist + feePerShare;
    var netRewardPerShare = rewardDist - feePerShare;
    var netRR = (validGeom && netRiskPerShare > 0) ? (netRewardPerShare / netRiskPerShare) : 0;
    var feeDragPct = (riskDist > 0) ? ((feePerShare / riskDist) * 100) : 100;

    /* 1. RR_FILTER */
    var minRR = adv.thresholds.minRR || 1.5;
    if (!validGeom) {
      addRule('RR_FILTER', 'block', 'Invalid Stop / Target Geometry',
        side === 'BUY'
          ? 'For a LONG trade, Stop-Loss must be below Entry and Target above Entry.'
          : 'For a SHORT trade, Stop-Loss must be above Entry and Target below Entry.', 40);
    } else if (netRR < 1.2) {
      addRule('RR_FILTER', 'block', 'Poor Net R:R (1 : ' + netRR.toFixed(2) + ')',
        'Fee-adjusted reward does not justify risk. Wait for a cleaner pullback or skip (learned floor: 1:' + minRR.toFixed(1) + ').', 28);
    } else if (netRR < minRR) {
      addRule('RR_FILTER', 'warn', 'Below Learned R:R Floor (1 : ' + netRR.toFixed(2) + ')',
        'Your calibrated target is >= 1:' + minRR.toFixed(1) + ' net of ' + feePct.toFixed(2) + '% fees. Tighten entry or pass.', 16);
    } else {
      addRule('RR_FILTER', 'pass', 'Strong Asymmetric R:R (1 : ' + netRR.toFixed(2) + ')',
        'Meets fee-adjusted expectancy standard (>= 1:' + minRR.toFixed(1) + '). Profitable even under 45% win rate.', 0);
    }

    /* 2. RISK_SIZE */
    var riskCap = prof.risk === 'Low' ? 1.0 : prof.risk === 'High' ? 3.0 : 2.0;
    var ddActive = analytics.currentDdR >= 3.0 || analytics.lossStreak >= 2;
    var effCap = ddActive ? +(riskCap * 0.65).toFixed(2) : riskCap;

    if (riskPct <= 0) {
      addRule('RISK_SIZE', 'warn', 'Missing Risk % Budget', 'Define explicit capital risk (recommended 0.5%–' + effCap + '%).', 12);
    } else if (riskPct > effCap * 1.35) {
      addRule('RISK_SIZE', 'block', 'Excessive Position Risk (' + riskPct + '%)',
        'Exceeds your ' + prof.risk + '-risk guardrail (' + effCap + '%' + (ddActive ? ' drawdown-adjusted' : '') + '). Cut size immediately.', 26);
    } else if (riskPct > effCap) {
      addRule('RISK_SIZE', 'warn', 'Slightly Elevated Risk (' + riskPct + '%)',
        'Cap risk at <= ' + effCap + '%' + (ddActive ? ' while recovering from recent losses.' : ' for steady compounding.'), 13);
    } else {
      addRule('RISK_SIZE', 'pass', 'Disciplined Risk Sizing (' + riskPct + '%)',
        'Within your ' + effCap + '% guardrail. Survives a 10-trade losing streak cleanly.', 0);
    }

    /* 3. FEE_DRAG */
    var maxFeeDrag = adv.thresholds.maxFeeDragPct || 15;
    if (validGeom && feeDragPct > maxFeeDrag) {
      addRule('FEE_DRAG', 'warn', 'High Fee Drag (' + feeDragPct.toFixed(1) + '% of Stop)',
        'Stop distance is too tight relative to ' + feePct.toFixed(2) + '% round-trip fees on ' + market + '. Widen timeframe or stop.', 11);
    } else if (validGeom) {
      addRule('FEE_DRAG', 'pass', 'Efficient Cost Structure (' + feeDragPct.toFixed(1) + '% fee drag)',
        'Stop distance gives the trade room to breathe without fee erosion.', 0);
    }

    /* 4. TREND_ALIGN & 5. RSI_REGIME (when ticker is in watchlist) */
    var tk = findTickerData(symbol, market);
    if (tk) {
      var upTrend = tk.s20 >= tk.s50;
      var aligned = (side === 'BUY' && upTrend) || (side === 'SELL' && !upTrend);
      if (aligned) {
        addRule('TREND_ALIGN', 'pass', 'Trend Aligned (' + tk.disp + ': SMA20 ' + (upTrend ? '>' : '<') + ' SMA50)',
          'Trading with primary moving-average flow (' + tk.s20.toFixed(2) + ' vs ' + tk.s50.toFixed(2) + ').', 0);
      } else {
        addRule('TREND_ALIGN', 'warn', 'Counter-Trend Setup on ' + tk.disp,
          side + ' opposes SMA20/50 trend (' + tk.s20.toFixed(2) + ' vs ' + tk.s50.toFixed(2) + '). Require strong confirmation & smaller size.', 14);
      }

      var ob = adv.thresholds.rsiOverbought || 70;
      var os = adv.thresholds.rsiOversold || 30;
      if (side === 'BUY' && tk.rsi >= ob) {
        addRule('RSI_REGIME', 'warn', 'Overbought RSI Caution (RSI ' + tk.rsi + ' >= ' + ob + ')',
          'Chasing extended momentum risks an immediate mean-reversion pullback. Wait for a retest.', 16);
      } else if (side === 'SELL' && tk.rsi <= os) {
        addRule('RSI_REGIME', 'warn', 'Oversold RSI Caution (RSI ' + tk.rsi + ' <= ' + os + ')',
          'Selling into capitulation risks a sharp short-covering bounce.', 15);
      } else {
        addRule('RSI_REGIME', 'pass', 'Healthy RSI Regime (' + tk.disp + ' RSI ' + tk.rsi + ')',
          'Momentum sits inside balanced range (' + os + '–' + ob + ').', 0);
      }
    } else {
      addRule('TREND_ALIGN', 'pass', 'Custom Symbol (Add to Monitor for Auto Technicals)',
        'Add ' + symbol + ' to Monitor Watchlist so the Advisor can cross-check live SMA20/50 & RSI.', 0);
    }

    /* 6. TILT_GUARD (Psychology + Historical Emotion Edge) */
    var riskyMoods = ['FOMO', 'Revenge', 'Overconfident'];
    var moodHist = analytics.byMood[mood];
    if (riskyMoods.indexOf(mood) !== -1) {
      var histTxt = (moodHist && moodHist.n >= 2)
        ? (' Your own journal shows ' + mood + ' trades average ' + (moodHist.rSum / moodHist.n).toFixed(2) + 'R across ' + moodHist.n + ' trades.')
        : ' Emotional entries destroy edge faster than bad indicators.';
      addRule('TILT_GUARD', mood === 'Revenge' ? 'block' : 'warn', 'Emotional Risk Detected: ' + mood,
        'Pause 15 minutes before acting.' + histTxt, mood === 'Revenge' ? 35 : 26);
      score = Math.min(score, mood === 'Revenge' ? 36 : 64);
    } else {
      var calmTxt = (moodHist && moodHist.n >= 2)
        ? (' Historical avg in ' + mood + ' state: ' + (moodHist.rSum / moodHist.n >= 0 ? '+' : '') + (moodHist.rSum / moodHist.n).toFixed(2) + 'R.')
        : ' Objective mindset supports clean execution.';
      addRule('TILT_GUARD', 'pass', 'Disciplined Mindset: ' + mood, calmTxt, 0);
    }

    /* 7. STREAK_GUARD */
    if (analytics.lossStreak >= 3) {
      addRule('STREAK_GUARD', 'block', 'Cooldown Alert: ' + analytics.lossStreak + ' Consecutive Losses',
        'Tilt probability is elevated. Step back for 1 session or trade at 50% size on A+ setups only.', 20);
    } else if (analytics.lossStreak === 2) {
      addRule('STREAK_GUARD', 'warn', '2-Loss Streak Caution',
        'Cut risk by 35% until you log a clean disciplined win.', 10);
    } else {
      addRule('STREAK_GUARD', 'pass', 'No Loss-Streak Pressure',
        'Tiltmeter reads ' + analytics.tiltScore + '/100 — cleared for standard sizing.', 0);
    }

    /* 8. SETUP_EDGE (Learned from User's Own History) */
    var setupHist = analytics.bySetup[setup];
    if (setup === 'Impulse / Unplanned') {
      addRule('SETUP_EDGE', 'block', 'Unplanned / Impulse Trade',
        'Never risk capital without a written playbook setup. Skip this trade.', 25);
    } else if (setupHist && setupHist.n >= 2) {
      var avgR = setupHist.rSum / setupHist.n;
      var wr = Math.round((setupHist.wins / setupHist.n) * 100);
      if (avgR < -0.15) {
        addRule('SETUP_EDGE', 'warn', 'Negative Historical Edge on "' + setup + '"',
          'Your past ' + setupHist.n + ' trades averaged ' + avgR.toFixed(2) + 'R (' + wr + '% win rate). Review playbook or reduce size.', 15);
      } else if (avgR >= 0.4) {
        score = Math.min(100, score + 4);
        addRule('SETUP_EDGE', 'pass', 'Proven Personal Edge: "' + setup + '"',
          'Your journal shows +' + avgR.toFixed(2) + 'R avg (' + wr + '% WR across ' + setupHist.n + ' trades).', 0);
      } else {
        addRule('SETUP_EDGE', 'pass', 'Tracked Setup: "' + setup + '"',
          'History: ' + (avgR >= 0 ? '+' : '') + avgR.toFixed(2) + 'R avg (' + setupHist.n + ' trades).', 0);
      }
    } else {
      addRule('SETUP_EDGE', 'pass', 'Defined Playbook: "' + setup + '"',
        'Log & close 2+ trades with this setup so the Advisor can compute your personal expectancy.', 0);
    }

    score = Math.max(0, Math.min(100, Math.round(score)));
    var hasBlock = items.some(function (x) { return x.status === 'block'; });
    var warnCount = items.filter(function (x) { return x.status === 'warn'; }).length;

    var grade, gradeCls, verdict, verdictPill;
    if (!hasBlock && score >= 90) { grade = 'A+'; gradeCls = 'grade-a'; verdict = 'STRONG GO'; verdictPill = 'pg-solid'; }
    else if (!hasBlock && score >= 80) { grade = 'A'; gradeCls = 'grade-a'; verdict = 'GO — DISCIPLINED'; verdictPill = 'pg'; }
    else if (!hasBlock && score >= 68) { grade = 'B'; gradeCls = 'grade-b'; verdict = 'PROCEED WITH CAUTION'; verdictPill = 'pi'; }
    else if (!hasBlock && score >= 54) { grade = 'C'; gradeCls = 'grade-c'; verdict = 'REDUCE SIZE 50%'; verdictPill = 'pw'; }
    else if (score >= 38) { grade = 'D'; gradeCls = 'grade-d'; verdict = 'SKIP / WAIT FOR BETTER'; verdictPill = 'pr'; }
    else { grade = 'F'; gradeCls = 'grade-d'; verdict = 'STAND DOWN — HIGH RISK'; verdictPill = 'pr'; }

    var result = {
      symbol: symbol,
      market: market,
      side: side,
      entry: entry,
      stop: stop,
      target: target,
      riskPct: riskPct,
      setup: setup,
      mood: mood,
      netRR: +netRR.toFixed(2),
      feeDragPct: +feeDragPct.toFixed(1),
      score: score,
      grade: grade,
      gradeCls: gradeCls,
      verdict: verdict,
      verdictPill: verdictPill,
      warnCount: warnCount,
      hasBlock: hasBlock,
      rules: items
    };
    adv.lastEval = result;
    return result;
  };

  /* ---- CLOSED-LOOP SELF-STUDY ENGINE: Studies Advice Outcomes & Recalibrates ---- */
  TP.runAdvisorStudyCycle = function (manualTrigger) {
    var adv = TP.state.advisor;
    var ledger = TP.state.ledger || [];
    var closed = ledger.filter(function (t) { return t.closed && t.outcome; });

    /* Reset aggregated rule counters and recompute cleanly from full immutable ledger */
    var fresh = TP.defaultAdvisorState().rules;
    var changes = [];

    closed.forEach(function (t) {
      var o = t.outcome;
      var r = typeof o.realizedR === 'number' ? o.realizedR : 0;
      var rules = Array.isArray(t.adviceRules) ? t.adviceRules : [];
      var comp = o.compliance || 'followed';

      rules.forEach(function (ar) {
        var bucket = fresh[ar.ruleId];
        if (!bucket) return;
        bucket.triggers++;
        var flagged = ar.status === 'warn' || ar.status === 'block';
        if (flagged) bucket.warnings++;

        if (comp === 'ignored') {
          bucket.ignoredCount++;
          bucket.ignoredRSum += r;
          /* If advisor warned/blocked, user ignored, and trade lost => Advisor was RIGHT */
          if (flagged) {
            bucket.evaluatedCalls++;
            if (o.result === 'LOSS' || r < 0) bucket.correctCalls++;
          }
        } else {
          bucket.followedCount++;
          bucket.followedRSum += r;
          /* If advisor passed and user followed cleanly and won => Advisor was RIGHT */
          if (!flagged) {
            bucket.evaluatedCalls++;
            if (o.result === 'WIN' || r > 0) bucket.correctCalls++;
          }
        }
      });
    });

    /* Auto-calibrate weights (0.65x to 1.75x) based on actual effectiveness */
    RULE_DEFS.forEach(function (def) {
      var b = fresh[def.id];
      var oldW = (adv.rules[def.id] && adv.rules[def.id].weight) || 1.0;
      var newW = 1.0;

      if (b.evaluatedCalls >= 2) {
        var acc = b.correctCalls / b.evaluatedCalls; /* 0..1 */
        /* Also reward rules where ignoring them caused negative R */
        var ignAvg = b.ignoredCount > 0 ? (b.ignoredRSum / b.ignoredCount) : 0;
        var folAvg = b.followedCount > 0 ? (b.followedRSum / b.followedCount) : 0;
        var liftBonus = (b.ignoredCount > 0 && ignAvg < -0.25) ? 0.25 : 0;
        var followBonus = (b.followedCount > 0 && folAvg > 0.35) ? 0.1 : 0;
        newW = 0.70 + (acc * 0.75) + liftBonus + followBonus;
        newW = +Math.max(0.65, Math.min(1.75, newW)).toFixed(2);
      }
      b.weight = newW;

      if (Math.abs(newW - oldW) >= 0.08 && b.evaluatedCalls >= 2) {
        var dir = newW > oldW ? 'Increased' : 'Reduced';
        changes.push(dir + ' "' + def.name + '" weight (' + oldW.toFixed(2) + 'x -> ' + newW.toFixed(2) + 'x) from ' + Math.round((b.correctCalls / b.evaluatedCalls) * 100) + '% accuracy.');
      }
    });

    /* Adaptive Threshold Tuning */
    var oldMinRR = adv.thresholds.minRR || 1.5;
    var lowRRTrades = closed.filter(function (t) {
      var rr = t.plannedRR || 0;
      return rr > 0 && rr < 1.8;
    });
    if (lowRRTrades.length >= 2) {
      var lowRRAvg = lowRRTrades.reduce(function (s, t) { return s + (t.outcome.realizedR || 0); }, 0) / lowRRTrades.length;
      if (lowRRAvg < 0 && oldMinRR < 1.8) {
        adv.thresholds.minRR = 1.8;
        changes.push('Raised minimum Net R:R floor from 1:' + oldMinRR.toFixed(1) + ' to 1:1.8 because sub-1.8R setups averaged ' + lowRRAvg.toFixed(2) + 'R.');
      } else if (lowRRAvg > 0.5 && oldMinRR > 1.5) {
        adv.thresholds.minRR = 1.5;
        changes.push('Normalized minimum Net R:R floor back to 1:1.5 after strong execution.');
      }
    }

    var oldRsi = adv.thresholds.rsiOverbought || 70;
    var rsiWarnLosses = closed.filter(function (t) {
      return (t.adviceRules || []).some(function (r) { return r.ruleId === 'RSI_REGIME' && r.status !== 'pass'; }) &&
        t.outcome.result === 'LOSS';
    }).length;
    if (rsiWarnLosses >= 2 && oldRsi > 66) {
      adv.thresholds.rsiOverbought = 66;
      changes.push('Tightened RSI Overbought Guard from ' + oldRsi + ' to 66 after ' + rsiWarnLosses + ' momentum-exhaustion losses.');
    }

    adv.rules = fresh;
    adv.cycles = (adv.cycles || 0) + 1;
    adv.lastStudiedAt = TP.isoDate() + ' ' + TP.nowTime();

    if (changes.length) {
      changes.forEach(function (c) {
        adv.evolutionLog.unshift({ ts: adv.lastStudiedAt, msg: 'Cycle #' + adv.cycles + ': ' + c });
      });
    } else if (manualTrigger) {
      var an = TP.computeJournalAnalytics();
      var summary = closed.length
        ? ('Cycle #' + adv.cycles + ': Audited ' + closed.length + ' closed trades (WR ' + an.winRate.toFixed(0) + '%, Exp ' + (an.expectancy >= 0 ? '+' : '') + an.expectancy.toFixed(2) + 'R). Current weights remain optimal.')
        : ('Cycle #' + adv.cycles + ': Waiting for closed trades to measure advice compliance & calibrate weights.');
      adv.evolutionLog.unshift({ ts: adv.lastStudiedAt, msg: summary });
    }
    if (adv.evolutionLog.length > 25) adv.evolutionLog = adv.evolutionLog.slice(0, 25);

    TP.safeSave(TP.KEYS.ADVISOR, adv);
    TP.renderAdvisorAll();
    if (manualTrigger) TP.toast('Advisor Study Cycle #' + adv.cycles + ' completed ✓');
  };

  /* ---- Render Equity Curve SVG ---- */
  function buildEquityCurveSvg(curve) {
    if (!curve || curve.length < 2) {
      return '<div class="mut" style="text-align:center;padding:18px 8px;">Close at least 1 paper trade (or load Sample Data) to plot your cumulative R-Multiple equity curve.</div>';
    }
    var w = 360, h = 112, padX = 12, padY = 14;
    var minV = Math.min.apply(null, curve.concat([0]));
    var maxV = Math.max.apply(null, curve.concat([0]));
    var span = Math.max(0.5, maxV - minV);

    function sx(i) { return padX + (i / (curve.length - 1)) * (w - padX * 2); }
    function sy(v) { return h - padY - ((v - minV) / span) * (h - padY * 2); }

    var pts = curve.map(function (v, i) { return sx(i).toFixed(1) + ',' + sy(v).toFixed(1); }).join(' ');
    var zeroY = sy(0).toFixed(1);
    var areaPts = sx(0).toFixed(1) + ',' + zeroY + ' ' + pts + ' ' + sx(curve.length - 1).toFixed(1) + ',' + zeroY;
    var lastVal = curve[curve.length - 1];
    var stroke = lastVal >= 0 ? '#0B3D2E' : '#B42318';
    var fill = lastVal >= 0 ? 'rgba(15, 81, 50, 0.14)' : 'rgba(180, 35, 24, 0.12)';
    var dots = curve.map(function (v, i) {
      return '<circle cx="' + sx(i).toFixed(1) + '" cy="' + sy(v).toFixed(1) + '" r="3" fill="' + (v >= 0 ? '#0B3D2E' : '#B42318') + '" stroke="#FFFFFF" stroke-width="1.2" />';
    }).join('');

    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="112" role="img" aria-label="Cumulative R-Multiple Equity Curve">' +
      '<line x1="' + padX + '" y1="' + zeroY + '" x2="' + (w - padX) + '" y2="' + zeroY + '" stroke="#B6D6C6" stroke-dasharray="4 3" stroke-width="1.2" />' +
      '<polygon points="' + areaPts + '" fill="' + fill + '" />' +
      '<polyline points="' + pts + '" fill="none" stroke="' + stroke + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />' +
      dots +
      '<text x="' + padX + '" y="11" font-size="9" fill="#526960" font-weight="700">Peak: ' + (maxV >= 0 ? '+' : '') + maxV.toFixed(1) + 'R</text>' +
      '<text x="' + (w - padX) + '" y="11" text-anchor="end" font-size="9" fill="' + stroke + '" font-weight="800">Now: ' + (lastVal >= 0 ? '+' : '') + lastVal.toFixed(2) + 'R</text>' +
    '</svg>';
  }

  /* ---- Render All Advisor Views ---- */
  TP.renderAdvisorAll = function () {
    var adv = TP.state.advisor;
    var an = TP.computeJournalAnalytics();

    /* Hero KPIs */
    if (TP.$('kpiWinRate')) TP.$('kpiWinRate').textContent = an.closedCount ? (an.winRate.toFixed(0) + '%') : '--%';
    if (TP.$('kpiExp')) TP.$('kpiExp').textContent = (an.expectancy >= 0 ? '+' : '') + an.expectancy.toFixed(2) + 'R';
    if (TP.$('kpiAdviceLift')) {
      TP.$('kpiAdviceLift').textContent = an.adviceLift !== null
        ? ((an.adviceLift >= 0 ? '+' : '') + an.adviceLift.toFixed(2) + 'R')
        : '--';
    }
    if (TP.$('kpiDiscipline')) TP.$('kpiDiscipline').textContent = an.disciplinePct !== null ? (an.disciplinePct.toFixed(0) + '%') : '--%';
    if (TP.$('advTiltPill')) {
      var tLabel = an.tiltScore >= 75 ? ('Tilt: Calm (' + an.tiltScore + ')') : an.tiltScore >= 55 ? ('Tilt: Caution (' + an.tiltScore + ')') : ('Tilt: High Risk (' + an.tiltScore + ')');
      TP.$('advTiltPill').textContent = tLabel;
    }
    if (TP.$('advStudyCycleBadge')) TP.$('advStudyCycleBadge').textContent = 'Cycle #' + (adv.cycles || 0);
    if (TP.$('advActiveMarketPill')) TP.$('advActiveMarketPill').textContent = TP.state.activeMkt;

    /* Evaluate current form inputs */
    window.evaluateAdvisor();

    /* Daily Coaching Brief */
    var briefEl = TP.$('advDailyBrief');
    if (briefEl) {
      var lines = [];
      if (an.closedCount === 0) {
        lines.push('<div class="adv-item pass"><div class="txs xb">Ready to Learn Your Edge</div><div class="mut">Log paper trades from the Pre-Trade Advisor or Signals, then close them with actual exit prices &amp; compliance status. Or tap <strong>Study Lab → Load Sample Data</strong> to preview adaptive calibration immediately.</div></div>');
      } else {
        /* Find best setup & costliest emotion/setup */
        var bestSetup = null, worstLeak = null;
        Object.keys(an.bySetup).forEach(function (k) {
          var s = an.bySetup[k];
          var avg = s.rSum / s.n;
          if (!bestSetup || avg > bestSetup.avg) bestSetup = { name: k, avg: avg, n: s.n };
          if (!worstLeak || avg < worstLeak.avg) worstLeak = { name: k, avg: avg, n: s.n };
        });
        if (bestSetup && bestSetup.avg > 0) {
          lines.push('<div class="adv-item pass"><div class="txs xb">Top Edge: ' + TP.esc(bestSetup.name) + '</div><div class="mut">Averaging +' + bestSetup.avg.toFixed(2) + 'R across ' + bestSetup.n + ' closed trades. Prioritize this playbook.</div></div>');
        }
        if (worstLeak && worstLeak.avg < 0) {
          lines.push('<div class="adv-item warn"><div class="txs xb">Primary Leak: ' + TP.esc(worstLeak.name) + '</div><div class="mut">Averaging ' + worstLeak.avg.toFixed(2) + 'R across ' + worstLeak.n + ' trades. Advisor is penalizing this pattern automatically.</div></div>');
        }
        if (an.adviceLift !== null) {
          lines.push('<div class="adv-item ' + (an.adviceLift >= 0 ? 'pass' : 'warn') + '"><div class="txs xb">Compliance Proof: ' + (an.adviceLift >= 0 ? '+' : '') + an.adviceLift.toFixed(2) + 'R Lift</div><div class="mut">Following Advisor averaged ' + ((an.followed.rSum / an.followed.n) >= 0 ? '+' : '') + (an.followed.rSum / an.followed.n).toFixed(2) + 'R vs ' + (an.ignored.rSum / an.ignored.n).toFixed(2) + 'R when ignoring warnings.</div></div>');
        }
      }
      briefEl.innerHTML = lines.join('');
    }

    /* Study Lab: Compliance Impact */
    var compBox = TP.$('advComplianceBox');
    if (compBox) {
      var fAvg = an.followed.n ? (an.followed.rSum / an.followed.n) : 0;
      var iAvg = an.ignored.n ? (an.ignored.rSum / an.ignored.n) : 0;
      var fWr = an.followed.n ? Math.round((an.followed.wins / an.followed.n) * 100) : 0;
      var iWr = an.ignored.n ? Math.round((an.ignored.wins / an.ignored.n) * 100) : 0;
      compBox.innerHTML =
        '<div class="g2">' +
          '<div class="vs-good">' +
            '<div class="kicker" style="color:var(--buy);">Followed Advisor</div>' +
            '<div class="kpi-val num" style="color:var(--buy);margin-top:2px;">' + (an.followed.n ? ((fAvg >= 0 ? '+' : '') + fAvg.toFixed(2) + 'R') : '--') + '</div>' +
            '<div class="mut">' + an.followed.n + ' trades • ' + fWr + '% win rate</div>' +
          '</div>' +
          '<div class="vs-bad">' +
            '<div class="kicker" style="color:var(--sell);">Ignored Advisor</div>' +
            '<div class="kpi-val num" style="color:var(--sell);margin-top:2px;">' + (an.ignored.n ? ((iAvg >= 0 ? '+' : '') + iAvg.toFixed(2) + 'R') : '--') + '</div>' +
            '<div class="mut">' + an.ignored.n + ' trades • ' + iWr + '% win rate</div>' +
          '</div>' +
        '</div>' +
        (an.adviceLift !== null
          ? '<div class="notice-ok"><strong>Studied Insight:</strong> Following your calibrated Advisor adds <strong>' + (an.adviceLift >= 0 ? '+' : '') + an.adviceLift.toFixed(2) + 'R per trade</strong> compared to overriding warnings.</div>'
          : '<div class="mut">Close trades with both Followed and Ignored tags to compute exact Compliance Lift.</div>');
    }

    /* Study Lab: Equity Curve & Stats */
    if (TP.$('advTotalRBadge')) {
      TP.$('advTotalRBadge').textContent = (an.totalR >= 0 ? '+' : '') + an.totalR.toFixed(2) + 'R';
      TP.$('advTotalRBadge').className = 'pill num ' + (an.totalR >= 0 ? 'pg' : 'pr');
    }
    if (TP.$('advEquityChart')) TP.$('advEquityChart').innerHTML = buildEquityCurveSvg(an.curve);
    if (TP.$('advPerfStats')) {
      TP.$('advPerfStats').innerHTML =
        '<div class="metric-box"><div class="kpi-lbl">Profit Factor</div><div class="txs xb num">' + (an.closedCount ? an.profitFactor.toFixed(2) : '--') + '</div></div>' +
        '<div class="metric-box"><div class="kpi-lbl">Avg Win / Loss</div><div class="txs xb num">+' + an.avgWinR.toFixed(1) + 'R / -' + an.avgLossR.toFixed(1) + 'R</div></div>' +
        '<div class="metric-box"><div class="kpi-lbl">Max Drawdown</div><div class="txs xb num" style="color:var(--sell);">-' + an.maxDdR.toFixed(2) + 'R</div></div>';
    }

    /* Study Lab: Learned Rule Calibration */
    var calEl = TP.$('advCalibrationList');
    if (calEl) {
      calEl.innerHTML = RULE_DEFS.map(function (def) {
        var st = adv.rules[def.id] || { weight: 1.0, evaluatedCalls: 0, correctCalls: 0, warnings: 0 };
        var accPct = st.evaluatedCalls ? Math.round((st.correctCalls / st.evaluatedCalls) * 100) : null;
        var wCls = st.weight > 1.1 ? 'pg' : st.weight < 0.9 ? 'pw' : 'pn';
        return '<div class="card-subtle stk-xs">' +
          '<div class="row-b">' +
            '<span class="txs xb">' + TP.esc(def.name) + '</span>' +
            '<span class="pill ' + wCls + ' num">Weight ' + st.weight.toFixed(2) + 'x</span>' +
          '</div>' +
          '<div class="row-b mut">' +
            '<span>' + (accPct !== null ? ('Accuracy: ' + accPct + '% (' + st.correctCalls + '/' + st.evaluatedCalls + ')') : 'Baseline (awaiting closed trades)') + '</span>' +
            '<span>Warnings: ' + st.warnings + '</span>' +
          '</div>' +
          '<div class="ptrack"><div class="pfill" style="width:' + (accPct !== null ? accPct : 50) + '%;"></div></div>' +
        '</div>';
      }).join('');
    }

    /* Study Lab: Setup & Emotion Breakdown */
    var brkEl = TP.$('advBreakdownBox');
    if (brkEl) {
      var setupRows = Object.keys(an.bySetup).map(function (k) {
        var s = an.bySetup[k];
        var avg = s.rSum / s.n;
        var wr = Math.round((s.wins / s.n) * 100);
        return '<div class="row-b txs" style="padding:5px 0;border-bottom:1px solid var(--border);">' +
          '<span><strong>' + TP.esc(k) + '</strong> <span class="mut">(' + s.n + 't • ' + wr + '% WR)</span></span>' +
          '<span class="xb num" style="color:' + (avg >= 0 ? 'var(--buy)' : 'var(--sell)') + ';">' + (avg >= 0 ? '+' : '') + avg.toFixed(2) + 'R</span>' +
        '</div>';
      }).join('');

      var moodRows = Object.keys(an.byMood).map(function (k) {
        var s = an.byMood[k];
        var avg = s.rSum / s.n;
        return '<span class="pill ' + (avg >= 0 ? 'pg' : 'pr') + ' num">' + TP.esc(k) + ': ' + (avg >= 0 ? '+' : '') + avg.toFixed(2) + 'R (' + s.n + ')</span>';
      }).join('');

      brkEl.innerHTML = an.closedCount
        ? ('<div><div class="kicker" style="margin-bottom:4px;">By Strategy Setup</div>' + setupRows + '</div>' +
           '<div><div class="kicker" style="margin-bottom:6px;">By Emotional Mindset</div><div class="row wrap" style="gap:5px;">' + moodRows + '</div></div>')
        : '<div class="mut">No closed trades yet to compute setup &amp; psychology edges.</div>';
    }

    /* Study Lab: Evolution Log */
    var evoEl = TP.$('advEvolutionLog');
    if (evoEl) {
      evoEl.innerHTML = (adv.evolutionLog || []).slice(0, 8).map(function (e) {
        return '<div class="card-subtle" style="padding:8px 10px;">' +
          '<div class="mut" style="font-size:9.5px;">' + TP.esc(e.ts) + '</div>' +
          '<div class="txs">' + TP.esc(e.msg) + '</div>' +
        '</div>';
      }).join('');
    }

    /* Demo button label */
    var hasDemo = (TP.state.ledger || []).some(function (t) { return t.isDemo; });
    if (TP.$('demoDataBtn')) {
      TP.$('demoDataBtn').textContent = hasDemo ? 'Clear Sample Data' : 'Load Sample Data';
    }
  };

  /* ---- UI Interaction Handlers ---- */
  window.setAdvisorMood = function (mood) {
    TP.state.advisor.currentMood = mood;
    TP.safeSave(TP.KEYS.ADVISOR, TP.state.advisor);
    var grid = TP.$('advMoodGrid');
    if (grid) {
      grid.querySelectorAll('.mood-btn').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-mood') === mood);
      });
    }
    window.evaluateAdvisor();
  };

  window.evaluateAdvisor = function () {
    var ev = TP.evaluateTradePlan({
      market: TP.state.activeMkt,
      symbol: TP.$('advSymbol') ? TP.$('advSymbol').value : 'COMI',
      side: TP.$('advSide') ? TP.$('advSide').value : 'BUY',
      entry: TP.$('advEntry') ? TP.$('advEntry').value : 84.5,
      stop: TP.$('advStop') ? TP.$('advStop').value : 81.0,
      target: TP.$('advTarget') ? TP.$('advTarget').value : 93.5,
      riskPct: TP.$('advRiskPct') ? TP.$('advRiskPct').value : 1.5,
      setup: TP.$('advSetup') ? TP.$('advSetup').value : 'Pullback to SMA20',
      mood: TP.state.advisor.currentMood
    });

    var vBox = TP.$('advVerdictBox');
    if (vBox) {
      vBox.innerHTML =
        '<div class="row" style="gap:11px;">' +
          '<div class="grade-badge ' + ev.gradeCls + '">' + TP.esc(ev.grade) + '</div>' +
          '<div style="flex:1;min-width:0;">' +
            '<div class="row-b"><span class="pill ' + ev.verdictPill + '">' + TP.esc(ev.verdict) + '</span><span class="txs xb num">' + ev.score + '/100</span></div>' +
            '<div class="txs b" style="margin-top:4px;">' + TP.esc(ev.side) + ' ' + TP.esc(ev.symbol) + ' • Net R:R <span class="num">1 : ' + ev.netRR.toFixed(2) + '</span></div>' +
            '<div class="mut">Risk ' + ev.riskPct + '% • Fee drag ' + ev.feeDragPct + '% • Mindset: ' + TP.esc(ev.mood) + '</div>' +
          '</div>' +
        '</div>';
    }

    var rBox = TP.$('advRulesList');
    if (rBox) {
      rBox.innerHTML = ev.rules.map(function (r) {
        var icon = r.status === 'pass' ? '✓' : r.status === 'warn' ? '⚠' : '✕';
        return '<div class="adv-item ' + r.status + '">' +
          '<div class="row-b"><span class="txs xb">' + icon + ' ' + TP.esc(r.title) + '</span><span class="mut num" style="font-size:9.5px;">w=' + r.weight.toFixed(2) + 'x</span></div>' +
          '<div class="mut">' + TP.esc(r.detail) + '</div>' +
        '</div>';
      }).join('');
    }
  };

  window.logAdvisedTrade = function () {
    var ev = TP.state.advisor.lastEval;
    if (!ev || ev.entry <= 0) {
      TP.toast('Enter valid Entry, Stop, and Target first');
      return;
    }
    var tf = TP.$('advTimeframe') ? TP.$('advTimeframe').value : 'Daily';
    TP.state.ledger.unshift({
      id: Date.now(),
      ts: TP.isoDate() + ' ' + TP.nowTime(),
      market: ev.market,
      tf: tf,
      symbol: ev.symbol,
      side: ev.side,
      entry: ev.entry.toFixed(2),
      target: ev.target.toFixed(2),
      stop: ev.stop.toFixed(2),
      riskPct: ev.riskPct,
      plannedRR: ev.netRR,
      setup: ev.setup,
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
    TP.toast('Logged ' + ev.symbol + ' (Grade ' + ev.grade + ') to Audit Journal ✓');
    window.setAdvisorSubtab('journal');
  };

  window.syncAdvisorToSizer = function () {
    var ev = TP.state.advisor.lastEval;
    if (!ev) return;
    window.setSizerSide(ev.side);
    if (TP.$('pEntry')) TP.$('pEntry').value = ev.entry.toFixed(2);
    if (TP.$('pStop')) TP.$('pStop').value = ev.stop.toFixed(2);
    if (TP.$('pTgt')) TP.$('pTgt').value = ev.target.toFixed(2);
    if (TP.$('pRisk')) TP.$('pRisk').value = ev.riskPct;
    if (TP.$('sizerTickerLbl')) TP.$('sizerTickerLbl').textContent = 'Loaded ' + ev.symbol + ' from Advisor • Round-trip fees included';
    window.calcSizer();
    window.switchTab('plan');
    TP.toast('Synced ' + ev.symbol + ' into Position Sizer ✓');
  };

  window.runAdvisorStudyCycle = function (manual) {
    TP.runAdvisorStudyCycle(!!manual);
  };

  window.resetAdvisorCalibration = function () {
    var fresh = TP.defaultAdvisorState();
    TP.state.advisor.rules = fresh.rules;
    TP.state.advisor.thresholds = fresh.thresholds;
    TP.state.advisor.evolutionLog.unshift({
      ts: TP.isoDate() + ' ' + TP.nowTime(),
      msg: 'Calibration reset to baseline institutional weights (1.00x, Min R:R 1.50, RSI 70/30).'
    });
    TP.safeSave(TP.KEYS.ADVISOR, TP.state.advisor);
    TP.renderAdvisorAll();
    TP.toast('Advisor weights reset to baseline');
  };

  /* ---- Optional Deep AI Advisor Debrief (Uses user's configured LLM if present) ---- */
  window.runDeepAiAdvisorStudy = async function () {
    var aiApis = TP.getActiveApis('ai');
    var box = TP.$('advAiDebriefBox');
    if (!aiApis.length) {
      TP.toast('Configure any AI key in Settings for optional AI debrief (local Study works offline!)');
      if (box) {
        box.style.display = 'flex';
        box.innerHTML = '<div class="txs xb">Offline Local Study Active</div><div class="mut">No AI API key configured. The local Self-Studying Engine above already calibrates weights offline. Add a free Gemini or Groq key in Settings for natural-language coaching debriefs.</div>';
      }
      return;
    }
    var btn = TP.$('deepAiStudyBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Analyzing Journal...'; }
    var an = TP.computeJournalAnalytics();
    var prompt = 'You are an institutional trading performance coach reviewing a paper trader\'s self-study metrics. ' +
      'Closed Trades: ' + an.closedCount + ', Win Rate: ' + an.winRate.toFixed(1) + '%, Expectancy: ' + an.expectancy.toFixed(2) + 'R, ' +
      'Profit Factor: ' + an.profitFactor.toFixed(2) + ', Max DD: -' + an.maxDdR.toFixed(2) + 'R, ' +
      'Followed Advisor Avg R: ' + (an.followed.n ? (an.followed.rSum / an.followed.n).toFixed(2) : 'N/A') + ', ' +
      'Ignored Advisor Avg R: ' + (an.ignored.n ? (an.ignored.rSum / an.ignored.n).toFixed(2) : 'N/A') + ', ' +
      'By Setup: ' + JSON.stringify(an.bySetup) + ', By Mindset: ' + JSON.stringify(an.byMood) + '. ' +
      'Give a concise 3-bullet coaching debrief: (1) Biggest Proven Edge, (2) Costliest Behavioral Leak, (3) One Concrete Rule Adjustment for the next 10 trades. Plain text only, max 110 words.';

    try {
      var res = await TP.callFirstAvailableAi(prompt, 320);
      if (res && res.ok && res.text && box) {
        box.style.display = 'flex';
        box.innerHTML = '<div class="row-b"><span class="txs xb">AI Coaching Debrief (' + TP.esc(res.prov) + ')</span><span class="pill pg">Live AI</span></div>' +
          '<div class="txs" style="white-space:pre-line;">' + TP.esc(res.text.trim()) + '</div>';
        TP.toast('AI Coaching Debrief ready ✓');
      } else {
        TP.toast('AI provider did not respond (check Debug Console)');
      }
    } catch (e) {
      TP.toast('AI debrief failed — local Study Engine still active');
    }
    if (btn) { btn.disabled = false; btn.textContent = 'AI Deep Debrief (Optional)'; }
  };

  /* ---- Load / Clear Realistic Sample Dataset (tagged isDemo:true) ---- */
  window.toggleDemoDataset = function () {
    var hasDemo = TP.state.ledger.some(function (t) { return t.isDemo; });
    if (hasDemo) {
      TP.state.ledger = TP.state.ledger.filter(function (t) { return !t.isDemo; });
      TP.safeSave(TP.KEYS.LEDGER, TP.state.ledger);
      TP.runAdvisorStudyCycle(false);
      TP.renderLedger();
      TP.toast('Sample study data cleared');
      return;
    }

    var now = Date.now();
    var samples = [
      { sym: 'COMI', mkt: 'EGX', side: 'BUY', en: 82.0, st: 79.0, tg: 89.5, ex: 89.2, r: 2.25, res: 'WIN', comp: 'followed', setup: 'Pullback to SMA20', mood: 'Focused', grade: 'A+', rules: [{ ruleId: 'RR_FILTER', status: 'pass' }, { ruleId: 'TREND_ALIGN', status: 'pass' }, { ruleId: 'TILT_GUARD', status: 'pass' }] },
      { sym: 'TMGH', mkt: 'EGX', side: 'BUY', en: 58.0, st: 55.5, tg: 64.0, ex: 63.8, r: 2.15, res: 'WIN', comp: 'followed', setup: 'Breakout & Retest', mood: 'Calm', grade: 'A', rules: [{ ruleId: 'RR_FILTER', status: 'pass' }, { ruleId: 'RSI_REGIME', status: 'pass' }, { ruleId: 'RISK_SIZE', status: 'pass' }] },
      { sym: 'ESRS', mkt: 'EGX', side: 'BUY', en: 105.0, st: 101.0, tg: 110.0, ex: 100.8, r: -1.12, res: 'LOSS', comp: 'ignored', setup: 'Impulse / Unplanned', mood: 'FOMO', grade: 'D', rules: [{ ruleId: 'RR_FILTER', status: 'warn' }, { ruleId: 'RSI_REGIME', status: 'warn' }, { ruleId: 'TILT_GUARD', status: 'warn' }, { ruleId: 'SETUP_EDGE', status: 'block' }] },
      { sym: 'FWRY', mkt: 'EGX', side: 'BUY', en: 8.10, st: 7.75, tg: 8.95, ex: 7.74, r: -1.05, res: 'LOSS', comp: 'followed', setup: 'Support Bounce', mood: 'Calm', grade: 'A', rules: [{ ruleId: 'RR_FILTER', status: 'pass' }, { ruleId: 'RISK_SIZE', status: 'pass' }] },
      { sym: 'PHDC', mkt: 'EGX', side: 'BUY', en: 6.45, st: 6.20, tg: 6.75, ex: 6.18, r: -1.18, res: 'LOSS', comp: 'ignored', setup: 'Impulse / Unplanned', mood: 'Revenge', grade: 'F', rules: [{ ruleId: 'RR_FILTER', status: 'block' }, { ruleId: 'TILT_GUARD', status: 'block' }, { ruleId: 'STREAK_GUARD', status: 'warn' }, { ruleId: 'SETUP_EDGE', status: 'block' }] },
      { sym: 'SWDY', mkt: 'EGX', side: 'BUY', en: 84.0, st: 80.5, tg: 92.5, ex: 92.0, r: 2.18, res: 'WIN', comp: 'followed', setup: 'Pullback to SMA20', mood: 'Focused', grade: 'A+', rules: [{ ruleId: 'RR_FILTER', status: 'pass' }, { ruleId: 'TREND_ALIGN', status: 'pass' }, { ruleId: 'TILT_GUARD', status: 'pass' }] },
      { sym: 'NVDA', mkt: 'US', side: 'BUY', en: 134.0, st: 129.0, tg: 145.0, ex: 144.5, r: 2.05, res: 'WIN', comp: 'followed', setup: 'Breakout & Retest', mood: 'Focused', grade: 'A', rules: [{ ruleId: 'RR_FILTER', status: 'pass' }, { ruleId: 'TREND_ALIGN', status: 'pass' }, { ruleId: 'RSI_REGIME', status: 'pass' }] },
      { sym: 'TSLA', mkt: 'US', side: 'BUY', en: 424.0, st: 410.0, tg: 444.0, ex: 409.5, r: -1.06, res: 'LOSS', comp: 'ignored', setup: 'Momentum Trend', mood: 'FOMO', grade: 'D', rules: [{ ruleId: 'RR_FILTER', status: 'warn' }, { ruleId: 'RSI_REGIME', status: 'warn' }, { ruleId: 'TILT_GUARD', status: 'warn' }] },
      { sym: 'HRHO', mkt: 'EGX', side: 'BUY', en: 21.80, st: 20.90, tg: 23.80, ex: 23.60, r: 1.90, res: 'WIN', comp: 'followed', setup: 'Pullback to SMA20', mood: 'Calm', grade: 'A', rules: [{ ruleId: 'RR_FILTER', status: 'pass' }, { ruleId: 'RISK_SIZE', status: 'pass' }, { ruleId: 'TREND_ALIGN', status: 'pass' }] }
    ];

    samples.reverse().forEach(function (s, idx) {
      var d = new Date(now - (samples.length - idx) * 86400000);
      var ts = d.toISOString().slice(0, 10) + ' 11:30:00';
      TP.state.ledger.unshift({
        id: now - idx * 1000,
        isDemo: true,
        ts: ts,
        market: s.mkt,
        tf: 'Daily',
        symbol: s.sym,
        side: s.side,
        entry: s.en.toFixed(2),
        target: s.tg.toFixed(2),
        stop: s.st.toFixed(2),
        riskPct: 1.5,
        plannedRR: +((s.tg - s.en) / (s.en - s.st)).toFixed(2),
        setup: s.setup,
        mood: s.mood,
        status: 'CLOSED (' + s.res + ')',
        closed: true,
        advisorGrade: s.grade,
        advisorVerdict: s.comp === 'ignored' ? 'SKIP / WAIT FOR BETTER' : 'GO — DISCIPLINED',
        adviceRules: s.rules,
        outcome: {
          closedAt: ts,
          exitPrice: s.ex,
          result: s.res,
          realizedR: s.r,
          compliance: s.comp,
          mistake: s.comp === 'ignored' ? 'Entered Late / Chased' : 'Executed Plan Cleanly',
          notes: s.comp === 'ignored' ? 'Sample trade: Overrode Advisor warning.' : 'Sample trade: Followed plan cleanly.'
        }
      });
    });

    TP.safeSave(TP.KEYS.LEDGER, TP.state.ledger);
    TP.runAdvisorStudyCycle(true);
    TP.renderLedger();
    TP.toast('Loaded 9 sample closed trades & ran Study Cycle ✓');
  };
})();
