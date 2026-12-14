'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const DP = require('./analytics.js');
const QR = require('./qr.js');

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

test('Solana Pay recipient & USDT SPL mint constants and Base58 validation', () => {
  assert.strictEqual(DP.SOLANA_PAY_RECIPIENT, 'B3mwfJubaDurM3TPLo2kdg2NVjLNzgwZNtoxjhtAPkcy');
  assert.strictEqual(DP.USDT_SPL_MINT, 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB');
  assert.strictEqual(DP.isValidSolanaAddress(DP.SOLANA_PAY_RECIPIENT), true);
  assert.strictEqual(DP.isValidSolanaAddress(DP.USDT_SPL_MINT), true);
  assert.strictEqual(DP.isValidSolanaAddress('JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN'), true);
  assert.strictEqual(DP.isValidSolanaAddress('invalid_short'), false);
  assert.strictEqual(DP.isValidSolanaAddress('0OIl_invalid_base58_chars_1234567890123456'), false);
});

test('Token registry lookup by Mint and CoinGecko ID + sector classification', () => {
  const jup = DP.findTokenByMint('JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN');
  assert.ok(jup);
  assert.strictEqual(jup.id, 'jupiter-exchange-solana');
  assert.strictEqual(jup.sector, 'DeFi / DEX');

  const pyth = DP.findTokenById('pyth-network');
  assert.ok(pyth);
  assert.strictEqual(pyth.symbol, 'PYTH');
  assert.strictEqual(pyth.sector, 'Oracle & Infra');

  assert.strictEqual(DP.classifySector({ id: 'bonk', symbol: 'bonk', name: 'Bonk' }), 'Meme & Community');
  assert.strictEqual(DP.classifySector({ id: 'custom-depin', symbol: 'DEPIN', name: 'IoT Helium Node' }), 'DePIN');
});

test('Fallback markets snapshot integrity across sectors', () => {
  assert.ok(Array.isArray(DP.FALLBACK_MARKETS));
  assert.ok(DP.FALLBACK_MARKETS.length >= 12);
  const sectors = new Set(DP.FALLBACK_MARKETS.map((m) => DP.classifySector(m)));
  assert.ok(sectors.size >= 5, `Expected >=5 sectors, got ${sectors.size}`);
});

test('Deterministic fallback market_chart generation for 7D, 30D, 90D', () => {
  const chart7 = DP.generateFallbackMarketChart('solana', 7);
  const chart30 = DP.generateFallbackMarketChart('solana', 30);
  const chart90 = DP.generateFallbackMarketChart('jupiter-exchange-solana', 90);

  assert.strictEqual(chart7.prices.length, 29);
  assert.strictEqual(chart30.prices.length, 31);
  assert.strictEqual(chart90.prices.length, 91);
  assert.strictEqual(chart30.market_caps.length, 31);
  assert.strictEqual(chart30.total_volumes.length, 31);
  // Deterministic check
  assert.deepStrictEqual(chart30, DP.generateFallbackMarketChart('solana', 30));
});

test('parseMarketChart sorts chronologically and computes step returns', () => {
  const raw = {
    prices: [[2000, 120], [1000, 100], [3000, 90]],
    market_caps: [[2000, 1200], [1000, 1000], [3000, 900]],
    total_volumes: [[2000, 500], [1000, 200], [3000, 800]]
  };
  const series = DP.parseMarketChart(raw);
  assert.strictEqual(series.length, 3);
  assert.strictEqual(series[0].price, 100);
  assert.strictEqual(series[0].stepReturnPct, null);
  assert.strictEqual(series[1].price, 120);
  assert.ok(Math.abs(series[1].stepReturnPct - 20) < 1e-6);
  assert.strictEqual(series[2].price, 90);
  assert.ok(Math.abs(series[2].stepReturnPct - (-25)) < 1e-6);
});

test('computeSMA computes 7-period moving average with null warmup', () => {
  const sma = DP.computeSMA([10, 20, 30, 40, 50, 60, 70, 80], 7);
  assert.strictEqual(sma.length, 8);
  for (let i = 0; i < 6; i++) assert.strictEqual(sma[i], null);
  assert.strictEqual(sma[6], 40);
  assert.strictEqual(sma[7], 50);
});

test('computeMaxDrawdown identifies peak-to-trough drop and 0 on monotonic uptrend', () => {
  const dd = DP.computeMaxDrawdown([100, 150, 120, 90, 140]);
  assert.strictEqual(dd.peakPrice, 150);
  assert.strictEqual(dd.troughPrice, 90);
  assert.ok(Math.abs(dd.maxDrawdownPct - 40) < 1e-6);
  assert.strictEqual(dd.peakIndex, 1);
  assert.strictEqual(dd.troughIndex, 3);

  const flatUp = DP.computeMaxDrawdown([10, 20, 30, 40]);
  assert.strictEqual(flatUp.maxDrawdownPct, 0);
});

test('computeVolatility handles flat series and non-zero volatile series', () => {
  const flat = DP.computeVolatility([100, 100, 100, 100], 365);
  assert.strictEqual(flat.totalReturnPct, 0);
  assert.strictEqual(flat.annualizedVolatilityPct, 0);
  assert.strictEqual(flat.returnToVolatility, 0);

  const vol = DP.computeVolatility([100, 110, 99, 115, 120], 365);
  assert.ok(Math.abs(vol.totalReturnPct - 20) < 1e-6);
  assert.ok(vol.periodVolatilityPct > 0);
  assert.ok(vol.annualizedVolatilityPct > vol.periodVolatilityPct);
});

test('detectAnomalies catches volume spikes and sharp price moves via Z-score', () => {
  const baseTs = Date.UTC(2026, 11, 1);
  const raw = { prices: [], market_caps: [], total_volumes: [] };
  for (let i = 0; i < 15; i++) {
    const ts = baseTs + i * 86400000;
    const price = i === 10 ? 150 : 100 + i * 0.2;
    const vol = i === 10 ? 900000 : 100000 + (i % 2) * 5000;
    raw.prices.push([ts, price]);
    raw.market_caps.push([ts, price * 1000000]);
    raw.total_volumes.push([ts, vol]);
  }
  const series = DP.parseMarketChart(raw);
  const anomalies = DP.detectAnomalies(series);
  assert.ok(anomalies.length >= 2);
  assert.ok(anomalies.some((a) => a.index === 10 && a.type === 'volume_spike'));
  assert.ok(anomalies.some((a) => a.index === 10 && a.type === 'price_surge'));
});

test('analyzeMarketChart full pipeline + empty payload resilience', () => {
  const empty = DP.analyzeMarketChart(null);
  assert.strictEqual(empty.count, 0);
  assert.strictEqual(empty.anomalies.length, 0);

  const chart = DP.generateFallbackMarketChart('raydium', 30);
  const analysis = DP.analyzeMarketChart(chart, { days: 30 });
  assert.strictEqual(analysis.count, 31);
  assert.ok(analysis.endPrice > 0);
  assert.ok(analysis.anomalies.length >= 1);
  assert.ok(['ABOVE_SMA7', 'BELOW_SMA7'].includes(analysis.smaPosition));
});

test('enrichTokenMatrix and computeNarrativeRotation aggregate ecosystem shares', () => {
  const matrix = DP.enrichTokenMatrix(DP.FALLBACK_MARKETS);
  assert.strictEqual(matrix.length, DP.FALLBACK_MARKETS.length);
  assert.ok(matrix.every((m) => m.liquidityRatioPct > 0 && m.fdvMcapRatio >= 1));

  const rotation = DP.computeNarrativeRotation(DP.FALLBACK_MARKETS);
  assert.ok(rotation.length >= 5);
  const shareSum = rotation.reduce((acc, s) => acc + s.mcapSharePct, 0);
  assert.ok(Math.abs(shareSum - 100) < 0.01, `Mcap share sum was ${shareSum}`);
  assert.ok(rotation[0].mcapWeightedChange7d >= rotation[rotation.length - 1].mcapWeightedChange7d);
});

test('generateResearchInsights produces grounded EN and VI takeaways', () => {
  const matrix = DP.enrichTokenMatrix(DP.FALLBACK_MARKETS);
  const rotation = DP.computeNarrativeRotation(DP.FALLBACK_MARKETS);
  const chartAnalysis = DP.analyzeMarketChart(DP.generateFallbackMarketChart('solana', 30), { days: 30 });
  const insights = DP.generateResearchInsights({
    token: DP.findTokenById('solana'),
    days: 30,
    chartAnalysis,
    rotation,
    matrix
  });
  assert.ok(insights.en.length >= 4);
  assert.ok(insights.vi.length >= 4);
  assert.ok(insights.en[0].includes('SOL'));
  assert.ok(insights.vi[0].includes('SOL'));
});

test('SVG renderers output valid self-contained SVG markup', () => {
  const analysis = DP.analyzeMarketChart(DP.generateFallbackMarketChart('jupiter-exchange-solana', 30), { days: 30 });
  const dualSvg = DP.renderDualChartSVG(analysis, { symbol: 'JUP', days: 30 });
  assert.ok(dualSvg.startsWith('<svg ') && dualSvg.endsWith('</svg>'));
  assert.ok(dualSvg.includes('JUP • 30D Price'));

  const rotation = DP.computeNarrativeRotation(DP.FALLBACK_MARKETS);
  const secSvg = DP.renderSectorRotationSVG(rotation);
  assert.ok(secSvg.startsWith('<svg ') && secSvg.endsWith('</svg>'));
  assert.ok(secSvg.includes('DeFi / DEX'));
});

test('CSV, JSON, Markdown, and Embed HTML exporters format cleanly', () => {
  const token = DP.findTokenById('solana');
  const matrix = DP.enrichTokenMatrix(DP.FALLBACK_MARKETS);
  const rotation = DP.computeNarrativeRotation(DP.FALLBACK_MARKETS);
  const chartAnalysis = DP.analyzeMarketChart(DP.generateFallbackMarketChart('solana', 7), { days: 7 });
  const insights = DP.generateResearchInsights({ token, days: 7, chartAnalysis, rotation, matrix });

  const sCsv = DP.formatSeriesCSV(chartAnalysis.series, token);
  const sLines = sCsv.trim().split('\n');
  assert.strictEqual(sLines.length, 30);
  assert.ok(sLines[0].startsWith('symbol,timestamp_iso,price_usd'));

  const mCsv = DP.formatMatrixCSV(matrix);
  assert.strictEqual(mCsv.trim().split('\n').length, matrix.length + 1);

  const jsonStr = DP.buildResearchJSON({
    sourceMode: 'SNAPSHOT',
    token,
    days: 7,
    chartAnalysis,
    rotation,
    insights,
    matrix
  });
  const parsed = JSON.parse(jsonStr);
  assert.strictEqual(parsed.token.symbol, 'SOL');
  assert.strictEqual(parsed.tokenMatrixCount, matrix.length);

  const md = DP.buildMarkdownBriefing({ token, days: 7, chartAnalysis, rotation, insights });
  assert.ok(md.includes('# Solana (SOL) — 7D Solana Research Briefing'));
  assert.ok(md.includes('CoinGecko API'));

  const embed = DP.buildEmbedSnippet({
    token,
    days: 7,
    svgMarkup: DP.renderDualChartSVG(chartAnalysis, { symbol: 'SOL', days: 7 })
  });
  assert.ok(embed.includes('<figure') && embed.includes('<svg'));
});

test('Solana Pay URI builder & pure-JS QR SVG generation', () => {
  const usdtUri = DP.buildSolanaPayUri({
    asset: 'USDT',
    amount: 5,
    label: 'DataPulse',
    message: 'Research Tip'
  });
  assert.ok(usdtUri.startsWith(`solana:${DP.SOLANA_PAY_RECIPIENT}?amount=5&spl-token=${DP.USDT_SPL_MINT}`));

  const solUri = DP.buildSolanaPayUri({ asset: 'SOL', amount: 0.25 });
  assert.strictEqual(solUri, `solana:${DP.SOLANA_PAY_RECIPIENT}?amount=0.25`);

  assert.throws(() => DP.buildSolanaPayUri({ asset: 'USDT', amount: -1 }), /positive number/);
  assert.throws(() => DP.buildSolanaPayUri({ recipient: 'bad', asset: 'SOL', amount: 1 }), /Invalid Solana Pay/);

  const qrSvg = QR.toSVG(usdtUri, { margin: 2 });
  assert.ok(qrSvg.startsWith('<svg ') && qrSvg.includes('<rect'));
});

test('computeCorrelationAndBeta, heatmap SVG & X research thread generate grounded quant insights', () => {
  const corr = DP.computeCorrelationAndBeta({
    SOL: [100, 102, 104, 103, 106],
    JUP: [1.0, 1.04, 1.09, 1.07, 1.15],
    HEDGE: [2.0, 1.98, 1.95, 1.99, 1.94]
  }, 'SOL');
  assert.deepStrictEqual(corr.symbols, ['SOL', 'JUP', 'HEDGE']);
  assert.strictEqual(corr.matrix[0][0], 1);
  assert.ok(corr.matrix[0][1] > 0.5, 'JUP should positively correlate with SOL');
  assert.ok(corr.matrix[0][2] < 0, 'HEDGE should negatively correlate with SOL');
  const svg = DP.renderCorrelationHeatmapSVG(corr);
  assert.ok(svg.includes('<svg') && svg.includes('JUP') && svg.includes('HEDGE'));
  assert.ok(corr.volatilitiesBySymbol && corr.volatilitiesBySymbol.SOL >= 0);

  const rp = DP.computeRiskParityWeights(corr);
  assert.strictEqual(rp.weights.length, 3);
  const sumW = rp.weights.reduce((s, w) => s + w.weightPct, 0);
  assert.ok(Math.abs(sumW - 100) < 0.5, `Risk parity weights must sum ~100, got ${sumW}`);
  assert.ok(rp.weights[0].weightPct >= rp.weights[2].weightPct, 'Lower volatility assets should carry higher inverse-vol weight');

  const thread = DP.buildXResearchThread({
    token: DP.findTokenById('jupiter-exchange-solana'),
    days: 30,
    chartAnalysis: DP.analyzeMarketChart(DP.generateFallbackMarketChart('jupiter-exchange-solana', 30), { days: 30 }),
    alphaRow: corr.alphaLeaderboard.find((r) => r.symbol === 'JUP'),
    dexReserveUsd: 14500000
  });
  assert.ok(thread.includes('1/4') && thread.includes('4/4') && thread.includes('Beta to SOL'));

  const raceSvg = DP.renderNormalizedRaceSVG({ SOL: [100, 102, 104, 103, 106], JUP: [1.0, 1.04, 1.09, 1.07, 1.15] });
  assert.ok(raceSvg.includes('<svg') && raceSvg.includes('BASE-100') && raceSvg.includes('SOL') && raceSvg.includes('JUP'));

  const bt = DP.computePortfolioBacktest({ SOL: [100, 102, 104, 103, 106], JUP: [1.0, 1.04, 1.09, 1.07, 1.15] }, rp, 1000);
  assert.strictEqual(bt.strategies.length, 3);
  assert.ok(bt.strategies.every((s) => s.finalUsd > 1000 && s.sharpeRatio > 0));
  assert.ok(bt.winner);

  const macro = DP.parseGlobalMacro({ data: { total_market_cap: { usd: 3500000000000 }, total_volume: { usd: 120000000000 }, market_cap_percentage: { btc: 55.2, eth: 13.1, sol: 3.8 }, market_cap_change_percentage_24h_usd: 2.5 } });
  assert.strictEqual(macro.isLive, true);
  assert.strictEqual(macro.solDominancePct, 3.8);
  const scatter = DP.renderRiskReturnScatterSVG(corr);
  assert.ok(scatter.includes('<svg') && scatter.includes('EFFICIENT FRONTIER') && scatter.includes('SOL'));
});

test('index.html has zero external CDN scripts/stylesheets and loads local modules', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert.ok(!/<script[^>]+src=["']https?:\/\//i.test(html), 'Found external CDN script in index.html');
  assert.ok(!/<link[^>]+href=["']https?:\/\/[^>]+stylesheet/i.test(html), 'Found external CDN stylesheet in index.html');
  assert.ok(html.includes('./qr.js'));
  assert.ok(html.includes('./analytics.js'));
  assert.ok(html.includes('./app.js'));
  assert.ok(html.includes('./style.css'));
});

let passed = 0;
let failed = 0;
for (const t of tests) {
  try {
    t.fn();
    console.log(`PASS: ${t.name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${t.name}\n  ${err && err.stack ? err.stack : err}`);
    failed++;
  }
}

console.log(`\nSummary: ${passed}/${tests.length} tests passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
