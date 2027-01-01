/* ============================================================
   TradePulse v5.0 — Interactive Trading Academy
   18 practical lessons, SVG diagrams, 12-question mastery quiz,
   Expectancy/Drawdown Lab, and searchable 26-term glossary
   ============================================================ */
(function () {
  'use strict';

  var TP = window.TP = window.TP || {};

  var TRACKS = ['All', 'Risk', 'Technicals', 'Playbooks', 'Psychology', 'EGX & Execution'];

  var SVG_DIAGRAMS = {
    trend: '<svg viewBox="0 0 320 84" width="100%" height="84" style="background:#F5F8F6;border:1px solid #DCE6E1;border-radius:9px;" role="img" aria-label="Higher Highs and Higher Lows Uptrend Diagram">' +
      '<polyline points="18,68 72,44 108,54 172,26 210,38 292,14" fill="none" stroke="#0B3D2E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polyline points="18,74 108,58 210,42 292,28" fill="none" stroke="#22945E" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<circle cx="72" cy="44" r="3.5" fill="#0B3D2E"/><text x="64" y="38" font-size="9" fill="#0B3D2E" font-weight="800">HH</text>' +
      '<circle cx="108" cy="54" r="3.5" fill="#146340"/><text x="102" y="67" font-size="9" fill="#146340" font-weight="800">HL (Buy)</text>' +
      '<circle cx="172" cy="26" r="3.5" fill="#0B3D2E"/><text x="164" y="20" font-size="9" fill="#0B3D2E" font-weight="800">HH</text>' +
      '<circle cx="210" cy="38" r="3.5" fill="#146340"/><text x="204" y="52" font-size="9" fill="#146340" font-weight="800">HL (Buy)</text>' +
      '<text x="250" y="75" font-size="8.5" fill="#526960">SMA20 Rising</text>' +
    '</svg>',
    retest: '<svg viewBox="0 0 320 84" width="100%" height="84" style="background:#F5F8F6;border:1px solid #DCE6E1;border-radius:9px;" role="img" aria-label="Breakout and Retest Setup Diagram">' +
      '<line x1="16" y1="42" x2="304" y2="42" stroke="#0F5132" stroke-width="1.5" stroke-dasharray="5 3"/>' +
      '<text x="22" y="37" font-size="8.5" fill="#526960" font-weight="700">Prior Resistance → New Support</text>' +
      '<polyline points="20,66 64,45 98,60 144,44 180,22 214,41 286,14" fill="none" stroke="#0B3D2E" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="214" cy="41" r="4.5" fill="#16A34A" stroke="#fff" stroke-width="1.5"/>' +
      '<text x="195" y="56" font-size="9" fill="#0F5132" font-weight="800">Retest Entry</text>' +
      '<line x1="196" y1="64" x2="246" y2="64" stroke="#B42318" stroke-width="1.5"/>' +
      '<text x="202" y="75" font-size="8.5" fill="#B42318" font-weight="700">Stop Below</text>' +
    '</svg>',
    rr: '<svg viewBox="0 0 320 68" width="100%" height="68" style="background:#F5F8F6;border:1px solid #DCE6E1;border-radius:9px;" role="img" aria-label="1 to 2.5 Risk Reward Bar">' +
      '<rect x="18" y="20" width="76" height="24" rx="5" fill="#FEE2E2" stroke="#B42318"/>' +
      '<text x="56" y="35" text-anchor="middle" font-size="10" fill="#B42318" font-weight="800">-1.0R Risk</text>' +
      '<rect x="98" y="20" width="204" height="24" rx="5" fill="#DCFCE7" stroke="#0F5132"/>' +
      '<text x="200" y="35" text-anchor="middle" font-size="10" fill="#0B3D2E" font-weight="800">+2.5R Target (Breakeven WR = 29%)</text>' +
      '<text x="18" y="58" font-size="8.5" fill="#526960">Stop Loss</text>' +
      '<text x="96" y="58" font-size="8.5" fill="#0B3D2E" font-weight="700">Entry</text>' +
      '<text x="266" y="58" font-size="8.5" fill="#0F5132" font-weight="700">Target</text>' +
    '</svg>'
  };

  var LESSONS = [
    {
      id: 'risk-sizing', track: 'Risk', level: 'Core', mins: 4,
      title: '1. Exact Position Sizing Formula (Fixed Fractional)',
      summary: 'Why share count must come from your stop distance—never from gut feeling or a round EGP/USD amount.',
      formula: 'Shares = (Capital × Risk%) ÷ (|Entry − Stop| + Round-Trip Fee/Share)',
      example: 'Capital 25,000 EGP, Risk 1.5% (375 EGP max loss). COMI Entry 84.50, Stop 80.50 (4.00 risk) + 0.25 fee = 4.25/share → 375 ÷ 4.25 = 88 shares (Cost: 7,436 EGP).',
      mistake: 'Putting 50% of your account into one stock with no stop-loss, turning a routine -6% dip into a catastrophic account hit.',
      pro: 'Fixing risk at 1%–2% per trade ensures even a rare 6-loss streak leaves >88% of capital intact to compound back.'
    },
    {
      id: 'risk-rr', track: 'Risk', level: 'Core', mins: 4,
      title: '2. R-Multiples & Positive Expectancy Math',
      summary: 'Professionals think in R (units of initial risk), not currency. Expectancy tells you whether your system actually makes money.',
      formula: 'Expectancy (R) = (Win% × Avg Win R) − (Loss% × Avg Loss R)',
      example: 'With 45% Win Rate and 2.2R average winner vs 1.0R loser: E = (0.45 × 2.2) − (0.55 × 1.0) = +0.44R per trade. Over 50 trades at 1.5% risk, that is +33% expected growth.',
      diagram: 'rr',
      mistake: 'Chasing an 80% win rate by taking tiny +0.4R profits while letting losers run to -3.0R (negative expectancy).',
      pro: 'Filtering for >= 1:1.8 Net R:R so you stay consistently profitable even when slightly more than half your trades stop out.'
    },
    {
      id: 'risk-dd', track: 'Risk', level: 'Core', mins: 3,
      title: '3. Drawdown Asymmetry & Portfolio Heat',
      summary: 'Losses hurt exponentially harder than equivalent gains help, and correlated stocks multiply hidden risk.',
      formula: 'Recovery Needed % = Drawdown% ÷ (1 − Drawdown%)',
      example: 'Losing 20% requires +25% just to get back to even. Losing 50% requires +100%. Holding 4 EGX real-estate stocks at 2% risk each is NOT 2% risk—it is 8% correlated sector heat.',
      mistake: 'Opening 5 correlated positions in the same sector at 2% risk each before an index-wide pullback.',
      pro: 'Cap total open Portfolio Heat at <= 5%–6% across all active positions, and cut size by 35%–50% during any 3R drawdown.'
    },
    {
      id: 'risk-stops', track: 'Risk', level: 'Intermediate', mins: 4,
      title: '4. Logical Stop Placement (Structure + Volatility)',
      summary: 'Place stops where your trade thesis is invalidated—never at arbitrary round numbers or tighter than normal daily noise.',
      formula: 'Minimum Stop Buffer >= 1.0 × Daily ATR (or below swing low)',
      example: 'If a stock averages 2.5% daily swing (ATR), placing a 1.0% stop guarantees you get stopped out by normal noise before the move starts.',
      mistake: 'Setting ultra-tight stops to buy more shares, getting wicked out repeatedly right before price rallies.',
      pro: 'Place stops cleanly beyond the swing low / support zone + small buffer, then reduce share count to match your 1%–2% budget.'
    },
    {
      id: 'tech-structure', track: 'Technicals', level: 'Core', mins: 5,
      title: '5. Market Structure: HH/HL vs LH/LL',
      summary: 'Before looking at any indicator, read raw price structure to know whether buyers or sellers control the tape.',
      formula: 'Uptrend = Higher Highs (HH) + Higher Lows (HL); Downtrend = Lower Highs + Lower Lows',
      example: 'When price breaks above prior swing high on rising volume and holds above prior low on the pullback, trend is confirmed bullish.',
      diagram: 'trend',
      mistake: 'Trying to catch falling knives in a Lower-High / Lower-Low downtrend just because the stock looks "cheap."',
      pro: 'Trade longs primarily when structure prints HH/HL and wait for a clear Change of Character (break above last LH) before calling a bottom.'
    },
    {
      id: 'tech-sma', track: 'Technicals', level: 'Core', mins: 4,
      title: '6. SMA20 & SMA50 Dynamic Trend Filter',
      summary: 'Moving averages smooth noise and reveal institutional accumulation zones and trend direction.',
      formula: 'Bullish Regime: Price > SMA20 > SMA50 (sloping upward)',
      example: 'In strong trends, institutions often defend the 20-day moving average on pullbacks, creating high-R:R entries with tight structural stops.',
      mistake: 'Buying a stock extended +15% far above its SMA20 where mean-reversion pullback risk is highest.',
      pro: 'Wait for price to revert toward SMA20/SMA50 support while SMA20 remains above SMA50, then enter on confirmation.'
    },
    {
      id: 'tech-rsi', track: 'Technicals', level: 'Intermediate', mins: 5,
      title: '7. Wilder RSI(14): Regimes, Pullbacks & Divergences',
      summary: 'RSI > 70 is NOT an automatic sell signal in a strong bull market—understand RSI ranges and divergence.',
      formula: 'Bull Range: 40–80 (40–50 acts as support) | Bear Range: 20–60 (55–60 acts as resistance)',
      example: 'Bullish Divergence: Price makes a slightly Lower Low while RSI(14) prints a Higher Low—signaling selling exhaustion before reversal.',
      mistake: 'Shorting every RSI > 70 reading in a roaring trend or buying every RSI < 30 crash without structural support.',
      pro: 'Use RSI 45–65 as a healthy trend-continuation entry window, and treat RSI > 72 as a warning not to chase fresh longs.'
    },
    {
      id: 'tech-volume', track: 'Technicals', level: 'Intermediate', mins: 4,
      title: '8. Volume Confirmation: Real Breakouts vs Fakeouts',
      summary: 'Price can lie for a day; institutional volume leaves footprints you can verify.',
      formula: 'Valid Breakout Volume >= 1.5× 20-Day Average Volume; Pullback Volume < Average',
      example: 'A breakout above resistance on 2.3× normal turnover followed by a quiet low-volume retest indicates strong hands are not selling.',
      mistake: 'Buying a late-day breakout on thin, below-average volume that collapses back into the range next morning.',
      pro: 'Demand strong volume expansion on breakouts and shrinking volume on pullbacks before committing risk.'
    },
    {
      id: 'tech-sr', track: 'Technicals', level: 'Core', mins: 4,
      title: '9. Support, Resistance & Role Reversal Zones',
      summary: 'Support and resistance are price zones (not single decimal lines) where liquidity clusters.',
      formula: 'Old Resistance broken cleanly → flips into New Support (Polarity Principle)',
      example: 'If SWDY rejects 85.00–86.00 three times then closes strongly at 88.50, the 85.00–86.00 band becomes your primary pullback demand zone.',
      diagram: 'retest',
      mistake: 'Placing stops right on the exact obvious level where liquidity sweeps trigger.',
      pro: 'Draw zones using candle bodies + wicks and give stops breathing room just beyond the zone.'
    },
    {
      id: 'play-pullback', track: 'Playbooks', level: 'Core', mins: 5,
      title: '10. Playbook A: Trend Pullback to SMA20',
      summary: 'The highest-consistency swing playbook for busy traders who want clean R:R without chasing.',
      formula: 'Checklist: SMA20 > SMA50 + 2–4 red pullback days on low volume + bullish close near SMA20',
      example: 'Entry above confirmation candle high, Stop below pullback low (or SMA50), Target at prior swing high (1.5R) & trailing rest for 2.5R+.',
      mistake: 'Buying blindly while price is still plunging through SMA20 with heavy red volume.',
      pro: 'Wait for a rejection wick or green close showing buyers actually stepped in at the level.'
    },
    {
      id: 'play-breakout', track: 'Playbooks', level: 'Intermediate', mins: 5,
      title: '11. Playbook B: Base Breakout & Retest',
      summary: 'Capture explosive multi-week moves out of tight multi-week consolidation bases.',
      formula: 'Checklist: Tight base (<12% range) + Breakout close > resistance + 1.5x Volume + Retest hold',
      example: 'Take 50% size on breakout close (optional) and 50% when price retests the broken ceiling and holds with a tight stop.',
      mistake: 'Chasing +8% above the breakout point where the stop distance ruins your R:R.',
      pro: 'If you miss the breakout, either wait patiently for the retest or skip the trade—there is always another setup.'
    },
    {
      id: 'play-meanrev', track: 'Playbooks', level: 'Advanced', mins: 4,
      title: '12. Playbook C: Oversold Support Mean Reversion',
      summary: 'Tactical bounce playbook strictly for quality blue-chips hitting major multi-month support.',
      formula: 'Checklist: Major higher-timeframe support + RSI < 32 + Bullish reversal candle + Strict stop',
      example: 'Target conservative mean reversion back to SMA20 (not new all-time highs) and take profits swiftly.',
      mistake: 'Holding a counter-trend bounce too long hoping it turns into a full bull market.',
      pro: 'Scale down risk to 0.75%–1.0% on counter-trend plays and take profits at SMA20 resistance.'
    },
    {
      id: 'psy-tilt', track: 'Psychology', level: 'Core', mins: 5,
      title: '13. Tilt, Revenge Trading & Loss Spirals',
      summary: 'One emotional afternoon can erase three months of disciplined compounding.',
      formula: 'Tilt Rule: 2 consecutive losses → cut risk 35% | 3 losses → mandatory 24h cooldown',
      example: 'After stopping out on a fair setup, immediately doubling size on a random stock to "make it back today" turns a -1R day into a -5R disaster.',
      mistake: 'Treating each individual trade outcome as a verdict on your intelligence rather than one draw from a probability distribution.',
      pro: 'Grade yourself on Process Compliance (did you follow your Advisor & checklist?), not on whether one trade won or lost.'
    },
    {
      id: 'psy-fomo', track: 'Psychology', level: 'Core', mins: 4,
      title: '14. Defeating FOMO & The Disposition Effect',
      summary: 'Human brains are wired to cut winners early (fear of giving back) and hold losers late (hope to break even).',
      formula: 'Pre-commit Entry, Stop & Target BEFORE entering; never widen a stop after entry.',
      example: 'Seeing a stock jump +7% on Telegram/X and market-buying the top without a stop is pure FOMO.',
      mistake: 'Taking +0.6R early out of anxiety while moving stops lower on losing positions.',
      pro: 'Use TradePulse Pre-Trade Grader honestly—if your mindset is FOMO or Revenge, obey the Stand Down verdict.'
    },
    {
      id: 'psy-review', track: 'Psychology', level: 'Intermediate', mins: 4,
      title: '15. Weekly Closed-Loop Journal Audit',
      summary: 'What separates top 5% traders is reviewing their own data every weekend and eliminating their #1 leak.',
      formula: 'Audit: Compare Followed-Plan Expectancy vs Broken-Rule Expectancy every 10 closed trades.',
      example: 'Discovering that 80% of your losses came from Impulse trades immediately boosts annual returns—without learning any new indicator.',
      mistake: 'Logging trades (or hiding losses) and never studying patterns across setups and emotions.',
      pro: 'Use the TradePulse Study Lab every week to inspect Compliance Lift, Setup Edge, and Advisor weight calibrations.'
    },
    {
      id: 'egx-fees', track: 'EGX & Execution', level: 'Core', mins: 4,
      title: '16. EGX / Thndr Fee Breakdown & Net Breakeven',
      summary: 'Every EGX round-trip carries brokerage + EGX + MCDR + FRA + Investor Protection fees (~0.28%–0.35%).',
      formula: 'Net Breakeven (Long) = Entry × (1 + Round-Trip Fee%)',
      example: 'Buying COMI at 84.50 EGP with 0.30% total round-trip costs requires 84.75 EGP just to break even. Scalping for 0.40% gains hands 75% of your profit to fees!',
      mistake: 'Overtrading 10 times a day for tiny 0.5% moves while silently bleeding capital to transaction costs and bid-ask spreads.',
      pro: 'Swing for 4%–12% structural moves where 0.30% round-trip cost is negligible (<10% of stop risk).'
    },
    {
      id: 'egx-orders', track: 'EGX & Execution', level: 'Core', mins: 4,
      title: '17. Order Types, Slippage & EGX Price Limits',
      summary: 'Master Limit vs Market orders, T+0 / T+2 settlement, and EGX ±10%/±20% daily circuit breakers.',
      formula: 'Default to Limit Orders; avoid Market Orders during the first 10 minutes of session open.',
      example: 'At 10:00 AM Cairo open, wide bid-ask spreads can fill a Market Order 1%–2% worse than last close. A Limit Order caps your exact entry.',
      mistake: 'Placing market orders on illiquid small-cap stocks with thin order books.',
      pro: 'Stick to liquid EGX30/70 leaders (or high-volume US/Tadawul tickers) and execute entries cleanly with Limit Orders.'
    },
    {
      id: 'egx-macro', track: 'EGX & Execution', level: 'Intermediate', mins: 4,
      title: '18. Macro, FX & Sector Rotation (EGX / US / Tadawul)',
      summary: 'Align your stock selection with macro tailwinds: interest rates, FX exporters, and institutional sector flow.',
      formula: 'Strong Stock + Leading Sector + Supportive Index Trend = Highest Probability Trade',
      example: 'On EGX, USD-earning exporters (fertilizers, cables, construction) often hedge local currency risk, while banks benefit from high net-interest margins.',
      mistake: 'Ignoring central bank rate decisions, earnings dates, or major index breakdowns while trading single stocks.',
      pro: 'Check the Market Pulse & News Catalysts tab before each session to avoid surprise binary event gaps.'
    }
  ];

  var QUIZ_QUESTIONS = [
    {
      q: 'You have 40,000 EGP capital and cap risk at 1.5% (600 EGP). Entry is 50.00, Stop is 47.00, and round-trip fee is 0.15 EGP/share. Roughly how many shares should you buy?',
      opts: ['190 shares', '400 shares', '800 shares', '600 shares'],
      ans: 0,
      exp: 'Risk per share = (50 - 47) + 0.15 = 3.15 EGP. 600 ÷ 3.15 = 190 shares. Sizing by stop distance caps your exact loss at 1.5%.'
    },
    {
      q: 'If your strategy wins 45% of the time with an average winner of +2.2R and average loser of -1.0R, what is your Expectancy per trade?',
      opts: ['-0.10R (Losing)', '+0.44R (Profitable)', '+1.20R (Profitable)', '0.00R (Breakeven)'],
      ans: 1,
      exp: 'E = (0.45 × 2.2) − (0.55 × 1.0) = 0.99 − 0.55 = +0.44R per trade. You do NOT need >50% win rate when your R:R is asymmetric!'
    },
    {
      q: 'Your account suffers a -50% drawdown. What percentage return is required just to get back to breakeven?',
      opts: ['+50%', '+75%', '+100%', '+125%'],
      ans: 2,
      exp: 'Dropping from 100k to 50k requires gaining 50k on 50k = +100%. That is why protecting capital with 1%–2% risk caps is non-negotiable.'
    },
    {
      q: 'On EGX (Thndr), round-trip fees are roughly 0.30%. If you buy at 100.00 EGP, what is your approximate net breakeven price?',
      opts: ['100.05 EGP', '100.30 EGP', '101.00 EGP', '99.70 EGP'],
      ans: 1,
      exp: '100.00 × (1 + 0.0030) = 100.30 EGP. Tight stops like 0.50 EGP lose 60% of their risk budget to fees alone.'
    },
    {
      q: 'A stock is in a strong uptrend (SMA20 > SMA50) and pulls back quietly on LOW volume to touch its rising SMA20 with RSI at 52. What does this represent?',
      opts: ['A textbook Trend Pullback setup', 'Guaranteed market crash', 'Overbought exhaustion', 'Bearish divergence'],
      ans: 0,
      exp: 'Low-volume pullback to rising SMA20 inside a healthy 45–65 RSI range is one of the highest-probability continuation setups.'
    },
    {
      q: 'You just took 3 consecutive stop-outs today and feel angry and eager to double your position size on the next candle to recover. What is the professional action?',
      opts: ['Double size on a breakout', 'Switch to a shorter timeframe and scalp', 'Trigger a mandatory cooldown / stand down', 'Remove your stop-loss so you cannot get stopped out'],
      ans: 2,
      exp: 'Revenge trading after a losing streak is the #1 account killer. Stepping back protects capital until your Tiltmeter resets to Calm.'
    },
    {
      q: 'Which volume pattern confirms the highest-quality resistance breakout?',
      opts: ['Tiny volume on breakout, huge volume on pullback', 'Strong volume (>= 1.5× avg) on breakout, quiet volume on retest', 'Zero volume throughout the week', 'Volume does not matter for breakouts'],
      ans: 1,
      exp: 'Institutional participation shows up as >= 1.5× volume on breakout and drying-up supply (low volume) on the retest.'
    },
    {
      q: 'What is "Portfolio Heat" in risk management?',
      opts: ['How popular a stock is on social media', 'Total combined capital at risk across all open trades if every stop hits', 'The daily percentage gain of the index', 'Your broker commission rate'],
      ans: 1,
      exp: 'If you hold 4 correlated trades risking 2% each, your portfolio heat is 8%—one market shock can hit all 4 stops together.'
    },
    {
      q: 'Why should you generally use Limit Orders instead of Market Orders near the market open?',
      opts: ['Limit orders guarantee instant profit', 'Market orders are banned on EGX', 'Limit orders protect you from wide opening spreads and bad slippage', 'Limit orders eliminate all brokerage fees'],
      ans: 2,
      exp: 'Opening bells have wide spreads and volatility spikes. Limit orders guarantee your worst acceptable execution price.'
    },
    {
      q: 'Price makes a slightly lower low at support, while Wilder RSI(14) prints a clearly HIGHER low. What is this signal called?',
      opts: ['Death Cross', 'Bullish RSI Divergence', 'Slippage Trap', 'Overbought Climax'],
      ans: 1,
      exp: 'Bullish divergence shows downward momentum is weakening even as price tests lower—often preceding a reversal bounce.'
    },
    {
      q: 'Why does TradePulse keep your Paper Audit Journal immutable (no deleting losing trades)?',
      opts: ['To save phone storage', 'So your Advisor studies honest data instead of cherry-picked wins', 'Because JSON cannot delete items', 'To block CSV exports'],
      ans: 1,
      exp: 'Deleting losses destroys self-awareness and corrupts expectancy & Advisor calibration. Honest data is how real edge is built.'
    },
    {
      q: 'If your Advisor flags an FOMO + Low R:R warning, you ignore it, and the trade stops out for -1.2R, what does the Self-Studying Engine learn?',
      opts: ['It deletes the rule', 'It confirms the warning was accurate and increases that rule\'s adaptive weight', 'It lowers your R:R requirement', 'It ignores closed trades'],
      ans: 1,
      exp: 'Closed-loop calibration measures compliance vs outcome—rules that demonstrably prevent losses earn higher weight automatically.'
    }
  ];

  var GLOSSARY = [
    { term: 'R-Multiple', def: 'Trade result expressed as a multiple of your initial risk (1R). Risking 500 EGP and making 1,250 EGP = +2.5R.' },
    { term: 'Expectancy', def: 'Average R earned per trade over a large sample: (Win% × Avg Win R) − (Loss% × Avg Loss R).' },
    { term: 'Profit Factor', def: 'Gross Winning R divided by Gross Losing R. Above 1.5 is solid; above 2.0 is institutional grade.' },
    { term: 'Drawdown (DD)', def: 'Peak-to-trough decline in equity before a new high is reached. Measured in % or R.' },
    { term: 'Portfolio Heat', def: 'Total combined risk across all simultaneously open positions if all stops are triggered.' },
    { term: 'Risk of Ruin', def: 'Statistical probability of losing enough capital that recovery becomes impractical.' },
    { term: 'Wilder RSI(14)', def: '14-period smoothed Relative Strength Index measuring momentum velocity from 0 to 100.' },
    { term: 'SMA20 / SMA50', def: 'Simple Moving Averages over 20 and 50 sessions used to gauge short- and medium-term trend flow.' },
    { term: 'ATR (Average True Range)', def: 'Measures typical daily high-to-low volatility so stops are not placed inside normal noise.' },
    { term: 'VWAP', def: 'Volume-Weighted Average Price—institutional intraday benchmark of fair average value.' },
    { term: 'Support / Demand Zone', def: 'Price area where buying interest historically overwhelmed selling pressure.' },
    { term: 'Resistance / Supply Zone', def: 'Price area where overhead selling supply repeatedly capped rallies.' },
    { term: 'Polarity / Role Reversal', def: 'Broken resistance turning into new support (or broken support flipping into resistance).' },
    { term: 'Breakout & Retest', def: 'Price exits a consolidation range on volume, pulls back to test the boundary, and continues.' },
    { term: 'Slippage', def: 'Difference between expected order price and actual fill price, common with Market Orders.' },
    { term: 'Limit Order', def: 'Order specifying the maximum buy price or minimum sell price you will accept.' },
    { term: 'Stop-Loss (Invalidation)', def: 'Pre-defined exit price where your trade thesis is proven wrong and loss is capped.' },
    { term: 'Breakeven (Net)', def: 'Exit price needed to yield zero profit/loss AFTER accounting for round-trip brokerage and exchange fees.' },
    { term: 'Tilt', def: 'Emotional state (anger, frustration, euphoria) that causes impulsive rule-breaking trades.' },
    { term: 'Tiltmeter', def: 'Behavioral discipline score measuring recent emotional control and plan adherence.' },
    { term: 'FOMO', def: 'Fear Of Missing Out—chasing an extended move late with poor R:R.' },
    { term: 'Disposition Effect', def: 'Cognitive bias of selling winners too early while holding losers too long.' },
    { term: 'Revenge Trading', def: 'Immediately re-entering with oversized risk after a loss to force a fast recovery.' },
    { term: 'T+0 / T+2 Settlement', def: 'Same-day (T+0) vs two-business-day (T+2) settlement rules for cash and share delivery on EGX and global exchanges.' },
    { term: 'Circuit Breaker', def: 'Exchange-mandated daily price move limit (e.g., ±10% / ±20% on EGX) that pauses trading during extreme swings.' },
    { term: 'Compliance Lift', def: 'Difference in average R-multiple between trades where you followed Advisor guidance vs trades where you ignored it.' }
  ];

  TP.defaultLearnState = function () {
    return {
      completed: [],
      activeTrack: 'All',
      bestQuizScore: null,
      quizIndex: 0,
      quizScore: 0,
      quizAnswered: false,
      quizFinished: false
    };
  };

  TP.loadLearnState = function () {
    var saved = TP.safeLoad(TP.KEYS.LEARN, null);
    var def = TP.defaultLearnState();
    if (!saved || typeof saved !== 'object') {
      TP.safeSave(TP.KEYS.LEARN, def);
      return def;
    }
    var merged = Object.assign({}, def, saved);
    if (!Array.isArray(merged.completed)) merged.completed = [];
    TP.safeSave(TP.KEYS.LEARN, merged);
    return merged;
  };

  function updateMasteryHeader() {
    var lrn = TP.state.learn;
    var done = lrn.completed.length;
    var total = LESSONS.length;
    var pct = Math.round((done / total) * 100);
    var rank = pct >= 90 ? 'Institutional Master'
      : pct >= 65 ? 'Systematic Trader'
      : pct >= 40 ? 'Risk Manager'
      : pct >= 15 ? 'Market Analyst'
      : 'Apprentice';

    if (TP.$('learnPctPill')) TP.$('learnPctPill').textContent = pct + '%';
    if (TP.$('learnProgBar')) TP.$('learnProgBar').style.width = pct + '%';
    if (TP.$('learnLessonsDone')) TP.$('learnLessonsDone').textContent = done + ' / ' + total + ' Lessons Completed';
    if (TP.$('learnRankLbl')) TP.$('learnRankLbl').textContent = 'Rank: ' + rank + ' • Complete lessons & quizzes to master your edge';
    if (TP.$('learnQuizBest')) TP.$('learnQuizBest').textContent = lrn.bestQuizScore !== null ? ('Best Quiz: ' + lrn.bestQuizScore + '/' + QUIZ_QUESTIONS.length) : 'Best Quiz: --';
  }

  window.setLearnTrack = function (tr) {
    TP.state.learn.activeTrack = tr;
    TP.safeSave(TP.KEYS.LEARN, TP.state.learn);
    window.renderLearnCurriculum();
  };

  window.toggleLessonDone = function (id) {
    var arr = TP.state.learn.completed;
    var idx = arr.indexOf(id);
    if (idx === -1) arr.push(id);
    else arr.splice(idx, 1);
    TP.safeSave(TP.KEYS.LEARN, TP.state.learn);
    updateMasteryHeader();
    window.renderLearnCurriculum();
    TP.toast(idx === -1 ? 'Lesson marked completed ✓' : 'Lesson unmarked');
  };

  window.renderLearnCurriculum = function () {
    updateMasteryHeader();
    var lrn = TP.state.learn;
    var rail = TP.$('learnTrackRail');
    if (rail) {
      rail.innerHTML = TRACKS.map(function (t) {
        return '<button type="button" class="chip' + (lrn.activeTrack === t ? ' active' : '') + '" onclick="window.setLearnTrack(\'' + TP.esc(t) + '\')">' + TP.esc(t) + '</button>';
      }).join('');
    }

    var q = (TP.$('learnSearchInp') ? TP.$('learnSearchInp').value : '').trim().toLowerCase();
    var list = LESSONS.filter(function (l) {
      if (lrn.activeTrack !== 'All' && l.track !== lrn.activeTrack) return false;
      if (!q) return true;
      var hay = (l.title + ' ' + l.track + ' ' + l.summary + ' ' + l.formula + ' ' + l.example).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var box = TP.$('learnLessonsBox');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = '<div class="card mut" style="text-align:center;">No lessons match "' + TP.esc(q) + '". Try clearing the filter.</div>';
      return;
    }

    box.innerHTML = list.map(function (l) {
      var done = lrn.completed.indexOf(l.id) !== -1;
      var diag = l.diagram && SVG_DIAGRAMS[l.diagram] ? SVG_DIAGRAMS[l.diagram] : '';
      return '<details class="acc-card">' +
        '<summary>' +
          '<span style="flex:1;min-width:0;">' + TP.esc(l.title) + '</span>' +
          '<span class="pill ' + (done ? 'pg-solid' : 'pn') + '" style="font-size:9px;">' + (done ? '✓ Done' : (l.mins + 'm')) + '</span>' +
        '</summary>' +
        '<div class="acc-body">' +
          '<div class="row wrap" style="gap:5px;"><span class="pill pg">' + TP.esc(l.track) + '</span><span class="pill pi">' + TP.esc(l.level) + '</span></div>' +
          '<div>' + TP.esc(l.summary) + '</div>' +
          '<div class="lesson-box"><strong>Key Rule / Formula:</strong> ' + TP.esc(l.formula) + '</div>' +
          diag +
          '<div class="card-subtle txs"><strong>Worked Example:</strong> ' + TP.esc(l.example) + '</div>' +
          '<div class="vs-grid">' +
            '<div class="vs-bad"><div class="kicker" style="color:var(--sell);margin-bottom:2px;">Common Trap</div>' + TP.esc(l.mistake) + '</div>' +
            '<div class="vs-good"><div class="kicker" style="color:var(--buy);margin-bottom:2px;">Pro Standard</div>' + TP.esc(l.pro) + '</div>' +
          '</div>' +
          '<button type="button" class="btn ' + (done ? 'btn-s' : 'btn-p') + ' btn-sm btn-f" onclick="window.toggleLessonDone(\'' + TP.esc(l.id) + '\')">' + (done ? '✓ Completed (Tap to Undo)' : 'Mark Lesson Completed') + '</button>' +
        '</div>' +
      '</details>';
    }).join('');
  };

  /* ---- Interactive Mastery Quiz ---- */
  var quizState = { idx: 0, score: 0, selected: null, finished: false };

  window.renderLearnQuiz = function () {
    var box = TP.$('quizContainer');
    if (!box) return;
    if (quizState.finished) {
      var pct = Math.round((quizState.score / QUIZ_QUESTIONS.length) * 100);
      var verdict = pct >= 85 ? 'Institutional Discipline — Excellent!' : pct >= 65 ? 'Solid Foundation — Review missed topics.' : 'Keep Studying — Focus on Risk & Psychology lessons.';
      box.innerHTML = '<div class="card stk-s" style="text-align:center;">' +
        '<div class="kicker">Quiz Complete</div>' +
        '<div class="st-lg num" style="font-size:28px;">' + quizState.score + ' / ' + QUIZ_QUESTIONS.length + ' (' + pct + '%)</div>' +
        '<div class="txs b">' + TP.esc(verdict) + '</div>' +
        '<button type="button" class="btn btn-p btn-f" onclick="window.restartQuiz()">Retake Mastery Quiz</button>' +
      '</div>';
      return;
    }

    var item = QUIZ_QUESTIONS[quizState.idx];
    var optsHtml = item.opts.map(function (o, i) {
      var cls = 'quiz-opt';
      if (quizState.selected !== null) {
        if (i === item.ans) cls += ' correct';
        else if (i === quizState.selected) cls += ' wrong';
      }
      return '<button type="button" class="' + cls + '" ' + (quizState.selected !== null ? 'disabled' : '') + ' onclick="window.answerQuiz(' + i + ')">' + TP.esc(o) + '</button>';
    }).join('');

    box.innerHTML = '<div class="card stk-s">' +
      '<div class="row-b"><span class="pill pg">Question ' + (quizState.idx + 1) + ' of ' + QUIZ_QUESTIONS.length + '</span><span class="txs xb num">Score: ' + quizState.score + '</span></div>' +
      '<div class="ptrack"><div class="pfill" style="width:' + Math.round(((quizState.idx + (quizState.selected !== null ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100) + '%;"></div></div>' +
      '<div class="tsm xb" style="color:var(--text);">' + TP.esc(item.q) + '</div>' +
      '<div class="stk-xs">' + optsHtml + '</div>' +
      (quizState.selected !== null
        ? ('<div class="' + (quizState.selected === item.ans ? 'notice-ok' : 'notice-warn') + '"><strong>' + (quizState.selected === item.ans ? 'Correct! ' : 'Not quite. ') + '</strong>' + TP.esc(item.exp) + '</div>' +
           '<button type="button" class="btn btn-p btn-f" onclick="window.nextQuizQuestion()">' + (quizState.idx + 1 < QUIZ_QUESTIONS.length ? 'Next Question →' : 'Finish Quiz') + '</button>')
        : '') +
    '</div>';
  };

  window.answerQuiz = function (i) {
    if (quizState.selected !== null) return;
    quizState.selected = i;
    if (i === QUIZ_QUESTIONS[quizState.idx].ans) quizState.score++;
    window.renderLearnQuiz();
  };

  window.nextQuizQuestion = function () {
    if (quizState.idx + 1 < QUIZ_QUESTIONS.length) {
      quizState.idx++;
      quizState.selected = null;
    } else {
      quizState.finished = true;
      if (TP.state.learn.bestQuizScore === null || quizState.score > TP.state.learn.bestQuizScore) {
        TP.state.learn.bestQuizScore = quizState.score;
        TP.safeSave(TP.KEYS.LEARN, TP.state.learn);
      }
      updateMasteryHeader();
    }
    window.renderLearnQuiz();
  };

  window.restartQuiz = function () {
    quizState = { idx: 0, score: 0, selected: null, finished: false };
    window.renderLearnQuiz();
  };

  /* ---- Interactive Expectancy & Drawdown Simulator ---- */
  window.updateExpectancySim = function () {
    var wr = parseFloat(TP.$('simWin') ? TP.$('simWin').value : 48) / 100;
    var rr = parseFloat(TP.$('simRR') ? TP.$('simRR').value : 2.0);
    var rk = parseFloat(TP.$('simRisk') ? TP.$('simRisk').value : 1.5);

    var exp = (wr * rr) - ((1 - wr) * 1.0);
    var pf = (1 - wr) > 0 ? ((wr * rr) / (1 - wr)) : 9.99;
    var dd5 = (1 - Math.pow(1 - rk / 100, 5)) * 100;
    var beWr = (1 / (1 + rr)) * 100;

    if (TP.$('simWinVal')) TP.$('simWinVal').textContent = Math.round(wr * 100) + '%';
    if (TP.$('simRRVal')) TP.$('simRRVal').textContent = rr.toFixed(1) + ' R';
    if (TP.$('simRiskVal')) TP.$('simRiskVal').textContent = rk.toFixed(1) + '%';

    if (TP.$('simExpOut')) {
      TP.$('simExpOut').textContent = (exp >= 0 ? '+' : '') + exp.toFixed(2) + 'R';
      TP.$('simExpOut').style.color = exp >= 0 ? 'var(--buy)' : 'var(--sell)';
    }
    if (TP.$('simPfOut')) TP.$('simPfOut').textContent = pf.toFixed(2);
    if (TP.$('simDdOut')) {
      TP.$('simDdOut').textContent = '-' + dd5.toFixed(1) + '%';
      TP.$('simDdOut').style.color = dd5 > 12 ? 'var(--sell)' : 'var(--text)';
    }
    if (TP.$('simEdgeBadge')) {
      TP.$('simEdgeBadge').textContent = exp > 0.15 ? 'Strong Edge' : exp > 0 ? 'Thin Edge' : 'Negative Edge';
      TP.$('simEdgeBadge').className = 'pill ' + (exp > 0.15 ? 'pg' : exp > 0 ? 'pw' : 'pr');
    }
    if (TP.$('simAdviceText')) {
      var msg = 'At 1:' + rr.toFixed(1) + ' R:R, your breakeven win rate is only ' + beWr.toFixed(0) + '%. ';
      if (exp <= 0) msg += 'This configuration loses money long-term—improve R:R or raise setup selectivity.';
      else if (rk > 3) msg += 'Edge is positive, but risking ' + rk.toFixed(1) + '%/trade causes severe ' + dd5.toFixed(1) + '% drawdowns on routine 5-loss streaks. Lower risk to 1%–2%.';
      else msg += 'Healthy expectancy! Over 40 trades at ' + rk.toFixed(1) + '% risk, expected net return is ~+' + (exp * rk * 40).toFixed(0) + '% before compounding.';
      TP.$('simAdviceText').textContent = msg;
    }
  };

  /* ---- Searchable Glossary ---- */
  window.renderGlossary = function () {
    var q = (TP.$('glossarySearchInp') ? TP.$('glossarySearchInp').value : '').trim().toLowerCase();
    var list = GLOSSARY.filter(function (g) {
      if (!q) return true;
      return g.term.toLowerCase().indexOf(q) !== -1 || g.def.toLowerCase().indexOf(q) !== -1;
    });
    if (TP.$('glossaryCountPill')) TP.$('glossaryCountPill').textContent = list.length + ' Terms';
    var box = TP.$('glossaryList');
    if (!box) return;
    box.innerHTML = list.map(function (g) {
      return '<div class="card-subtle" style="padding:8px 10px;">' +
        '<div class="txs xb" style="color:var(--green-900);">' + TP.esc(g.term) + '</div>' +
        '<div class="mut">' + TP.esc(g.def) + '</div>' +
      '</div>';
    }).join('');
  };

  TP.initLearn = function () {
    window.renderLearnCurriculum();
    window.renderLearnQuiz();
    window.updateExpectancySim();
    window.renderGlossary();
  };
})();
