/* ============================================================
   TradePulse v5.0 — Market Technicals, Watchlist, Multi-API Fusion & News
   Wilder RSI(14), ATR%, custom tickers, true parallel voting & sequential audit
   ============================================================ */
(function () {
  'use strict';

  var TP = window.TP = window.TP || {};

  TP.TFS = [
    { id: 'Daily', h: '1–2 Days' },
    { id: 'Weekly', h: '1–2 Weeks' },
    { id: 'Monthly', h: '1 Month' },
    { id: 'Quarterly', h: '3 Months' },
    { id: 'Semi-Annual', h: '6 Months' },
    { id: 'Annual', h: '12 Months' }
  ];

  TP.defWatchlists = function () {
    return {
      EGX: [
        { sym: 'COMI.CA', disp: 'COMI', name: 'CIB Egypt', price: 84.50, chg: 1.85, vol: '2.4M', s20: 81.90, s50: 79.10, rsi: 62, atrPct: 2.1, src: 'Paper', hist: [79.5, 80.2, 81.4, 81.0, 82.8, 83.2, 84.5] },
        { sym: 'TMGH.CA', disp: 'TMGH', name: 'Talaat Moustafa', price: 59.80, chg: 2.60, vol: '4.1M', s20: 56.80, s50: 53.40, rsi: 66, atrPct: 2.8, src: 'Paper', hist: [54.2, 55.1, 56.0, 55.8, 57.5, 58.3, 59.8] },
        { sym: 'FWRY.CA', disp: 'FWRY', name: 'Fawry Fintech', price: 8.30, chg: 1.22, vol: '9.8M', s20: 8.05, s50: 7.70, rsi: 59, atrPct: 2.6, src: 'Paper', hist: [7.80, 7.92, 8.00, 7.95, 8.10, 8.20, 8.30] },
        { sym: 'ETEL.CA', disp: 'ETEL', name: 'Telecom Egypt', price: 36.20, chg: -0.95, vol: '1.5M', s20: 37.10, s50: 37.80, rsi: 42, atrPct: 1.9, src: 'Paper', hist: [38.0, 37.6, 37.4, 37.1, 36.9, 36.5, 36.2] },
        { sym: 'HRHO.CA', disp: 'HRHO', name: 'EFG Holding', price: 22.40, chg: 1.45, vol: '3.2M', s20: 21.60, s50: 20.40, rsi: 61, atrPct: 2.3, src: 'Paper', hist: [20.9, 21.2, 21.5, 21.4, 21.9, 22.1, 22.4] },
        { sym: 'SWDY.CA', disp: 'SWDY', name: 'Elsewedy Electric', price: 86.40, chg: 0.80, vol: '1.9M', s20: 83.20, s50: 78.50, rsi: 64, atrPct: 2.4, src: 'Paper', hist: [81.0, 82.4, 83.1, 84.0, 84.9, 85.7, 86.4] }
      ],
      US: [
        { sym: 'AAPL', disp: 'AAPL', name: 'Apple Inc.', price: 248.10, chg: 0.55, vol: '41.2M', s20: 241.50, s50: 234.80, rsi: 61, atrPct: 1.6, src: 'Paper', hist: [239, 241, 242, 244, 245, 246.7, 248.1] },
        { sym: 'NVDA', disp: 'NVDA', name: 'NVIDIA Corp.', price: 138.40, chg: 2.15, vol: '198.4M', s20: 132.10, s50: 126.40, rsi: 65, atrPct: 3.4, src: 'Paper', hist: [128, 130, 133, 131, 134, 135.5, 138.4] },
        { sym: 'MSFT', disp: 'MSFT', name: 'Microsoft Corp.', price: 432.50, chg: 0.72, vol: '19.3M', s20: 425.00, s50: 418.20, rsi: 57, atrPct: 1.5, src: 'Paper', hist: [420, 422, 424, 423, 427, 429.4, 432.5] },
        { sym: 'AMZN', disp: 'AMZN', name: 'Amazon.com', price: 223.80, chg: 1.18, vol: '33.6M', s20: 217.40, s50: 208.90, rsi: 63, atrPct: 2.0, src: 'Paper', hist: [214, 216, 218, 217, 220, 221.2, 223.8] },
        { sym: 'META', disp: 'META', name: 'Meta Platforms', price: 602.40, chg: 1.05, vol: '12.1M', s20: 589.20, s50: 571.60, rsi: 60, atrPct: 2.2, src: 'Paper', hist: [580, 585, 588, 591, 594, 596.1, 602.4] },
        { sym: 'TSLA', disp: 'TSLA', name: 'Tesla Inc.', price: 421.20, chg: -1.40, vol: '78.5M', s20: 409.00, s50: 368.50, rsi: 68, atrPct: 4.5, src: 'Paper', hist: [398, 412, 428, 435, 431, 427.2, 421.2] }
      ],
      Tadawul: [
        { sym: '2222.SR', disp: '2222.SR', name: 'Saudi Aramco', price: 28.40, chg: 0.35, vol: '14.5M', s20: 28.10, s50: 27.95, rsi: 52, atrPct: 0.9, src: 'Paper', hist: [28.0, 28.1, 28.05, 28.2, 28.25, 28.3, 28.4] },
        { sym: '1120.SR', disp: '1120.SR', name: 'Al Rajhi Bank', price: 94.20, chg: 1.50, vol: '4.8M', s20: 91.60, s50: 89.10, rsi: 63, atrPct: 1.5, src: 'Paper', hist: [90.2, 91.0, 91.8, 91.5, 92.4, 92.8, 94.2] },
        { sym: '2010.SR', disp: '2010.SR', name: 'SABIC', price: 71.80, chg: -0.60, vol: '1.7M', s20: 72.90, s50: 74.10, rsi: 44, atrPct: 1.6, src: 'Paper', hist: [74.0, 73.5, 73.2, 72.8, 72.5, 72.2, 71.8] },
        { sym: '7010.SR', disp: '7010.SR', name: 'stc Telecom', price: 40.60, chg: 0.50, vol: '3.1M', s20: 40.10, s50: 39.40, rsi: 56, atrPct: 1.1, src: 'Paper', hist: [39.6, 39.9, 40.0, 40.1, 40.3, 40.4, 40.6] },
        { sym: '1180.SR', disp: '1180.SR', name: 'SNB Bank', price: 34.50, chg: 0.90, vol: '6.2M', s20: 33.80, s50: 33.10, rsi: 58, atrPct: 1.4, src: 'Paper', hist: [33.3, 33.6, 33.8, 33.9, 34.0, 34.2, 34.5] },
        { sym: '2082.SR', disp: '2082.SR', name: 'ACWA Power', price: 398.00, chg: 1.30, vol: '0.5M', s20: 389.00, s50: 376.00, rsi: 61, atrPct: 2.3, src: 'Paper', hist: [380, 384, 387, 390, 392, 393, 398] }
      ]
    };
  };

  function mk(t, n, c, en, tg, st, r) {
    return { t: t, n: n, c: c, en: en, tg: tg, st: st, r: r, src: ['Paper Snapshot'], votes: [{ m: 'Baseline', v: '' }] };
  }

  TP.SIGNALS_DB = {
    EGX: {
      Daily: {
        buy: [
          mk('FWRY', 'Fawry Fintech', 79, '8.15–8.35', '8.85', '7.90', 'High-liquidity intraday breakout above VWAP with steady turnover.'),
          mk('HRHO', 'EFG Holding', 77, '22.10–22.60', '24.10', '21.30', 'NBFI & brokerage momentum leading daily EGX30 inflows.'),
          mk('COMI', 'CIB Egypt', 81, '83.80–84.80', '87.50', '82.00', 'Institutional bid defending rising SMA20 support band.')
        ],
        sell: [
          mk('ESRS', 'Ezz Steel', 72, '104.50', '98.00', '108.00', 'Intraday exhaustion candle rejecting overhead supply zone.'),
          mk('HELI', 'Heliopolis Housing', 70, '10.20', '9.55', '10.65', 'Lower intraday highs with fading bid depth.'),
          mk('PHDC', 'Palm Hills', 69, '6.40', '5.95', '6.70', 'Short-term rejection below falling intraday moving average.')
        ]
      },
      Weekly: {
        buy: [
          mk('SWDY', 'Elsewedy Electric', 80, '85.50–87.50', '94.00', '82.00', 'Weekly breakout supported by export cable backlog.'),
          mk('EFID', 'Edita Food', 76, '28.20–29.00', '31.50', '27.00', 'Clean weekly swing rebound off 20-day support.'),
          mk('ORAS', 'Orascom Constr.', 75, '285–295', '320', '272', 'USD-linked regional EPC backlog supporting weekly trend.')
        ],
        sell: [
          mk('ORWE', 'Oriental Weavers', 71, '23.40', '21.50', '24.50', 'Fading weekly bounce under SMA20 resistance.'),
          mk('AMOC', 'Alex Mineral Oils', 69, '8.90', '8.15', '9.35', 'Refining margin squeeze weighing on weekly trend.'),
          mk('SKPC', 'Sidi Kerir Petrochem', 68, '24.80', '22.60', '26.10', 'Soft petrochemical spreads capping weekly upside.')
        ]
      },
      Monthly: {
        buy: [
          mk('TMGH', 'Talaat Moustafa', 82, '58.50–60.20', '68.00', '55.00', 'Strong monthly earnings visibility & USD hospitality flows.'),
          mk('ETEL', 'Telecom Egypt', 77, '35.50–36.80', '41.50', '33.50', 'Subsea cable & data-center earnings catalyst.'),
          mk('ABUK', 'Abu Qir Fertilizers', 76, '57.00–59.00', '66.00', '53.50', 'Global urea price recovery supporting monthly rotation.')
        ],
        sell: [
          mk('JUFO', 'Juhayna Food', 70, '26.50', '23.50', '28.20', 'Input inflation pressuring monthly gross margins.'),
          mk('CLHO', 'Cleopatra Hosp.', 68, '7.40', '6.60', '7.85', 'Short-term valuation stretch after earnings run.'),
          mk('EAST', 'Eastern Company', 67, '28.50', '25.50', '30.20', 'Volume normalization following excise adjustments.')
        ]
      },
      Quarterly: {
        buy: [
          mk('MFPC', 'MOPCO Fertilizers', 80, '42.00–44.50', '52.00', '38.50', 'USD export revenue & strong quarterly cash flow.'),
          mk('SWDY', 'Elsewedy Electric', 81, '84.00–88.00', '104.00', '78.50', 'Multi-billion regional turnkey backlog visibility.'),
          mk('ORAS', 'Orascom Constr.', 77, '280–295', '345', '260', 'Quarterly dividend yield & USD infrastructure pipeline.')
        ],
        sell: [
          mk('AMOC', 'Alex Mineral Oils', 69, '8.90', '7.80', '9.60', 'Refining crack-spread compression risk.'),
          mk('PHDC', 'Palm Hills', 67, '6.40', '5.50', '6.95', 'Higher financing costs over 3-month window.'),
          mk('ESRS', 'Ezz Steel', 66, '104.50', '92.00', '112.00', 'Steel margin normalization risk.')
        ]
      },
      'Semi-Annual': {
        buy: [
          mk('MFPC', 'MOPCO Fertilizers', 80, '42.00–44.50', '54.00', '38.50', '6M USD export revenue & strong free cash flow.'),
          mk('ABUK', 'Abu Qir Fertilizers', 78, '56.50–59.00', '71.00', '51.50', 'High cash dividend yield over 6M horizon.'),
          mk('CLHO', 'Cleopatra Hosp.', 76, '7.10–7.45', '9.00', '6.50', 'Defensive healthcare bed-expansion growth.')
        ],
        sell: [
          mk('HRHO', 'EFG Holding', 67, '22.80', '19.00', '24.80', 'Cyclicality risk if regional IPO pipeline slows.'),
          mk('HELI', 'Heliopolis Housing', 66, '10.30', '8.80', '11.20', 'Slow land monetization vs private developers.'),
          mk('SKPC', 'Sidi Kerir Petrochem', 65, '25.00', '21.00', '27.20', 'Global ethylene oversupply over 6M window.')
        ]
      },
      Annual: {
        buy: [
          mk('COMI', 'CIB Egypt', 86, '80.00–86.00', '115.00', '72.00', 'Core EGX30 blue-chip compounder across macro cycles.'),
          mk('ETEL', 'Telecom Egypt', 81, '34.50–37.00', '50.00', '30.50', 'National fiber + subsea cables & Vodafone Egypt stake.'),
          mk('JUFO', 'Juhayna Food', 78, '25.00–27.00', '36.00', '22.00', 'Defensive consumer staple & market-share leader.')
        ],
        sell: [
          mk('PHDC', 'Palm Hills', 68, '6.40', '5.10', '7.20', 'Higher leverage sensitivity over 12M rate cycle.'),
          mk('ESRS', 'Ezz Steel', 66, '105.00', '86.00', '116.00', 'Peak-cycle steel margins vulnerable over 12M.'),
          mk('AMOC', 'Alex Mineral Oils', 65, '8.90', '7.40', '9.80', 'Long-term refining margin headwinds.')
        ]
      }
    },
    US: {
      Daily: {
        buy: [
          mk('NVDA', 'NVIDIA Corp', 84, '136–139', '146', '133', 'High-volume AI semiconductor momentum above VWAP.'),
          mk('AMD', 'AMD Inc', 78, '124–127', '134', '121', 'Oversold intraday bounce off key support.'),
          mk('PLTR', 'Palantir', 76, '76–79', '85', '73', 'Strong institutional & retail breakout flow.')
        ],
        sell: [
          mk('INTC', 'Intel Corp', 74, '20.40', '18.80', '21.30', 'Persistent downtrend under SMA20.'),
          mk('BA', 'Boeing Co', 71, '172.00', '162.00', '178.00', 'Delivery headline risk capping rallies.'),
          mk('NKE', 'Nike Inc', 69, '75.50', '71.00', '78.20', 'Weak consumer discretionary relative strength.')
        ]
      },
      Weekly: {
        buy: [
          mk('META', 'Meta Platforms', 82, '595–608', '645', '575', 'AI ad efficiency driving weekly breakout.'),
          mk('AVGO', 'Broadcom', 80, '232–238', '258', '222', 'Custom AI ASIC demand fueling uptrend.'),
          mk('NFLX', 'Netflix', 76, '895–912', '965', '865', 'Ad-tier & live sports subscriber momentum.')
        ],
        sell: [
          mk('TSLA', 'Tesla Inc', 70, '425', '385', '448', 'Overbought weekly RSI(14) > 72.'),
          mk('PFE', 'Pfizer Inc', 69, '26.20', '24.20', '27.40', 'Capped below weekly resistance.'),
          mk('WBA', 'Walgreens', 73, '9.40', '8.10', '10.15', 'Pharmacy reimbursement pressure.')
        ]
      },
      Monthly: {
        buy: [
          mk('MSFT', 'Microsoft', 83, '428–436', '468', '412', 'Azure AI cloud acceleration into earnings.'),
          mk('AMZN', 'Amazon', 81, '220–226', '246', '210', 'AWS + retail operating margin expansion.'),
          mk('GOOGL', 'Alphabet', 78, '190–196', '214', '181', 'Attractive valuation vs Mega-Cap peers.')
        ],
        sell: [
          mk('DIS', 'Walt Disney', 68, '112', '102', '118', 'Linear TV decline offsetting streaming.'),
          mk('PYPL', 'PayPal', 67, '86', '78', '91', 'Branded checkout competition.'),
          mk('F', 'Ford Motor', 70, '10.10', '9.00', '10.80', 'EV losses & warranty costs.')
        ]
      },
      Quarterly: {
        buy: [
          mk('AAPL', 'Apple Inc', 81, '244–250', '275', '232', 'Services margin & AI upgrade cycle.'),
          mk('LLY', 'Eli Lilly', 80, '780–805', '910', '735', 'GLP-1 supply expansion driving revenue.'),
          mk('JPM', 'JPMorgan', 78, '236–242', '268', '222', 'Fortress balance sheet & IB rebound.')
        ],
        sell: [
          mk('MRNA', 'Moderna', 73, '41', '33', '46', 'Post-COVID revenue cliff.'),
          mk('SBUX', 'Starbucks', 68, '92', '82', '98', 'Traffic turnaround still early.'),
          mk('CVS', 'CVS Health', 71, '46', '39', '50', 'Medicare Advantage cost pressure.')
        ]
      },
      'Semi-Annual': {
        buy: [
          mk('BRK.B', 'Berkshire B', 84, '452–462', '515', '428', 'Record T-bill cash & defensive insurance.'),
          mk('UNH', 'UnitedHealth', 78, '505–520', '590', '475', 'Optum compounding & 6M mean reversion.'),
          mk('V', 'Visa Inc', 81, '310–318', '355', '292', 'Cross-border volume & 65%+ operating margins.')
        ],
        sell: [
          mk('AAL', 'American Air', 70, '17.20', '14.00', '19.00', 'High debt & fuel/labor sensitivity.'),
          mk('PARA', 'Paramount', 69, '10.60', '8.80', '11.80', 'Cable cord-cutting headwinds.'),
          mk('WBD', 'Warner Bros', 68, '10.50', '8.50', '11.60', 'Heavy balance-sheet leverage.')
        ]
      },
      Annual: {
        buy: [
          mk('MSFT', 'Microsoft', 86, '420–440', '520', '385', 'Premier 12M enterprise AI compounder.'),
          mk('V', 'Visa Inc', 84, '305–320', '380', '280', 'Secular global digital-payments tollbooth.'),
          mk('COST', 'Costco', 80, '920–950', '1090', '850', '93% membership renewal & pricing power.')
        ],
        sell: [
          mk('INTC', 'Intel Corp', 74, '20.50', '15.50', '24.00', 'Multi-year foundry execution risk.'),
          mk('WBA', 'Walgreens', 75, '9.40', '6.80', '11.20', 'Store closures & margin erosion.'),
          mk('F', 'Ford Motor', 69, '10.10', '8.00', '11.50', 'Capital-intensive auto cycle.')
        ]
      }
    },
    Tadawul: {
      Daily: {
        buy: [
          mk('1120.SR', 'Al Rajhi Bank', 81, '93.5–94.8', '97.5', '92.0', 'Strong daily institutional inflow.'),
          mk('2010.SR', 'SABIC', 75, '71.0–72.2', '75.0', '69.8', 'Short-term bounce off oversold RSI.'),
          mk('7010.SR', 'stc Telecom', 74, '40.2–40.9', '42.4', '39.5', 'Steady intraday bid & defensive yield.')
        ],
        sell: [
          mk('2350.SR', 'Saudi Kayan', 72, '7.40', '6.90', '7.75', 'Weak daily trend below SMA20.'),
          mk('4030.SR', 'Bahri', 68, '29.50', '27.80', '30.60', 'Freight rate softness.'),
          mk('2050.SR', 'Savola', 67, '36.20', '34.20', '37.40', 'Post-restructuring consolidation.')
        ]
      },
      Weekly: {
        buy: [
          mk('2222.SR', 'Saudi Aramco', 79, '28.1–28.6', '30.2', '27.4', 'Dividend floor & stable Brent.'),
          mk('1180.SR', 'SNB', 77, '34.0–34.8', '37.2', '32.9', 'Weekly breakout in corporate lending.'),
          mk('7203.SR', 'Elm Co', 76, '1080–1105', '1180', '1040', 'Vision 2030 digital gov growth.')
        ],
        sell: [
          mk('2310.SR', 'Sipchem', 70, '25.80', '23.60', '27.00', 'Methanol margin headwinds.'),
          mk('4200.SR', 'Aldrees', 67, '124.0', '114.0', '130.0', 'Overextended weekly RSI.'),
          mk('1010.SR', 'Riyad Bank', 66, '27.80', '25.80', '29.00', 'Lagging tier-1 Saudi peers.')
        ]
      },
      Monthly: {
        buy: [
          mk('2082.SR', 'ACWA Power', 81, '390–405', '450', '370', 'Renewable & desalination pipeline.'),
          mk('1120.SR', 'Al Rajhi Bank', 82, '93.0–95.0', '103.0', '89.5', 'Strong mortgage & SME loan growth.'),
          mk('4001.SR', 'Al Othaim', 74, '11.2–11.6', '12.9', '10.6', 'Defensive grocery expansion.')
        ],
        sell: [
          mk('2020.SR', 'SABIC Agri', 69, '114.0', '104.0', '120.0', 'Seasonal urea softness.'),
          mk('2380.SR', 'Petro Rabigh', 73, '8.20', '7.20', '8.80', 'Accumulated losses & refining drag.'),
          mk('4030.SR', 'Bahri', 66, '29.50', '26.80', '31.20', 'Monthly resistance cap.')
        ]
      },
      Quarterly: {
        buy: [
          mk('7010.SR', 'stc Telecom', 80, '40.0–41.2', '46.0', '38.0', 'Steady dividend & digital infra.'),
          mk('1180.SR', 'SNB', 79, '33.8–35.0', '40.0', '31.8', 'Attractive P/B vs Saudi banks.'),
          mk('1211.SR', 'Maaden', 77, '49.0–51.5', '59.0', '45.5', 'Gold & phosphate mining growth.')
        ],
        sell: [
          mk('2350.SR', 'Saudi Kayan', 72, '7.40', '6.30', '8.10', 'Negative quarterly earnings.'),
          mk('2050.SR', 'Savola', 67, '36.20', '32.50', '38.50', 'Regional FX headwinds.'),
          mk('4200.SR', 'Aldrees', 66, '124.0', '110.0', '133.0', 'Valuation stretch.')
        ]
      },
      'Semi-Annual': {
        buy: [
          mk('2222.SR', 'Saudi Aramco', 82, '27.8–28.6', '32.0', '26.2', 'Reliable semi-annual income anchor.'),
          mk('1120.SR', 'Al Rajhi Bank', 83, '92.0–95.0', '110.0', '86.0', 'Leading retail franchise in rate cuts.'),
          mk('2082.SR', 'ACWA Power', 78, '385–405', '475', '355', '6M project financial closes.')
        ],
        sell: [
          mk('2310.SR', 'Sipchem', 70, '25.80', '22.00', '28.00', 'Slow petrochemical recovery.'),
          mk('2380.SR', 'Petro Rabigh', 74, '8.20', '6.60', '9.10', 'High debt & weak refining.'),
          mk('1010.SR', 'Riyad Bank', 66, '27.80', '24.50', '29.80', 'Lower ROE vs Al Rajhi.')
        ]
      },
      Annual: {
        buy: [
          mk('2222.SR', 'Saudi Aramco', 84, '27.5–28.8', '34.0', '25.0', 'Core annual dividend compounder.'),
          mk('7010.SR', 'stc Telecom', 81, '39.5–41.5', '49.0', '36.0', 'Blue-chip telecom + fintech & cloud.'),
          mk('1180.SR', 'SNB', 80, '33.5–35.5', '44.0', '30.0', 'Largest bank financing Vision 2030.')
        ],
        sell: [
          mk('2350.SR', 'Saudi Kayan', 73, '7.40', '5.80', '8.40', 'Structural margin challenges.'),
          mk('4030.SR', 'Bahri', 68, '29.50', '25.00', '32.50', 'Cyclical shipping normalization.'),
          mk('2310.SR', 'Sipchem', 69, '25.80', '21.00', '28.50', 'Global chemical overcapacity.')
        ]
      }
    }
  };

  /* ---- Technical Math (Proper Wilder RSI-14, SMA, ATR%) ---- */
  TP.normalizeYahooSymbol = function (symbol, market) {
    var s = String(symbol || '').trim().toUpperCase();
    if (!s) return '';
    if (market === 'EGX') return s.endsWith('.CA') ? s : (s + '.CA');
    if (market === 'Tadawul') return s.endsWith('.SR') ? s : (s + '.SR');
    return s.replace(/\.(CA|SR)$/i, '');
  };

  function calcSma(arr, n) {
    if (!arr || !arr.length) return 0;
    var sl = arr.slice(-Math.min(n, arr.length));
    return +(sl.reduce(function (s, v) { return s + v; }, 0) / sl.length).toFixed(2);
  }

  function calcWilderRsi14(closes) {
    if (!closes || closes.length < 15) return 50;
    var gains = 0, losses = 0;
    for (var i = 1; i <= 14; i++) {
      var diff = closes[i] - closes[i - 1];
      if (diff >= 0) gains += diff;
      else losses -= diff;
    }
    var avgGain = gains / 14;
    var avgLoss = losses / 14;
    for (var j = 15; j < closes.length; j++) {
      var d = closes[j] - closes[j - 1];
      var g = d > 0 ? d : 0;
      var l = d < 0 ? -d : 0;
      avgGain = ((avgGain * 13) + g) / 14;
      avgLoss = ((avgLoss * 13) + l) / 14;
    }
    if (avgLoss === 0) return 100;
    var rs = avgGain / avgLoss;
    return Math.round(100 - (100 / (1 + rs)));
  }

  function calcAtrPct(highs, lows, closes) {
    if (!closes || closes.length < 15) return 2.0;
    var n = Math.min(highs.length, lows.length, closes.length);
    var sumTr = 0, cnt = 0;
    for (var i = Math.max(1, n - 14); i < n; i++) {
      if (typeof highs[i] === 'number' && typeof lows[i] === 'number' && typeof closes[i - 1] === 'number') {
        var tr = Math.max(
          highs[i] - lows[i],
          Math.abs(highs[i] - closes[i - 1]),
          Math.abs(lows[i] - closes[i - 1])
        );
        sumTr += tr;
        cnt++;
      }
    }
    var last = closes[n - 1] || 1;
    return cnt > 0 ? +(((sumTr / cnt) / last) * 100).toFixed(1) : 2.0;
  }

  function fmtVol(v) {
    if (!v || isNaN(v)) return '--';
    if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(0) + 'K';
    return String(v);
  }

  function sparkSvg(hist, bullish) {
    var arr = Array.isArray(hist) && hist.length >= 2 ? hist : (bullish ? [10, 11, 10.8, 12, 13] : [13, 12, 12.2, 11, 10]);
    var w = 68, h = 24, p = 2;
    var mn = Math.min.apply(null, arr);
    var mx = Math.max.apply(null, arr);
    var sp = Math.max(0.0001, mx - mn);
    var pts = arr.map(function (v, i) {
      var x = p + (i / (arr.length - 1)) * (w - p * 2);
      var y = h - p - ((v - mn) / sp) * (h - p * 2);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    var col = bullish ? '#0F5132' : '#B42318';
    return '<svg width="68" height="24" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' +
      '<polyline points="' + pts + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  TP.fetchYahooChart = async function (symbol, market) {
    var norm = TP.normalizeYahooSymbol(symbol, market);
    var enc = encodeURIComponent(norm);
    var hosts = ['https://query1.finance.yahoo.com', 'https://query2.finance.yahoo.com'];
    for (var hi = 0; hi < hosts.length; hi++) {
      try {
        var r = await TP.smartFetch(hosts[hi] + '/v8/finance/chart/' + enc + '?range=3mo&interval=1d', { timeoutMs: 10000 });
        if (!r.ok || !r.data || !r.data.chart || !r.data.chart.result || !r.data.chart.result[0]) continue;
        var res = r.data.chart.result[0];
        var q = (res.indicators && res.indicators.quote && res.indicators.quote[0]) || {};
        var closes = (q.close || []).filter(function (v) { return typeof v === 'number' && !isNaN(v); });
        var highs = (q.high || []).filter(function (v) { return typeof v === 'number' && !isNaN(v); });
        var lows = (q.low || []).filter(function (v) { return typeof v === 'number' && !isNaN(v); });
        var vols = (q.volume || []).filter(function (v) { return typeof v === 'number' && !isNaN(v); });
        var meta = res.meta || {};
        var price = typeof meta.regularMarketPrice === 'number' ? meta.regularMarketPrice : (closes.length ? closes[closes.length - 1] : 0);
        var prev = typeof meta.chartPreviousClose === 'number' ? meta.chartPreviousClose : (closes.length > 1 ? closes[closes.length - 2] : price);
        if (!price || price <= 0) continue;
        var chg = prev > 0 ? ((price - prev) / prev) * 100 : 0;
        var vol = typeof meta.regularMarketVolume === 'number' ? meta.regularMarketVolume : (vols.length ? vols[vols.length - 1] : 0);
        return {
          symbol: norm,
          name: meta.shortName || meta.longName || '',
          price: +price.toFixed(2),
          changePct: +chg.toFixed(2),
          volume: fmtVol(vol),
          sma20: calcSma(closes, 20),
          sma50: calcSma(closes, 50),
          rsi14: calcWilderRsi14(closes),
          atrPct: calcAtrPct(highs, lows, closes),
          hist: closes.slice(-10),
          native: r.native
        };
      } catch (e) {}
    }
    return null;
  };

  /* ---- Watchlist Render, Sync & Custom Tickers ---- */
  TP.renderWatchlist = function () {
    var el = TP.$('watchList');
    if (!el) return;
    var list = TP.state.watchlists[TP.state.activeMkt] || [];
    var cur = TP.currencyFor(TP.state.activeMkt);

    if (!list.length) {
      el.innerHTML = '<div class="card mut" style="text-align:center;">Watchlist empty. Add a symbol above.</div>';
      return;
    }

    el.innerHTML = list.map(function (s, idx) {
      var bull = s.s20 >= s.s50;
      var rl = s.rsi >= 70 ? 'Overbought' : s.rsi <= 30 ? 'Oversold' : 'Healthy';
      var atr = typeof s.atrPct === 'number' ? s.atrPct.toFixed(1) + '%' : '2.0%';
      return '<div class="card stk-s">' +
        '<div class="row-b">' +
          '<div style="min-width:0;">' +
            '<div class="row" style="gap:6px;">' +
              '<span class="xb tsm">' + TP.esc(s.disp) + '</span>' +
              '<span class="pill ' + (bull ? 'pg' : 'pr') + '">' + (bull ? 'Bull Trend' : 'Bear Trend') + '</span>' +
            '</div>' +
            '<div class="mut">' + TP.esc(s.name) + ' • Vol ' + TP.esc(s.vol) + ' • ' + TP.esc(s.src) + '</div>' +
          '</div>' +
          '<div class="row" style="gap:8px;flex-shrink:0;">' +
            sparkSvg(s.hist, s.chg >= 0) +
            '<div style="text-align:right;">' +
              '<div class="xb tsm num">' + Number(s.price).toFixed(2) + ' <span class="mut">' + cur + '</span></div>' +
              '<div class="txs xb num" style="color:' + (s.chg >= 0 ? 'var(--buy)' : 'var(--sell)') + ';">' + (s.chg >= 0 ? '+' : '') + Number(s.chg).toFixed(2) + '%</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="g4">' +
          '<div class="metric-box"><div class="kpi-lbl">SMA20</div><div class="txs xb num">' + Number(s.s20).toFixed(2) + '</div></div>' +
          '<div class="metric-box"><div class="kpi-lbl">SMA50</div><div class="txs xb num">' + Number(s.s50).toFixed(2) + '</div></div>' +
          '<div class="metric-box"><div class="kpi-lbl">RSI(14)</div><div class="txs xb num">' + s.rsi + '</div></div>' +
          '<div class="metric-box"><div class="kpi-lbl">ATR Vol</div><div class="txs xb num">' + atr + '</div></div>' +
        '</div>' +
        '<div class="row-b mut" style="font-size:10px;"><span>Momentum: <strong>' + rl + '</strong></span><span>SMA20 ' + (bull ? '>' : '<') + ' SMA50</span></div>' +
        '<div class="ptrack"><div class="pfill" style="width:' + Math.min(100, Math.max(5, s.rsi)) + '%;background:' + (s.rsi >= 70 ? 'var(--sell)' : s.rsi <= 30 ? 'var(--info)' : 'var(--green-800)') + ';"></div></div>' +
        '<div class="row" style="gap:6px;">' +
          '<button type="button" class="btn btn-p btn-sm" style="flex:1;" onclick="window.loadWatchToAdvisor(' + idx + ')">Grade in Advisor</button>' +
          '<button type="button" class="btn btn-s btn-sm" style="flex:1;" onclick="window.loadIntoSizer(' + idx + ')">Position Sizer</button>' +
          '<button type="button" class="btn btn-danger btn-xs" aria-label="Remove ' + TP.esc(s.disp) + '" onclick="window.removeWatchSymbol(' + idx + ')">✕</button>' +
        '</div>' +
      '</div>';
    }).join('');
  };

  window.addWatchSymbol = async function () {
    var inp = TP.$('addSymInp');
    if (!inp) return;
    var raw = inp.value.trim().toUpperCase();
    if (!raw || raw.length > 16) { TP.toast('Enter a valid ticker symbol'); return; }
    var mkt = TP.state.activeMkt;
    var norm = TP.normalizeYahooSymbol(raw, mkt);
    var disp = mkt === 'EGX' ? raw.replace(/\.CA$/i, '') : norm;
    var list = TP.state.watchlists[mkt] || [];
    if (list.some(function (x) { return x.sym === norm || x.disp === disp; })) {
      TP.toast(disp + ' is already in your ' + mkt + ' watchlist');
      return;
    }

    var entry = {
      sym: norm,
      disp: disp,
      name: disp + ' (' + mkt + ')',
      price: 100.0,
      chg: 0,
      vol: '--',
      s20: 100.0,
      s50: 100.0,
      rsi: 50,
      atrPct: 2.0,
      src: 'Custom',
      hist: [100, 100]
    };
    list.unshift(entry);
    TP.state.watchlists[mkt] = list;
    TP.safeSave(TP.KEYS.WL, TP.state.watchlists);
    inp.value = '';
    TP.renderWatchlist();
    TP.toast('Added ' + disp + ' — syncing quote...');

    if (navigator.onLine) {
      var y = await TP.fetchYahooChart(norm, mkt);
      if (y && y.price > 0) {
        entry.price = y.price; entry.chg = y.changePct; entry.vol = y.volume;
        entry.s20 = y.sma20; entry.s50 = y.sma50; entry.rsi = y.rsi14; entry.atrPct = y.atrPct;
        entry.hist = y.hist; entry.src = y.native ? 'Yahoo Native' : 'Yahoo Live';
        if (y.name) entry.name = y.name;
        TP.safeSave(TP.KEYS.WL, TP.state.watchlists);
        TP.renderWatchlist();
        TP.toast('Synced live ' + disp + ': ' + y.price.toFixed(2) + ' ✓');
      }
    }
  };

  window.removeWatchSymbol = function (idx) {
    var mkt = TP.state.activeMkt;
    var list = TP.state.watchlists[mkt] || [];
    if (!list[idx]) return;
    var rem = list.splice(idx, 1)[0];
    TP.safeSave(TP.KEYS.WL, TP.state.watchlists);
    TP.renderWatchlist();
    TP.toast('Removed ' + rem.disp);
  };

  TP.syncMarketWatchlist = async function (mkt) {
    var list = TP.state.watchlists[mkt] || [];
    var apis = TP.state.apiList;
    var yahooOn = apis.some(function (a) { return a.id === 'yahoo' && a.on; });
    var fh = apis.find(function (a) { return a.id === 'finnhub' && a.on && a.key; });
    var td = apis.find(function (a) { return a.id === 'twelvedata' && a.on && a.key; });
    var cur = TP.currencyFor(mkt);
    var liveQuotes = [];
    var t0 = performance.now();

    if (!navigator.onLine || !list.length) return { count: 0, quotes: [], yahooCount: 0 };

    var yahooCount = 0;
    await Promise.all(list.map(async function (item) {
      var got = false;
      if (yahooOn) {
        var y = await TP.fetchYahooChart(item.sym, mkt);
        if (y && y.price > 0) {
          item.price = y.price; item.chg = y.changePct; item.vol = y.volume;
          item.s20 = y.sma20; item.s50 = y.sma50; item.rsi = y.rsi14; item.atrPct = y.atrPct;
          item.hist = y.hist; item.src = y.native ? 'Yahoo Native' : 'Yahoo Live';
          yahooCount++; got = true;
          liveQuotes.push({ ticker: item.disp, price: y.price, chgPct: y.changePct, sma20: y.sma20, sma50: y.sma50, rsi14: y.rsi14, atrPct: y.atrPct, src: 'Yahoo' });
        }
      }
      if (!got && mkt === 'US' && fh) {
        try {
          var r = await TP.smartFetch('https://finnhub.io/api/v1/quote?symbol=' + encodeURIComponent(item.sym) + '&token=' + encodeURIComponent(fh.key));
          if (r.ok && r.data && r.data.c > 0) {
            item.price = +r.data.c.toFixed(2); item.chg = +(r.data.dp || 0).toFixed(2); item.src = 'Finnhub Live'; got = true;
            liveQuotes.push({ ticker: item.disp, price: item.price, chgPct: item.chg, src: 'Finnhub' });
          }
        } catch (e) {}
      }
      if (!got && td) {
        try {
          var u = mkt === 'EGX'
            ? 'https://api.twelvedata.com/price?symbol=' + encodeURIComponent(item.disp) + '&exchange=EGX&apikey=' + encodeURIComponent(td.key)
            : 'https://api.twelvedata.com/price?symbol=' + encodeURIComponent(item.sym) + '&apikey=' + encodeURIComponent(td.key);
          var r2 = await TP.smartFetch(u);
          if (r2.ok && r2.data && r2.data.price) {
            item.price = +parseFloat(r2.data.price).toFixed(2); item.src = 'TwelveData Live'; got = true;
            liveQuotes.push({ ticker: item.disp, price: item.price, src: 'TwelveData' });
          }
        } catch (e) {}
      }
    }));

    var ms = Math.round(performance.now() - t0);
    if (yahooCount > 0) {
      var first = list[0];
      TP.logDbg('Yahoo ' + (TP.isNativeCapHttp() ? 'Native' : 'Web') + ' (' + mkt + ')', 'Live ' + yahooCount + '/' + list.length + ' • ' + first.sym + ' ' + first.price.toFixed(2) + ' ' + cur, 'ok', ms);
    } else if (yahooOn) {
      TP.logDbg('Yahoo (' + mkt + ')', TP.isNativeCapHttp() ? 'No live response from Yahoo' : 'Browser CORS limited (APK uses CapacitorHttp)', 'warn', ms);
    }

    TP.safeSave(TP.KEYS.WL, TP.state.watchlists);
    TP.renderWatchlist();
    TP.updatePulse();
    return { count: liveQuotes.length, quotes: liveQuotes, yahooCount: yahooCount };
  };

  /* ---- AI Callers & JSON Extractor ---- */
  function chatUrl(a) {
    if (a.id === 'groq') return 'https://api.groq.com/openai/v1/chat/completions';
    if (a.id === 'openrouter') return 'https://openrouter.ai/api/v1/chat/completions';
    if (a.id === 'deepseek') return 'https://api.deepseek.com/chat/completions';
    if (a.id === 'openai') return 'https://api.openai.com/v1/chat/completions';
    return a.baseUrl || '';
  }

  function chatHeaders(a) {
    var h = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.key };
    if (a.id === 'openrouter') {
      h['HTTP-Referer'] = 'https://tradepulse.app';
      h['X-Title'] = 'TradePulse';
    }
    return h;
  }

  async function callGeminiOnce(key, model, promptTxt, maxTok) {
    var body = { contents: [{ parts: [{ text: promptTxt }] }] };
    if (maxTok) body.generationConfig = { maxOutputTokens: maxTok };
    var t0 = performance.now();
    var r = await TP.smartFetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body,
      timeoutMs: 22000
    });
    var ms = Math.round(performance.now() - t0);
    if (r.ok) {
      var j = r.data;
      var txt = (j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0] && j.candidates[0].content.parts[0].text) || '';
      return { ok: true, status: r.status, text: txt, ms: ms };
    }
    return { ok: false, status: r.status, err: r.err || ('HTTP ' + r.status), ms: ms };
  }

  TP.callAiProvider = async function (a, promptTxt, maxTok) {
    if (a.id === 'gemini') {
      var keys = a.key.split(',').map(function (k) { return k.trim(); }).filter(Boolean);
      var mods = [a.model || 'gemini-2.5-flash'].concat((a.models || []).filter(function (m) { return m !== a.model; })).slice(0, 4);
      for (var mi = 0; mi < mods.length; mi++) {
        for (var ki = 0; ki < keys.length; ki++) {
          try {
            var res = await callGeminiOnce(keys[ki], mods[mi], promptTxt, maxTok);
            if (res.ok) {
              if (mods[mi] !== a.model) { a.model = mods[mi]; TP.safeSave(TP.KEYS.APIS, TP.state.apiList); }
              TP.logDbg('Gemini', 'HTTP 200 (' + mods[mi] + ')', 'ok', res.ms);
              return { ok: true, text: res.text, prov: 'Gemini' };
            }
            TP.logDbg('Gemini', res.err + ' [' + mods[mi] + ']', 'err', res.ms);
            if (res.status !== 404 && res.status !== 429) break;
          } catch (e) { TP.logDbg('Gemini', 'Timeout / Network error', 'err'); }
        }
      }
      return { ok: false, text: '', prov: 'Gemini' };
    }

    var u = chatUrl(a);
    if (!u) return { ok: false, text: '', prov: a.name };
    var t0 = performance.now();
    try {
      var r = await TP.smartFetch(u, {
        method: 'POST',
        headers: chatHeaders(a),
        body: { model: a.model, messages: [{ role: 'user', content: promptTxt }], temperature: 0.3, max_tokens: maxTok || 1400 },
        timeoutMs: 22000
      });
      var ms = Math.round(performance.now() - t0);
      if (r.ok && r.data) {
        var txt = (r.data.choices && r.data.choices[0] && r.data.choices[0].message && r.data.choices[0].message.content) || '';
        TP.logDbg(a.name, 'HTTP 200 (' + a.model + ')', 'ok', ms);
        return { ok: true, text: txt, prov: a.name };
      }
      TP.logDbg(a.name, r.err || ('HTTP ' + r.status), 'err', ms);
    } catch (e) {
      TP.logDbg(a.name, 'Timeout / Network error', 'err', Math.round(performance.now() - t0));
    }
    return { ok: false, text: '', prov: a.name };
  };

  TP.callFirstAvailableAi = async function (promptTxt, maxTok) {
    var aiApis = TP.getActiveApis('ai');
    for (var i = 0; i < aiApis.length; i++) {
      var res = await TP.callAiProvider(aiApis[i], promptTxt, maxTok);
      if (res.ok && res.text) return res;
    }
    return { ok: false, text: '', prov: '' };
  };

  function extractJsonObject(rawText) {
    if (!rawText) return null;
    try {
      var clean = String(rawText)
        .replace(/<think>[\s\S]*?<\/think>/gi, '')
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/g, '')
        .trim();
      var start = clean.indexOf('{');
      if (start === -1) return null;
      var depth = 0, inStr = false, esc = false, end = -1;
      for (var i = start; i < clean.length; i++) {
        var ch = clean[i];
        if (esc) { esc = false; continue; }
        if (ch === '\\') { esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (!inStr) {
          if (ch === '{') depth++;
          else if (ch === '}') { depth--; if (depth === 0) { end = i; break; } }
        }
      }
      if (end === -1) return null;
      return JSON.parse(clean.slice(start, end + 1));
    } catch (e) { return null; }
  }

  function normalizePick(x) {
    return {
      t: String(x.ticker || x.symbol || x.t || 'N/A').toUpperCase().slice(0, 12),
      n: String(x.name || x.company || x.n || x.ticker || 'Stock').slice(0, 36),
      c: Math.min(95, Math.max(50, parseInt(x.conf || x.confidence || x.c || 75, 10) || 75)),
      en: String(x.entry || x.en || '--').slice(0, 18),
      tg: String(x.target || x.tg || '--').slice(0, 18),
      st: String(x.stop || x.st || '--').slice(0, 18),
      r: String(x.reason || x.rationale || x.r || 'Multi-API AI consensus setup.').slice(0, 220)
    };
  }

  /* ---- TRUE Multi-AI Parallel Voting Merger ---- */
  function mergeParallelConsensus(aiRes, sideKey, sideLabel, stags) {
    var map = {};
    aiRes.forEach(function (entry) {
      var list = (entry.data && Array.isArray(entry.data[sideKey])) ? entry.data[sideKey] : [];
      list.forEach(function (raw) {
        var p = normalizePick(raw);
        if (!map[p.t]) {
          map[p.t] = { pick: p, votes: [], confSum: 0, count: 0 };
        }
        map[p.t].votes.push({ m: entry.prov, v: sideLabel });
        map[p.t].confSum += p.c;
        map[p.t].count++;
      });
    });

    return Object.keys(map)
      .map(function (k) {
        var m = map[k];
        var avgConf = Math.min(96, Math.round(m.confSum / m.count) + (m.count > 1 ? 4 : 0));
        return Object.assign({}, m.pick, {
          c: avgConf,
          src: stags,
          votes: m.votes,
          _rank: (m.count * 100) + avgConf
        });
      })
      .sort(function (a, b) { return b._rank - a._rank; })
      .slice(0, 3);
  }

  /* ---- Multi-API Fusion Pipeline ---- */
  function setStage(id, txt, cls) {
    var el = TP.$(id);
    if (el) { el.textContent = txt; el.className = 'pill ' + cls; }
  }

  window.runFusion = async function () {
    var btn = TP.$('fusionBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Running 3-Stage Fusion...'; }
    var dataApis = TP.getActiveApis('data');
    var aiApis = TP.getActiveApis('ai');
    var heads = [], srcs = [];

    /* Stage 1: Market Data */
    setStage('st1', 'Syncing...', 'pw');
    var mktRes = await TP.syncMarketWatchlist(TP.state.activeMkt);
    if (mktRes.yahooCount > 0) srcs.push('Yahoo ' + TP.state.activeMkt);
    else if (mktRes.count > 0) srcs.push('Live Quotes');
    setStage('st1', mktRes.count ? ('Live (' + mktRes.count + ')') : 'Paper Snapshot', mktRes.count ? 'pg' : 'pw');

    /* Stage 2: News & Catalysts */
    setStage('st2', 'Fetching...', 'pw');
    if (navigator.onLine) {
      var nJobs = [];
      var gn = dataApis.find(function (a) { return a.id === 'gnews'; });
      var na = dataApis.find(function (a) { return a.id === 'newsapi'; });
      if (gn) {
        var gq = TP.state.activeMkt === 'EGX' ? 'Egypt stock market OR EGX' : TP.state.activeMkt === 'Tadawul' ? 'Saudi stock market OR Tadawul' : 'US stock market';
        nJobs.push(TP.smartFetch('https://gnews.io/api/v4/search?q=' + encodeURIComponent(gq) + '&lang=en&max=4&apikey=' + encodeURIComponent(gn.key))
          .then(function (r) {
            var arts = (r.ok && r.data && r.data.articles) || [];
            arts.forEach(function (a) { if (a.title && heads.indexOf(a.title) === -1) heads.push(a.title); });
            if (arts.length) { srcs.push('GNews'); TP.logDbg('GNews', 'Fetched ' + arts.length + ' headlines', 'ok'); }
          }).catch(function () {}));
      }
      if (na) {
        nJobs.push(TP.smartFetch('https://newsapi.org/v2/top-headlines?category=business&pageSize=3&apiKey=' + encodeURIComponent(na.key))
          .then(function (r) {
            var arts = (r.ok && r.data && r.data.articles) || [];
            arts.forEach(function (a) { if (a.title && heads.indexOf(a.title) === -1) heads.push(a.title); });
            if (arts.length) { srcs.push('NewsAPI'); TP.logDbg('NewsAPI', 'Fetched ' + arts.length + ' headlines', 'ok'); }
          }).catch(function () {}));
      }
      await Promise.all(nJobs);
    }
    setStage('st2', heads.length ? ('Live (' + heads.length + ')') : 'Paper Feed', heads.length ? 'pg' : 'pw');

    /* Stage 3: True Multi-AI Consensus or Sequential Risk Audit */
    setStage('st3', aiApis.length ? ('Running (' + aiApis.length + ')...') : 'Paper Fallback', 'pw');
    var basePrompt = 'You are a disciplined paper-trading educator. Market: ' + TP.state.activeMkt +
      ', Timeframe: ' + TP.state.activeTf + ', Risk Tolerance: ' + TP.state.profile.risk +
      ', Min Net R:R: 1:' + (TP.state.advisor.thresholds.minRR || 1.5) +
      '. Live Quotes & Technicals: ' + JSON.stringify(mktRes.quotes) +
      '. Latest Headlines: ' + JSON.stringify(heads.slice(0, 5)) +
      '. Anchor Entry, Target, and Stop-Loss realistically to live prices with >= 1:1.6 R:R. Return ONLY valid JSON (no markdown) with exact keys: {"buy":[{"ticker":"","name":"","conf":78,"entry":"","target":"","stop":"","reason":""}],"sell":[{"ticker":"","name":"","conf":70,"entry":"","target":"","stop":"","reason":""}]} with 3 BUY and 3 SELL setups.';

    var aiRes = [];
    if (navigator.onLine && aiApis.length) {
      if (TP.state.orchMode === 'sequential' && aiApis.length >= 2) {
        var step1 = await TP.callAiProvider(aiApis[0], basePrompt, 1500);
        var p1 = extractJsonObject(step1.text);
        if (p1 && Array.isArray(p1.buy) && Array.isArray(p1.sell)) {
          var auditPrompt = 'You are an institutional Risk Auditor reviewing proposed ' + TP.state.activeMkt + ' setups from ' + aiApis[0].name + ': ' +
            JSON.stringify(p1) + '. Enforce min Net R:R 1:' + (TP.state.advisor.thresholds.minRR || 1.5) + ', avoid chasing RSI > ' + (TP.state.advisor.thresholds.rsiOverbought || 70) +
            ', and tighten unrealistic stops/targets. Return ONLY the refined JSON with exact keys {"buy":[...],"sell":[...]}.';
          var step2 = await TP.callAiProvider(aiApis[1], auditPrompt, 1500);
          var p2 = extractJsonObject(step2.text);
          if (p2 && Array.isArray(p2.buy) && Array.isArray(p2.sell)) {
            aiRes.push({ prov: aiApis[0].name + ' → ' + aiApis[1].name + ' Audit', data: p2 });
          } else {
            aiRes.push({ prov: aiApis[0].name, data: p1 });
          }
        }
      } else {
        await Promise.all(aiApis.map(async function (a) {
          var res = await TP.callAiProvider(a, basePrompt, 1500);
          var parsed = extractJsonObject(res.text);
          if (parsed && Array.isArray(parsed.buy) && parsed.buy.length && Array.isArray(parsed.sell) && parsed.sell.length) {
            aiRes.push({ prov: a.name, data: parsed });
          } else if (res.text) {
            TP.logDbg(a.name, 'Could not parse JSON from AI output', 'warn');
          }
        }));
      }
    }

    if (aiRes.length > 0) {
      var provs = aiRes.map(function (x) { return x.prov; });
      var stags = srcs.length ? srcs : ['Paper Snapshot'];
      TP.state.liveFusion = {
        provs: provs,
        buy: mergeParallelConsensus(aiRes, 'buy', 'Buy', stags),
        sell: mergeParallelConsensus(aiRes, 'sell', 'Sell', stags)
      };
      setStage('st3', 'Live (' + provs.join(', ') + ')', 'pg');
      if (TP.$('pipeLog')) TP.$('pipeLog').textContent = 'Consensus built at ' + TP.nowTime() + ' via ' + provs.join(' + ');
      TP.toast('Multi-API Consensus ready ✓');
    } else {
      TP.state.liveFusion = null;
      setStage('st3', 'Paper Fallback', 'pw');
      if (TP.$('pipeLog')) TP.$('pipeLog').textContent = 'Using Paper Baseline at ' + TP.nowTime() + ' (add free AI key in Settings for live synthesis).';
      TP.toast('Fusion finished (Paper Snapshot)');
    }

    TP.renderSignals();
    TP.updatePulse();
    if (btn) { btn.disabled = false; btn.textContent = 'Run Multi-API Fusion'; }
  };

  /* ---- Render Signals ---- */
  TP.renderSignals = function () {
    var rail = TP.$('tfRail');
    if (rail) {
      rail.innerHTML = TP.TFS.map(function (tf) {
        return '<button type="button" class="chip' + (tf.id === TP.state.activeTf ? ' active' : '') + '" onclick="window.setTimeframe(\'' + TP.esc(tf.id) + '\')">' + TP.esc(tf.id) + '</button>';
      }).join('');
    }
    var tfObj = TP.TFS.find(function (x) { return x.id === TP.state.activeTf; }) || TP.TFS[0];
    if (TP.$('tfHorLbl')) TP.$('tfHorLbl').textContent = 'Horizon: ' + tfObj.h;
    if (TP.$('srcBadge')) {
      TP.$('srcBadge').textContent = TP.state.liveFusion ? ('Live AI (' + TP.state.liveFusion.provs.join(' + ') + ')') : 'Paper Consensus';
      TP.$('srcBadge').className = 'pill ' + (TP.state.liveFusion ? 'pg' : 'pi');
    }

    var pool = (TP.SIGNALS_DB[TP.state.activeMkt] && TP.SIGNALS_DB[TP.state.activeMkt][TP.state.activeTf]) || TP.SIGNALS_DB.EGX.Daily;
    var buys = TP.state.liveFusion ? TP.state.liveFusion.buy : pool.buy;
    var sells = TP.state.liveFusion ? TP.state.liveFusion.sell : pool.sell;

    function card(it, side, idx) {
      var isB = side === 'BUY';
      var enN = TP.parseFirstNumber(it.en);
      var tgN = TP.parseFirstNumber(it.tg);
      var stN = TP.parseFirstNumber(it.st);
      var rrTxt = '';
      if (enN > 0 && tgN > 0 && stN > 0 && Math.abs(enN - stN) > 0) {
        var rrVal = Math.abs(tgN - enN) / Math.abs(enN - stN);
        rrTxt = '<span class="pill pn num">R:R 1:' + rrVal.toFixed(1) + '</span>';
      }
      var sHtml = (it.src || []).map(function (s) { return '<span class="pill pn" style="font-size:9px;padding:2px 6px;">' + TP.esc(s) + '</span>'; }).join('');
      var vHtml = (it.votes || []).map(function (v) {
        var vv = v.v || (isB ? 'Buy' : 'Sell');
        return '<span class="vchip ' + (vv.toLowerCase() === 'buy' ? 'buy' : 'sell') + '">' + TP.esc(v.m) + ': ' + TP.esc(vv) + '</span>';
      }).join('');

      return '<div class="card stk-s">' +
        '<div class="row-b">' +
          '<div style="min-width:0;">' +
            '<div class="row wrap" style="gap:5px;"><span class="xb tsm">' + TP.esc(it.t) + '</span><span class="pill ' + (isB ? 'pg' : 'pr') + '">' + side + ' • ' + it.c + '%</span>' + rrTxt + '</div>' +
            '<div class="mut">' + TP.esc(it.n) + ' • ' + TP.esc(TP.state.activeTf) + ' (' + TP.esc(tfObj.h) + ')</div>' +
          '</div>' +
          sparkSvg(null, isB) +
        '</div>' +
        '<div class="g3">' +
          '<div class="metric-box"><div class="kpi-lbl">Entry</div><div class="txs xb num">' + TP.esc(it.en) + '</div></div>' +
          '<div class="metric-box"><div class="kpi-lbl">Target</div><div class="txs xb num" style="color:' + (isB ? 'var(--buy)' : 'var(--sell)') + ';">' + TP.esc(it.tg) + '</div></div>' +
          '<div class="metric-box"><div class="kpi-lbl">Stop</div><div class="txs xb num" style="color:var(--sell);">' + TP.esc(it.st) + '</div></div>' +
        '</div>' +
        '<div class="row wrap" style="gap:4px;">' + sHtml + '</div>' +
        '<div class="vbar">' + vHtml + '</div>' +
        '<div class="txs"><strong>Thesis:</strong> ' + TP.esc(it.r) + '</div>' +
        '<div class="g2">' +
          '<button type="button" class="btn btn-p btn-sm btn-f" onclick="window.loadSignalToAdvisor(\'' + side + '\',' + idx + ')">Grade in Advisor</button>' +
          '<button type="button" class="btn btn-s btn-sm btn-f" onclick="window.logPaperTrade(\'' + side + '\',' + idx + ')">Log Paper Trade</button>' +
        '</div>' +
      '</div>';
    }
    if (TP.$('buyCards')) TP.$('buyCards').innerHTML = buys.map(function (x, i) { return card(x, 'BUY', i); }).join('');
    if (TP.$('sellCards')) TP.$('sellCards').innerHTML = sells.map(function (x, i) { return card(x, 'SELL', i); }).join('');
  };

  /* ---- News & Auto Sentiment Scoring ---- */
  function scoreHeadlineSentiment(title) {
    var t = String(title || '').toLowerCase();
    var bullWords = ['surge', 'rally', 'gain', 'growth', 'record', 'beat', 'upgrade', 'dividend', 'expansion', 'inflow', 'rebound', 'profit', 'bullish', 'strong', 'rise', 'higher'];
    var bearWords = ['drop', 'fall', 'slump', 'loss', 'cut', 'downgrade', 'warning', 'inflation', 'squeeze', 'decline', 'weak', 'risk', 'debt', 'bearish', 'selloff', 'plunge'];
    var sc = 0;
    bullWords.forEach(function (w) { if (t.indexOf(w) !== -1) sc++; });
    bearWords.forEach(function (w) { if (t.indexOf(w) !== -1) sc--; });
    return sc > 0 ? 'Bullish' : sc < 0 ? 'Bearish' : 'Neutral';
  }

  function fallbackNews(mkt) {
    var dt = TP.isoDate();
    if (mkt === 'EGX') return [
      { title: 'EGX30 banking & real estate leaders attract institutional turnover', src: 'Paper Feed', dt: dt, s: 'Bullish', url: '' },
      { title: 'Central Bank of Egypt liquidity outlook keeps focus on dividend yields', src: 'Paper Feed', dt: dt, s: 'Neutral', url: '' },
      { title: 'Petrochemical exporters monitor global feedstock spread compression', src: 'Paper Feed', dt: dt, s: 'Bearish', url: '' }
    ];
    if (mkt === 'Tadawul') return [
      { title: 'TASI banking & energy blue chips steady amid Vision 2030 capex growth', src: 'Paper Feed', dt: dt, s: 'Bullish', url: '' },
      { title: 'Saudi Aramco dividend framework anchors regional institutional flows', src: 'Paper Feed', dt: dt, s: 'Neutral', url: '' }
    ];
    return [
      { title: 'US semiconductor & cloud AI leaders drive Nasdaq session volume', src: 'Paper Feed', dt: dt, s: 'Bullish', url: '' },
      { title: 'Treasury yields steady as markets weigh upcoming inflation prints', src: 'Paper Feed', dt: dt, s: 'Neutral', url: '' }
    ];
  }

  window.fetchLiveNews = async function () {
    var btn = TP.$('liveNewsBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Syncing...'; }
    var apis = TP.state.apiList;
    var gn = apis.find(function (a) { return a.id === 'gnews' && a.on && a.key; });
    var na = apis.find(function (a) { return a.id === 'newsapi' && a.on && a.key; });
    var items = [], seen = {};

    if (navigator.onLine && gn) {
      try {
        var q = TP.state.activeMkt === 'EGX' ? 'Egypt stock market OR EGX' : TP.state.activeMkt === 'Tadawul' ? 'Saudi stock market OR Tadawul' : 'US stock market';
        var r = await TP.smartFetch('https://gnews.io/api/v4/search?q=' + encodeURIComponent(q) + '&lang=en&max=6&apikey=' + encodeURIComponent(gn.key));
        if (r.ok && r.data) {
          ((r.data.articles) || []).forEach(function (a) {
            if (a.title && !seen[a.title]) {
              seen[a.title] = true;
              items.push({ title: a.title, src: 'GNews • ' + ((a.source && a.source.name) || 'Web'), dt: (a.publishedAt || TP.isoDate()).slice(0, 10), s: scoreHeadlineSentiment(a.title), url: TP.safeUrl(a.url) });
            }
          });
          TP.logDbg('GNews', 'Loaded ' + items.length + ' articles', 'ok');
        }
      } catch (e) { TP.logDbg('GNews', 'News fetch error', 'err'); }
    }

    if (navigator.onLine && na) {
      try {
        var nr = await TP.smartFetch('https://newsapi.org/v2/top-headlines?category=business&pageSize=6&apiKey=' + encodeURIComponent(na.key));
        if (nr.ok && nr.data) {
          ((nr.data.articles) || []).forEach(function (a) {
            if (a.title && !seen[a.title]) {
              seen[a.title] = true;
              items.push({ title: a.title, src: 'NewsAPI • ' + ((a.source && a.source.name) || 'Web'), dt: (a.publishedAt || TP.isoDate()).slice(0, 10), s: scoreHeadlineSentiment(a.title), url: TP.safeUrl(a.url) });
            }
          });
          TP.logDbg('NewsAPI', 'Merged live articles', 'ok');
        }
      } catch (e) { TP.logDbg('NewsAPI', 'News fetch error', 'err'); }
    }

    if (items.length) {
      TP.state.liveNewsCache = { mkt: TP.state.activeMkt, items: items };
      if (TP.$('newsStatusLbl')) TP.$('newsStatusLbl').textContent = 'Live (' + items.length + ' headlines at ' + TP.nowTime() + ')';
      TP.toast('Loaded ' + items.length + ' live headlines ✓');
    } else {
      TP.state.liveNewsCache = null;
      TP.toast('Using Paper Feed (add GNews or NewsAPI key for live news)');
    }
    TP.renderNews();
    if (btn) { btn.disabled = false; btn.textContent = 'Sync News'; }
  };

  TP.renderNews = function () {
    var el = TP.$('newsList');
    if (!el) return;
    var cache = TP.state.liveNewsCache;
    var list = (cache && cache.mkt === TP.state.activeMkt) ? cache.items : fallbackNews(TP.state.activeMkt);
    el.innerHTML = list.map(function (n) {
      var pc = n.s === 'Bullish' ? 'pg' : n.s === 'Bearish' ? 'pr' : 'pn';
      var safeLink = TP.safeUrl(n.url);
      var titleHtml = safeLink
        ? '<a class="news-link tsm xb" href="' + TP.esc(safeLink) + '" target="_blank" rel="noopener noreferrer">' + TP.esc(n.title) + ' ↗</a>'
        : '<div class="tsm xb">' + TP.esc(n.title) + '</div>';
      return '<article class="card stk-xs" style="padding:12px 13px;">' +
        '<div class="row-b"><span class="pill ' + pc + '">' + TP.esc(n.s) + '</span><span class="mut">' + TP.esc(n.dt) + '</span></div>' +
        titleHtml +
        '<div class="mut">Source: ' + TP.esc(n.src) + '</div>' +
      '</article>';
    }).join('');
  };

  /* ---- API Hub Test & Model Auto-Probe ---- */
  window.fetchModels = async function (id) {
    window.saveApis(true);
    var a = TP.state.apiList.find(function (x) { return x.id === id; });
    if (!a || !a.key) { TP.toast('Enter API key first'); return; }
    TP.toast('Fetching & probing ' + a.name + ' models...');
    var t0 = performance.now();
    try {
      var r, ms, list = [];
      if (id === 'gemini') {
        var fk = a.key.split(',')[0].trim();
        r = await TP.smartFetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(fk));
        ms = Math.round(performance.now() - t0);
        if (!r.ok || !r.data) { TP.logDbg('Gemini Models', r.err || 'Error', 'err', ms); TP.toast('Failed to fetch Gemini models'); return; }
        var bad = ['embedding', 'imagen', 'veo', 'tts', 'audio', 'video', 'image', 'aqa', 'robotics', 'learnlm', 'vision', 'computer-use'];
        list = (r.data.models || []).filter(function (m) {
          var meth = m.supportedGenerationMethods || [];
          if (meth.indexOf('generateContent') === -1) return false;
          var nm = (m.name || '').replace(/^models\//, '').toLowerCase();
          return !bad.some(function (b) { return nm.indexOf(b) !== -1; });
        }).map(function (m) { return m.name.replace(/^models\//, ''); });
        a.models = list;
        var okMod = null;
        for (var i = 0; i < Math.min(5, list.length); i++) {
          var pr = await callGeminiOnce(fk, list[i], 'Reply OK', 10);
          if (pr.ok) { okMod = list[i]; TP.logDbg('Gemini', 'Auto-selected ' + okMod, 'ok', pr.ms); break; }
        }
        if (okMod) { a.model = okMod; a.st = 'ok'; }
        else if (list.length) { a.model = list[0]; a.st = 'err'; }
      } else if (id === 'groq') {
        r = await TP.smartFetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: 'Bearer ' + a.key } });
        ms = Math.round(performance.now() - t0);
        if (!r.ok || !r.data) { TP.logDbg('Groq Models', r.err || 'Error', 'err', ms); return; }
        var badG = ['whisper', 'guard', 'tts', 'playai', 'vision'];
        list = (r.data.data || []).map(function (m) { return m.id; }).filter(function (nm) {
          var l = (nm || '').toLowerCase();
          return !badG.some(function (b) { return l.indexOf(b) !== -1; });
        });
        a.models = list;
        if (list.length && list.indexOf(a.model) === -1) a.model = list[0];
      } else if (id === 'openrouter') {
        r = await TP.smartFetch('https://openrouter.ai/api/v1/models', { headers: { Authorization: 'Bearer ' + a.key } });
        ms = Math.round(performance.now() - t0);
        if (!r.ok || !r.data) { TP.logDbg('OpenRouter Models', r.err || 'Error', 'err', ms); return; }
        var all = (r.data.data || []).map(function (m) { return m.id; });
        var frees = all.filter(function (m) { return m.indexOf(':free') !== -1; });
        list = frees.concat(all.filter(function (m) { return m.indexOf(':free') === -1; })).slice(0, 40);
        a.models = list;
        if (list.length) a.model = list[0];
      } else {
        var u = id === 'deepseek' ? 'https://api.deepseek.com/models' : 'https://api.openai.com/v1/models';
        r = await TP.smartFetch(u, { headers: { Authorization: 'Bearer ' + a.key } });
        ms = Math.round(performance.now() - t0);
        if (!r.ok || !r.data) { TP.logDbg(a.name + ' Models', r.err || 'Error', 'err', ms); return; }
        list = (r.data.data || []).map(function (m) { return m.id; }).slice(0, 30);
        if (list.length) { a.models = list; if (list.indexOf(a.model) === -1) a.model = list[0]; }
      }
      TP.safeSave(TP.KEYS.APIS, TP.state.apiList);
      TP.renderApiHub();
      TP.toast(a.name + ': Loaded ' + list.length + ' models ✓');
    } catch (e) {
      TP.logDbg(a.name + ' Models', 'Network/Timeout error', 'err', Math.round(performance.now() - t0));
      TP.toast('Network error fetching models');
    }
  };

  window.testApi = async function (id) {
    window.saveApis(true);
    var a = TP.state.apiList.find(function (x) { return x.id === id; });
    if (!a || (!a.noKey && !a.key)) { TP.toast('Enter API key first'); return; }
    TP.toast('Testing ' + a.name + '...');
    var t0 = performance.now();
    var ok = false;
    try {
      var r;
      if (id === 'yahoo') {
        var y = await TP.fetchYahooChart('COMI', 'EGX');
        ok = !!(y && y.price > 0);
        TP.logDbg('Yahoo Native (EGX)', ok ? ('COMI.CA = ' + y.price.toFixed(2) + ' EGP • RSI ' + y.rsi14) : 'Failed (build APK for CapacitorHttp)', ok ? 'ok' : 'err', Math.round(performance.now() - t0));
      } else if (id === 'finnhub') {
        r = await TP.smartFetch('https://finnhub.io/api/v1/quote?symbol=AAPL&token=' + encodeURIComponent(a.key));
        ok = r.ok; TP.logDbg(a.name, ok ? 'HTTP 200' : r.err, ok ? 'ok' : 'err', Math.round(performance.now() - t0));
      } else if (id === 'alphavantage') {
        r = await TP.smartFetch('https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=' + encodeURIComponent(a.key));
        ok = r.ok; TP.logDbg(a.name, ok ? 'HTTP 200' : r.err, ok ? 'ok' : 'err', Math.round(performance.now() - t0));
      } else if (id === 'massive') {
        r = await TP.smartFetch('https://api.polygon.io/v2/aggs/ticker/AAPL/prev?apiKey=' + encodeURIComponent(a.key));
        ok = r.ok; TP.logDbg(a.name, ok ? 'HTTP 200' : r.err, ok ? 'ok' : 'err', Math.round(performance.now() - t0));
      } else if (id === 'twelvedata') {
        r = await TP.smartFetch('https://api.twelvedata.com/price?symbol=AAPL&apikey=' + encodeURIComponent(a.key));
        ok = r.ok; TP.logDbg(a.name, ok ? 'HTTP 200' : r.err, ok ? 'ok' : 'err', Math.round(performance.now() - t0));
      } else if (id === 'newsapi') {
        r = await TP.smartFetch('https://newsapi.org/v2/top-headlines?category=business&pageSize=1&apiKey=' + encodeURIComponent(a.key));
        ok = r.ok; TP.logDbg(a.name, ok ? 'HTTP 200' : r.err, ok ? 'ok' : 'err', Math.round(performance.now() - t0));
      } else if (id === 'gnews') {
        r = await TP.smartFetch('https://gnews.io/api/v4/search?q=stock+market&lang=en&max=1&apikey=' + encodeURIComponent(a.key));
        ok = r.ok; TP.logDbg(a.name, ok ? 'HTTP 200' : r.err, ok ? 'ok' : 'err', Math.round(performance.now() - t0));
      } else {
        var res = await TP.callAiProvider(a, 'Reply OK', 20);
        ok = res.ok;
      }
    } catch (e) {
      ok = false; TP.logDbg(a.name, 'Network/Timeout error', 'err', Math.round(performance.now() - t0));
    }
    a.st = ok ? 'ok' : 'err';
    TP.safeSave(TP.KEYS.APIS, TP.state.apiList);
    TP.renderApiHub();
    TP.toast(ok ? (a.name + ': Connected ✓') : (a.name + ': Error (check Debug Console)'));
  };
})();
