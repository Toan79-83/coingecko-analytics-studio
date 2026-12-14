(function () {
  'use strict';

  const DP = window.DataPulseAnalytics;
  const DEFAULT_COIN_ID = 'solana';
  const LS_KEY_CG = 'dp_cg_api_key';
  const chartCache = new Map();

  const state = {
    lang: 'en',
    days: 30,
    activeToken: DP.findTokenById(DEFAULT_COIN_ID),
    sourceMode: 'SNAPSHOT',
    marketsRaw: DP.FALLBACK_MARKETS,
    matrix: [],
    rotation: [],
    corrResult: null,
    riskParity: null,
    corrLiveCount: 0,
    corrTotalCount: 0,
    activeDexReserveUsd: null,
    chartAnalysis: null,
    insights: { en: [], vi: [] },
    sectorFilter: 'ALL',
    sortField: 'marketCapUsd',
    payAsset: 'USDT',
    payAmount: 5
  };

  const I18N = {
    en: {
      subtitle: 'Solana Analytics & Token Intelligence Studio',
      backStudio: '← Studio Hub',
      connectWallet: 'Connect Wallet',
      settingsBtn: 'API Settings',
      payBtn: 'Solana Pay / Tip',
      trackBadge: 'Long Tail Hackathon • Analytics, Data & Media with CoinGecko Data',
      heroTitle: 'Solana Market Intelligence, Narrative Rotation & Anomaly Radar',
      heroDesc: 'Analyze historical price & volume series from CoinGecko market_chart, detect Z-score anomalies, track Solana sector rotation, and export ready-to-publish SVG embeds, CSV, JSON & Markdown briefings.',
      analyzeBtn: 'Analyze Token',
      quickTokens: 'Quick tokens:',
      activeTokenBox: 'Active Asset & Data Feed',
      walletDisconnected: 'Wallet Optional',
      timeframeLabel: 'Chart Window:',
      refreshLive: 'Refresh Live ↻',
      kpiPrice: 'Current Price / Sector',
      kpiReturn: 'Period Return & SMA-7',
      kpiRisk: 'Max Drawdown & Volatility',
      kpiLiquidity: '24h Volume / Mcap Turnover',
      chartHint: 'Hover over the chart to inspect exact timestamp, price, SMA-7, and 24h volume.',
      btnSvg: 'Download SVG',
      btnPng: 'Download PNG',
      btnEmbed: 'Copy Embed HTML',
      btnCsv: 'Series CSV',
      mediaKitLabel: 'Research & Media Kit:',
      btnMatrixCsv: 'Export Ecosystem CSV',
      btnJson: 'Export JSON Report',
      btnMd: 'Copy Markdown Briefing',
      btnThread: 'Copy X Research Thread',
      corrHeading: 'Pearson Correlation Matrix & Relative Alpha vs SOL',
      corrSub: 'Quantifies independent alpha vs SOL beta and inspects live CoinGecko Onchain DEX pool depth.',
      insightsHeading: 'What the Numbers Mean (Auto Insights)',
      anomalyHeading: 'Z-Score Anomaly Radar',
      narrativeHeading: 'Solana Narrative Rotation (7D Mcap-Weighted Sector Flow)',
      narrativeSub: 'Tracks which Solana sectors are gaining capital share and liquidity velocity.',
      matrixHeading: 'Solana Ecosystem Intelligence Matrix',
      matrixSub: 'Filter by sector or sort metrics. Click any row to load its full historical chart & anomaly breakdown.',
      thToken: 'Token',
      thSector: 'Sector',
      thPrice: 'Price',
      th24h: '24h',
      th7d: '7D',
      thMcap: 'Market Cap',
      thVol: '24h Volume',
      thTurnover: 'Turnover',
      thFdv: 'FDV/Mcap',
      thAction: 'Inspect',
      settingsTitle: 'CoinGecko API Configuration',
      settingsDesc: 'Optional Demo/Analyst key is stored strictly in your browser localStorage and sent via x-cg-demo-api-key. Leave blank to use public endpoints + snapshot fallback.',
      cgKeyLabel: 'CoinGecko Demo API Key (optional)',
      saveBtn: 'Save & Reload Live Data',
      payDesc: 'Scan with Phantom / Solflare or open the Solana Pay URI directly (supports USDT SPL & native SOL).'
    },
    vi: {
      subtitle: 'Studio Phân Tích Dữ Liệu & Token Solana',
      backStudio: '← Trung Tâm Studio',
      connectWallet: 'Kết Nối Ví',
      settingsBtn: 'Cài Đặt API',
      payBtn: 'Solana Pay / Tip',
      trackBadge: 'Long Tail Hackathon • Analytics, Data & Media với CoinGecko Data',
      heroTitle: 'Phân Tích Thị Trường Solana, Luân Chuyển Nhóm Ngành & Radar Bất Thường',
      heroDesc: 'Phân tích lịch sử giá & khối lượng từ CoinGecko market_chart, phát hiện đột biến Z-score, theo dõi luân chuyển dòng tiền theo nhóm ngành Solana và xuất SVG nhúng, CSV, JSON, Markdown.',
      analyzeBtn: 'Phân Tích',
      quickTokens: 'Token nhanh:',
      activeTokenBox: 'Tài Sản Đang Xem & Nguồn Dữ Liệu',
      walletDisconnected: 'Ví Tùy Chọn',
      timeframeLabel: 'Khung Thời Gian:',
      refreshLive: 'Làm Mới Live ↻',
      kpiPrice: 'Giá Hiện Tại / Nhóm Ngành',
      kpiReturn: 'Lợi Nhuận Kỳ & Vị Thế SMA-7',
      kpiRisk: 'Max Drawdown & Biến Động',
      kpiLiquidity: 'Volume 24h / Vòng Quay Vốn Hóa',
      chartHint: 'Di chuột lên biểu đồ để xem chi tiết ngày, giá, SMA-7 và khối lượng 24h.',
      btnSvg: 'Tải SVG',
      btnPng: 'Tải PNG (1760×760)',
      btnEmbed: 'Chép Mã Nhúng HTML',
      btnCsv: 'Xuất Series CSV',
      mediaKitLabel: 'Bộ Xuất Báo Cáo & Media:',
      btnMatrixCsv: 'Xuất CSV Toàn Hệ Solana',
      btnJson: 'Xuất Báo Cáo JSON',
      btnMd: 'Chép Markdown Briefing',
      insightsHeading: 'Ý Nghĩa Số Liệu (Nhận Định Tự Động)',
      anomalyHeading: 'Radar Bất Thường (Z-Score)',
      narrativeHeading: 'Luân Chuyển Dòng Tiền Solana (Trọng Số Vốn Hóa 7 Ngày)',
      narrativeSub: 'Theo dõi nhóm ngành Solana nào đang hút vốn và có vòng quay thanh khoản cao nhất.',
      matrixHeading: 'Bảng Chỉ Số So Sánh Hệ Sinh Thái Solana',
      matrixSub: 'Lọc theo nhóm ngành hoặc sắp xếp chỉ số. Bấm vào bất kỳ dòng nào để nạp biểu đồ lịch sử & radar bất thường.',
      thToken: 'Token',
      thSector: 'Nhóm Ngành',
      thPrice: 'Giá USD',
      th24h: '24h',
      th7d: '7 ngày',
      thMcap: 'Vốn Hóa',
      thVol: 'Volume 24h',
      thTurnover: 'Vòng Quay',
      thFdv: 'FDV/Mcap',
      thAction: 'Xem',
      settingsTitle: 'Cấu Hình CoinGecko API',
      settingsDesc: 'Khóa Demo/Analyst (tùy chọn) chỉ lưu trong localStorage trình duyệt và gửi qua header x-cg-demo-api-key. Để trống để dùng endpoint công khai + snapshot dự phòng.',
      cgKeyLabel: 'CoinGecko Demo API Key (tùy chọn)',
      saveBtn: 'Lưu & Tải Lại Dữ Liệu Live',
      payDesc: 'Quét bằng Phantom / Solflare hoặc mở trực tiếp liên kết Solana Pay (hỗ trợ USDT SPL & SOL).'
    }
  };

  function getCgHeaders() {
    const key = (localStorage.getItem(LS_KEY_CG) || '').trim();
    return key ? { 'x-cg-demo-api-key': key } : {};
  }

  function formatUsd(val) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return 'N/A';
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
    if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
    if (val >= 1000) return `$${Math.round(val).toLocaleString('en-US')}`;
    if (val >= 1) return `$${val.toFixed(2)}`;
    if (val >= 0.001) return `$${val.toFixed(4)}`;
    return `$${val.toFixed(7)}`;
  }

  function formatPct(val) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return 'N/A';
    const sign = val >= 0 ? '+' : '';
    return `${sign}${val.toFixed(2)}%`;
  }

  function setStatus(msg) {
    const el = document.getElementById('statusLine');
    if (el) el.textContent = msg || '';
  }

  function updateSourceBadge(mode) {
    state.sourceMode = mode;
    const badge = document.getElementById('sourceBadge');
    if (!badge) return;
    badge.classList.remove('ok', 'warn');
    if (mode === 'LIVE_API') {
      badge.textContent = 'LIVE API';
      badge.classList.add('ok');
    } else {
      badge.textContent = 'SNAPSHOT FALLBACK';
      badge.classList.add('warn');
    }
  }

  function applyI18n() {
    const dict = I18N[state.lang] || I18N.en;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    renderInsights();
  }

  function downloadBlob(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setStatus(okMsg);
        return;
      }
    } catch (_) {
      // Fall through to legacy copy
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    setStatus(okMsg);
  }

  async function fetchEcosystemMarkets() {
    const url =
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=25&page=1&price_change_percentage=24h,7d';
    try {
      const res = await fetch(url, { headers: getCgHeaders() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) throw new Error('Empty markets payload');
      state.marketsRaw = data;
      updateSourceBadge('LIVE_API');
    } catch (_) {
      state.marketsRaw = DP.FALLBACK_MARKETS;
      updateSourceBadge('SNAPSHOT');
    }

    state.matrix = DP.enrichTokenMatrix(state.marketsRaw);
    state.rotation = DP.computeNarrativeRotation(state.marketsRaw);
    populateSectorFilter();
    renderNarrativeSection();
    renderMatrixTable();
  }

  async function resolveTokenTarget(query) {
    const clean = String(query || '').trim();
    if (!clean) return DP.findTokenById(DEFAULT_COIN_ID);

    // 1. Direct match in local registry by CoinGecko ID or symbol
    const byId = DP.findTokenById(clean.toLowerCase());
    if (byId) return byId;

    const bySymbol = Object.values(DP.TOKEN_REGISTRY).find(
      (t) => t.symbol.toLowerCase() === clean.toLowerCase()
    );
    if (bySymbol) return bySymbol;

    // 2. Check loaded matrix
    const inMatrix = state.matrix.find(
      (m) => m.id.toLowerCase() === clean.toLowerCase() || m.symbol.toLowerCase() === clean.toLowerCase()
    );
    if (inMatrix) {
      return {
        id: inMatrix.id,
        symbol: inMatrix.symbol,
        name: inMatrix.name,
        sector: inMatrix.sector,
        mint: inMatrix.mint
      };
    }

    // 3. Solana SPL Mint lookup
    if (DP.isValidSolanaAddress(clean)) {
      const knownMint = DP.findTokenByMint(clean);
      if (knownMint) return knownMint;

      setStatus(state.lang === 'vi' ? 'Đang tra cứu hợp đồng SPL trên CoinGecko...' : 'Looking up Solana contract on CoinGecko...');
      const url = `https://api.coingecko.com/api/v3/coins/solana/contract/${encodeURIComponent(clean)}`;
      const res = await fetch(url, { headers: getCgHeaders() });
      if (!res.ok) {
        throw new Error(
          state.lang === 'vi'
            ? `Không tìm thấy token mint trên CoinGecko (HTTP ${res.status}).`
            : `Token mint not indexed or rate-limited on CoinGecko (HTTP ${res.status}).`
        );
      }
      const raw = await res.json();
      const parsed = DP.parseCoinGeckoContract(raw);
      if (!parsed.found || !parsed.id) {
        throw new Error('Could not resolve CoinGecko coin ID for this mint.');
      }
      return {
        id: parsed.id,
        symbol: parsed.symbol,
        name: parsed.name,
        sector: parsed.sector,
        mint: clean
      };
    }

    // 4. Fallback: treat input as raw CoinGecko coin ID slug
    return {
      id: clean.toLowerCase(),
      symbol: clean.toUpperCase().slice(0, 8),
      name: clean,
      sector: DP.classifySector({ id: clean }),
      mint: null
    };
  }

  async function fetchMarketChartCached(coinId, days) {
    const key = `${coinId}:${days}`;
    const cached = chartCache.get(key);
    if (cached && (Date.now() - cached.ts) < 5 * 60 * 1000) {
      return { raw: cached.raw, isLive: cached.isLive };
    }
    const url = `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(coinId)}/market_chart?vs_currency=usd&days=${days}`;
    try {
      const res = await fetch(url, { headers: getCgHeaders() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json || !Array.isArray(json.prices) || json.prices.length < 2) {
        throw new Error('Insufficient market_chart points');
      }
      chartCache.set(key, { raw: json, isLive: true, ts: Date.now() });
      return { raw: json, isLive: true };
    } catch (_) {
      const fallback = DP.generateFallbackMarketChart(coinId, days);
      chartCache.set(key, { raw: fallback, isLive: false, ts: Date.now() });
      return { raw: fallback, isLive: false };
    }
  }

  async function loadTokenAnalytics(tokenObj) {
    if (!tokenObj || !tokenObj.id) return;
    state.activeToken = tokenObj;

    document.querySelectorAll('.chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.coinId === tokenObj.id);
    });

    const mainFetch = await fetchMarketChartCached(tokenObj.id, state.days);
    const rawChart = mainFetch.raw;
    const chartMode = mainFetch.isLive ? 'LIVE_API' : 'SNAPSHOT';
    if (mainFetch.isLive) {
      setStatus(
        state.lang === 'vi'
          ? `Đã nạp dữ liệu live CoinGecko cho ${tokenObj.name} (${tokenObj.symbol}) khung ${state.days}D.`
          : `Loaded live CoinGecko market_chart for ${tokenObj.name} (${tokenObj.symbol}) [${state.days}D].`
      );
    } else {
      setStatus(
        state.lang === 'vi'
          ? `Đang dùng snapshot dự phòng (${DP.FALLBACK_SNAPSHOT_TIMESTAMP}) do giới hạn mạng/rate-limit CoinGecko.`
          : `Using offline snapshot (${DP.FALLBACK_SNAPSHOT_TIMESTAMP}) due to CoinGecko rate-limit or offline mode.`
      );
    }

    updateSourceBadge(chartMode);
    state.chartAnalysis = DP.analyzeMarketChart(rawChart, { days: state.days });
    state.insights = DP.generateResearchInsights({
      token: tokenObj,
      days: state.days,
      chartAnalysis: state.chartAnalysis,
      rotation: state.rotation,
      matrix: state.matrix
    });

    // Compute Cross-Token Pearson Correlation & Alpha vs SOL using cached live /market_chart series
    const benchIds = ['solana', 'jupiter-exchange-solana', 'raydium', 'pyth-network', 'dogwifcoin'];
    if (!benchIds.includes(tokenObj.id)) benchIds.push(tokenObj.id);
    const benchResults = await Promise.all(
      benchIds.map(async (cid) => {
        const fetched = cid === tokenObj.id ? mainFetch : await fetchMarketChartCached(cid, state.days);
        return { cid, fetched };
      })
    );
    const seriesBySymbol = {};
    let liveBench = 0;
    benchResults.forEach(({ cid, fetched }) => {
      const tokMeta = DP.findTokenById(cid) || (cid === tokenObj.id ? tokenObj : { symbol: cid.toUpperCase().slice(0, 6) });
      if (fetched.isLive) liveBench += 1;
      const parsed = DP.parseMarketChart(fetched.raw);
      seriesBySymbol[tokMeta.symbol] = parsed.map((p) => p.price);
    });
    state.corrLiveCount = liveBench;
    state.corrTotalCount = benchResults.length;
    state.corrSeriesBySymbol = seriesBySymbol;
    state.corrResult = DP.computeCorrelationAndBeta(seriesBySymbol, 'SOL');
    state.riskParity = DP.computeRiskParityWeights(state.corrResult);
    state.backtestResult = DP.computePortfolioBacktest(seriesBySymbol, state.riskParity, 1000);

    state.activeDexReserveUsd = null;
    if (tokenObj.mint) {
      try {
        const pRes = await fetch(`https://api.geckoterminal.com/api/v2/networks/solana/tokens/${encodeURIComponent(tokenObj.mint)}/pools?page=1`);
        if (pRes.ok) {
          const pJson = await pRes.json();
          const pools = Array.isArray(pJson.data) ? pJson.data.slice(0, 5) : [];
          state.activeDexReserveUsd = pools.reduce((sum, p) => sum + Number(p?.attributes?.reserve_in_usd || 0), 0);
        }
      } catch (_) {
        state.activeDexReserveUsd = null;
      }
    }

    renderAllTokenViews();
    renderCorrelationSection();
  }

  function renderAllTokenViews() {
    const t = state.activeToken;
    const a = state.chartAnalysis;
    if (!t || !a) return;

    // Active token summary box
    const summaryEl = document.getElementById('activeAssetSummary');
    if (summaryEl) {
      summaryEl.innerHTML = `<strong>${t.name} (${t.symbol})</strong> • ${t.sector}${t.mint ? ` • Mint: <code>${t.mint.slice(0, 6)}...${t.mint.slice(-4)}</code>` : ''}`;
    }

    // KPI Cards
    document.getElementById('kpiPriceVal').textContent = formatUsd(a.endPrice);
    document.getElementById('kpiPriceSub').textContent = `${t.symbol} • ${t.sector}`;

    const retEl = document.getElementById('kpiReturnVal');
    retEl.textContent = formatPct(a.totalReturnPct);
    retEl.className = a.totalReturnPct >= 0 ? 'pos' : 'neg';
    document.getElementById('kpiReturnSub').textContent =
      a.smaPosition === 'ABOVE_SMA7' ? 'Trend: Above SMA-7 (Bullish)' : 'Trend: Below SMA-7 (Cautious)';

    document.getElementById('kpiRiskVal').textContent = `-${a.maxDrawdownPct.toFixed(2)}% DD`;
    document.getElementById('kpiRiskSub').textContent = `Ann. Vol: ${a.annualizedVolatilityPct.toFixed(1)}% • Score: ${a.returnToVolatility.toFixed(2)}`;

    document.getElementById('kpiLiquidityVal').textContent = formatUsd(a.latestVolume);
    document.getElementById('kpiLiquiditySub').textContent = `Turnover: ${a.liquidityRatioPct.toFixed(2)}% of Mcap`;

    document.getElementById('chartTitle').textContent = `${t.symbol} • ${state.days}D Price, SMA-7 & Volume Intelligence`;

    // Render Interactive Dual Chart SVG
    const svgMarkup = DP.renderDualChartSVG(a, {
      symbol: t.symbol,
      days: state.days,
      width: 880,
      height: 380
    });
    const chartBox = document.getElementById('dualChartContainer');
    chartBox.innerHTML = svgMarkup;
    bindChartHover(chartBox, a);

    // Anomalies
    const anomalyBadge = document.getElementById('anomalyCountBadge');
    anomalyBadge.textContent = String(a.anomalies.length);
    anomalyBadge.className = `status-pill ${a.anomalies.length > 0 ? 'warn' : 'ok'}`;

    const anomalyList = document.getElementById('anomalyList');
    anomalyList.innerHTML = '';
    if (a.anomalies.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = state.lang === 'vi'
        ? 'Không phát hiện đột biến vượt ngưỡng Z-score.'
        : 'No Z-score anomalies detected in this window.';
      anomalyList.appendChild(li);
    } else {
      a.anomalies.slice(0, 6).forEach((anom) => {
        const li = document.createElement('li');
        if (anom.type === 'price_drop') li.className = 'drop';
        const left = document.createElement('span');
        left.textContent = `${anom.dateLabel} • ${anom.type.replace('_', ' ').toUpperCase()}`;
        const right = document.createElement('strong');
        right.textContent = anom.magnitudeLabel;
        li.append(left, right);
        anomalyList.appendChild(li);
      });
    }

    renderInsights();
    renderMatrixTable();
  }

  function renderInsights() {
    const list = document.getElementById('insightsList');
    if (!list) return;
    list.innerHTML = '';
    const bullets = state.lang === 'vi' ? state.insights.vi : state.insights.en;
    (bullets || []).forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
  }

  function bindChartHover(container, analysis) {
    const svg = container.querySelector('svg');
    const tooltip = document.getElementById('chartTooltip');
    if (!svg || !tooltip || !analysis || analysis.series.length < 2) return;

    const width = 880;
    const padL = 68;
    const padR = 24;
    const plotW = width - padL - padR;

    svg.addEventListener('mousemove', (ev) => {
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0) return;
      const svgX = ((ev.clientX - rect.left) / rect.width) * width;
      const frac = Math.min(1, Math.max(0, (svgX - padL) / plotW));
      const idx = Math.round(frac * (analysis.series.length - 1));
      const pt = analysis.series[idx];
      if (!pt) return;
      const smaVal = analysis.sma7[idx];

      tooltip.hidden = false;
      tooltip.innerHTML =
        `<strong>${pt.dateLabel}</strong> (${pt.dateIso.slice(0, 10)})<br/>` +
        `Price: <strong>${formatUsd(pt.price)}</strong><br/>` +
        `SMA-7: ${smaVal !== null && smaVal !== undefined ? formatUsd(smaVal) : '—'}<br/>` +
        `24h Vol: ${formatUsd(pt.volume)}` +
        (pt.stepReturnPct !== null ? `<br/>Step: <span class="${pt.stepReturnPct >= 0 ? 'pos' : 'neg'}">${formatPct(pt.stepReturnPct)}</span>` : '');
    });

    svg.addEventListener('mouseleave', () => {
      tooltip.hidden = true;
    });
  }

  function renderCorrelationSection() {
    const heatWrap = document.getElementById('correlationHeatmapWrap');
    const alphaWrap = document.getElementById('alphaLeaderboardWrap');
    const dexLine = document.getElementById('dexPoolSummaryLine');
    if (!heatWrap || !alphaWrap || !state.corrResult) return;

    heatWrap.innerHTML = DP.renderCorrelationHeatmapSVG(state.corrResult);
    alphaWrap.innerHTML = '';
    (state.corrResult.alphaLeaderboard || []).forEach((row) => {
      const div = document.createElement('div');
      div.className = 'alpha-row';
      const left = document.createElement('div');
      left.innerHTML = `<strong>${row.symbol}</strong><small>Beta: ${row.betaToBenchmark} • r(SOL): ${row.corrToBenchmark} • ${row.regime}</small>`;
      const right = document.createElement('strong');
      right.className = row.alphaPct >= 0 ? 'pos' : 'neg';
      right.textContent = `${row.alphaPct >= 0 ? '+' : ''}${row.alphaPct.toFixed(2)}% Alpha`;
      div.append(left, right);
      alphaWrap.appendChild(div);
    });
    if (dexLine) {
      dexLine.textContent = state.activeDexReserveUsd !== null
        ? `Active Token Onchain DEX Reserve (CoinGecko/GeckoTerminal): ${formatUsd(state.activeDexReserveUsd)} • Benchmark: SOL`
        : 'Quantifies independent alpha vs SOL beta across Solana ecosystem benchmarks.';
    }

    const corrBadge = document.getElementById('corrSourceBadge');
    if (corrBadge) {
      const liveN = state.corrLiveCount || 0;
      const totN = state.corrTotalCount || 0;
      if (liveN === totN && totN > 0) {
        corrBadge.textContent = `LIVE COINGECKO (${liveN}/${totN})`;
        corrBadge.className = 'badge badge-live';
      } else if (liveN > 0) {
        corrBadge.textContent = `MIXED LIVE/FALLBACK (${liveN}/${totN})`;
        corrBadge.className = 'badge';
      } else {
        corrBadge.textContent = 'SNAPSHOT FALLBACK';
        corrBadge.className = 'badge badge-fallback';
      }
    }

    if (state.riskParity && Array.isArray(state.riskParity.weights) && state.riskParity.weights.length) {
      const rpCard = document.createElement('div');
      rpCard.className = 'risk-parity-card';
      const head = document.createElement('div');
      head.className = 'risk-parity-head';
      head.innerHTML = `<span>Inverse-Volatility Risk-Parity Allocation</span><span>Weighted Ann. Vol: ${state.riskParity.avgWeightedVolPct}%</span>`;
      const pills = document.createElement('div');
      pills.className = 'risk-parity-pills';
      state.riskParity.weights.forEach((w) => {
        const pill = document.createElement('span');
        pill.className = 'rp-pill';
        pill.innerHTML = `<strong>${w.symbol}</strong> ${w.weightPct}% <small>(Vol ${w.volatilityPct}%)</small>`;
        pills.appendChild(pill);
      });
      rpCard.append(head, pills);
      alphaWrap.appendChild(rpCard);
    }

    const raceWrap = document.getElementById('raceChartWrap');
    const btGrid = document.getElementById('backtestGrid');
    const btBadge = document.getElementById('backtestWinnerBadge');
    if (raceWrap && state.corrSeriesBySymbol) {
      raceWrap.innerHTML = DP.renderNormalizedRaceSVG(state.corrSeriesBySymbol, { width: 640, height: 290 });
    }
    if (btGrid && state.backtestResult && Array.isArray(state.backtestResult.strategies)) {
      btGrid.innerHTML = '';
      if (btBadge && state.backtestResult.winner) {
        btBadge.textContent = `BEST SHARPE: ${state.backtestResult.winner.toUpperCase()}`;
      }
      state.backtestResult.strategies.forEach((st) => {
        const card = document.createElement('div');
        card.className = `bt-card${st.name === state.backtestResult.winner ? ' winner' : ''}`;
        const cls = st.returnPct >= 0 ? 'pos' : 'neg';
        card.innerHTML =
          `<div><strong>${st.name}</strong><small>Max DD: -${st.maxDrawdownPct}% • Ann. Vol: ${st.annualizedVolPct}% • Return/Vol: ${st.sharpeRatio}</small></div>` +
          `<div style="text-align:right"><strong class="${cls}">$${st.finalUsd.toLocaleString('en-US')}</strong><small class="${cls}">${st.returnPct >= 0 ? '+' : ''}${st.returnPct}% ($1,000 base)</small></div>`;
        btGrid.appendChild(card);
      });
    }
    const scatterWrap = document.getElementById('riskReturnScatterWrap');
    if (scatterWrap && typeof DP.renderRiskReturnScatterSVG === 'function') {
      scatterWrap.innerHTML = DP.renderRiskReturnScatterSVG(state.corrResult, { width: 1120, height: 240 });
    }
  }

  function renderNarrativeSection() {
    const svgWrap = document.getElementById('sectorRotationSvg');
    const cardsWrap = document.getElementById('sectorCards');
    if (!svgWrap || !cardsWrap) return;

    svgWrap.innerHTML = DP.renderSectorRotationSVG(state.rotation, { width: 640 });
    cardsWrap.innerHTML = '';

    state.rotation.forEach((sec) => {
      const card = document.createElement('div');
      card.className = 'sector-card';
      const cls = sec.mcapWeightedChange7d >= 0 ? 'pos' : 'neg';
      card.innerHTML =
        `<div class="sector-card-head">` +
        `<span>${sec.sector}</span>` +
        `<span class="${cls}">${formatPct(sec.mcapWeightedChange7d)}</span>` +
        `</div>` +
        `<div class="sector-card-meta">` +
        `<span>Share: ${sec.mcapSharePct.toFixed(1)}% • Leader: <strong>${sec.leaderSymbol}</strong></span>` +
        `<span>${sec.rotationSignal}</span>` +
        `</div>`;
      cardsWrap.appendChild(card);
    });
  }

  function populateSectorFilter() {
    const sel = document.getElementById('sectorFilterSelect');
    if (!sel) return;
    const prev = state.sectorFilter;
    sel.innerHTML = '<option value="ALL">All Sectors</option>';
    const seen = new Set(state.matrix.map((m) => m.sector));
    Array.from(seen).forEach((sec) => {
      const opt = document.createElement('option');
      opt.value = sec;
      opt.textContent = sec;
      sel.appendChild(opt);
    });
    sel.value = seen.has(prev) ? prev : 'ALL';
  }

  function renderMatrixTable() {
    const tbody = document.getElementById('matrixTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    let rows = [...state.matrix];
    if (state.sectorFilter !== 'ALL') {
      rows = rows.filter((r) => r.sector === state.sectorFilter);
    }

    const field = state.sortField || 'marketCapUsd';
    rows.sort((a, b) => (Number(b[field]) || 0) - (Number(a[field]) || 0));

    rows.forEach((row, idx) => {
      const tr = document.createElement('tr');
      if (state.activeToken && state.activeToken.id === row.id) {
        tr.classList.add('selected');
      }

      const c24Cls = row.change24hPct >= 0 ? 'pos' : 'neg';
      const c7Cls = row.change7dPct >= 0 ? 'pos' : 'neg';

      tr.innerHTML =
        `<td>${row.rank || idx + 1}</td>` +
        `<td><strong>${row.symbol}</strong> <span class="kpi-sub">${row.name}</span></td>` +
        `<td>${row.sector}</td>` +
        `<td>${formatUsd(row.priceUsd)}</td>` +
        `<td class="${c24Cls}">${formatPct(row.change24hPct)}</td>` +
        `<td class="${c7Cls}">${formatPct(row.change7dPct)}</td>` +
        `<td>${formatUsd(row.marketCapUsd)}</td>` +
        `<td>${formatUsd(row.volume24hUsd)}</td>` +
        `<td>${row.liquidityRatioPct.toFixed(1)}%</td>` +
        `<td>${row.fdvMcapRatio.toFixed(2)}x</td>`;

      const tdAct = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-outline btn-xs';
      btn.textContent = state.lang === 'vi' ? 'Phân tích' : 'Inspect';
      tdAct.appendChild(btn);
      tr.appendChild(tdAct);

      tr.addEventListener('click', async () => {
        await loadTokenAnalytics({
          id: row.id,
          symbol: row.symbol,
          name: row.name,
          sector: row.sector,
          mint: row.mint
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      tbody.appendChild(tr);
    });
  }

  function refreshPayModal() {
    const amount = Math.max(0.01, Number(document.getElementById('payAmountInput').value) || 5);
    state.payAmount = amount;
    const uri = DP.buildSolanaPayUri({
      recipient: DP.SOLANA_PAY_RECIPIENT,
      asset: state.payAsset,
      amount,
      label: 'DataPulse Solana Analytics',
      message: 'Support Long Tail Analytics Studio'
    });

    document.getElementById('openSolanaPayLink').href = uri;
    document.getElementById('payUriPreview').textContent = uri;
    if (window.QRCodeSVG) {
      document.getElementById('payQrFrame').innerHTML = window.QRCodeSVG.toSVG(uri, { margin: 2 });
    }
  }

  function wireEvents() {
    document.getElementById('langToggleBtn').addEventListener('click', () => {
      state.lang = state.lang === 'en' ? 'vi' : 'en';
      applyI18n();
    });

    document.getElementById('lookupForm').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const val = document.getElementById('tokenSearchInput').value.trim();
      try {
        const target = await resolveTokenTarget(val);
        await loadTokenAnalytics(target);
      } catch (err) {
        setStatus(err.message);
      }
    });

    document.querySelectorAll('.chip[data-coin-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const token = DP.findTokenById(btn.dataset.coinId);
        if (token) {
          document.getElementById('tokenSearchInput').value = token.id;
          await loadTokenAnalytics(token);
        }
      });
    });

    document.querySelectorAll('.tf-btn[data-days]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        state.days = Number(btn.dataset.days) || 30;
        document.querySelectorAll('.tf-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        await loadTokenAnalytics(state.activeToken);
      });
    });

    document.getElementById('refreshAllBtn').addEventListener('click', async () => {
      await fetchEcosystemMarkets();
      await loadTokenAnalytics(state.activeToken);
    });

    document.getElementById('sectorFilterSelect').addEventListener('change', (ev) => {
      state.sectorFilter = ev.target.value;
      renderMatrixTable();
    });

    document.getElementById('sortFieldSelect').addEventListener('change', (ev) => {
      state.sortField = ev.target.value;
      renderMatrixTable();
    });

    // Media & Research Exports
    document.getElementById('downloadSvgBtn').addEventListener('click', () => {
      if (!state.chartAnalysis) return;
      const svg = DP.renderDualChartSVG(state.chartAnalysis, {
        symbol: state.activeToken.symbol,
        days: state.days
      });
      downloadBlob(`${state.activeToken.symbol.toLowerCase()}-${state.days}d-datapulse.svg`, svg, 'image/svg+xml');
      setStatus(`Downloaded ${state.activeToken.symbol} SVG chart.`);
    });

    const pngBtn = document.getElementById('downloadPngBtn');
    if (pngBtn) {
      pngBtn.addEventListener('click', () => {
        if (!state.chartAnalysis) return;
        const svg = DP.renderDualChartSVG(state.chartAnalysis, {
          symbol: state.activeToken.symbol,
          days: state.days
        });
        const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 1760;
          canvas.height = 900;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#070b14';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          // Publication header & KPI strip for media sharing
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, canvas.width, 96);
          ctx.fillStyle = '#14f195';
          ctx.font = 'bold 20px system-ui, sans-serif';
          ctx.fillText('COINGECKO × DATAPULSE • SOLANA INTELLIGENCE', 36, 38);
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 28px system-ui, sans-serif';
          const a = state.chartAnalysis;
          ctx.fillText(
            `${state.activeToken.name} (${state.activeToken.symbol}) • ${state.days}D  |  ${formatUsd(a.endPrice)}  |  Return: ${formatPct(a.totalReturnPct)}  |  Max DD: -${a.maxDrawdownPct.toFixed(2)}%`,
            36,
            76
          );
          ctx.drawImage(img, 0, 102, 1760, 760);
          ctx.fillStyle = '#64748b';
          ctx.font = '16px system-ui, sans-serif';
          ctx.fillText('Powered by CoinGecko API v3 • solana-digital-studio-vn.netlify.app/coingecko-analytics-studio/', 36, 882);
          URL.revokeObjectURL(url);
          canvas.toBlob((blob) => {
            if (!blob) return;
            const dlUrl = URL.createObjectURL(blob);
            const aEl = document.createElement('a');
            aEl.href = dlUrl;
            aEl.download = `${state.activeToken.symbol.toLowerCase()}-${state.days}d-datapulse-card.png`;
            document.body.appendChild(aEl);
            aEl.click();
            aEl.remove();
            setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
            setStatus(`Exported publication-ready ${state.activeToken.symbol} PNG card (1760x900).`);
          }, 'image/png');
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          setStatus('PNG export failed in this browser; please use Download SVG.');
        };
        img.src = url;
      });
    }

    document.getElementById('copyEmbedBtn').addEventListener('click', () => {
      if (!state.chartAnalysis) return;
      const svg = DP.renderDualChartSVG(state.chartAnalysis, {
        symbol: state.activeToken.symbol,
        days: state.days
      });
      const snippet = DP.buildEmbedSnippet({
        token: state.activeToken,
        days: state.days,
        svgMarkup: svg
      });
      copyText(snippet, 'Copied Embeddable HTML/SVG Widget to clipboard!');
    });

    document.getElementById('exportSeriesCsvBtn').addEventListener('click', () => {
      if (!state.chartAnalysis) return;
      const csv = DP.formatSeriesCSV(state.chartAnalysis.series, state.activeToken);
      downloadBlob(`${state.activeToken.symbol.toLowerCase()}-${state.days}d-series.csv`, csv, 'text/csv;charset=utf-8');
      setStatus(`Exported ${state.activeToken.symbol} time-series CSV.`);
    });

    document.getElementById('exportMatrixCsvBtn').addEventListener('click', () => {
      const csv = DP.formatMatrixCSV(state.matrix);
      downloadBlob('solana-ecosystem-matrix.csv', csv, 'text/csv;charset=utf-8');
      setStatus('Exported Solana Ecosystem Intelligence Matrix CSV.');
    });

    document.getElementById('exportJsonBtn').addEventListener('click', () => {
      const json = DP.buildResearchJSON({
        sourceMode: state.sourceMode,
        token: state.activeToken,
        days: state.days,
        chartAnalysis: state.chartAnalysis,
        rotation: state.rotation,
        insights: state.insights,
        matrix: state.matrix
      });
      downloadBlob(`${state.activeToken.symbol.toLowerCase()}-research-report.json`, json, 'application/json');
      setStatus('Exported full JSON research report.');
    });

    document.getElementById('copyMdBtn').addEventListener('click', () => {
      const md = DP.buildMarkdownBriefing({
        sourceMode: state.sourceMode,
        token: state.activeToken,
        days: state.days,
        chartAnalysis: state.chartAnalysis,
        rotation: state.rotation,
        insights: state.insights
      });
      copyText(md, 'Copied Markdown Research Briefing to clipboard!');
    });

    const threadBtn = document.getElementById('copyThreadBtn');
    if (threadBtn) {
      threadBtn.addEventListener('click', () => {
        const alphaRow = state.corrResult && (state.corrResult.alphaLeaderboard || []).find((r) => r.symbol === state.activeToken.symbol);
        const thread = DP.buildXResearchThread({
          token: state.activeToken,
          days: state.days,
          chartAnalysis: state.chartAnalysis,
          rotation: state.rotation,
          alphaRow,
          dexReserveUsd: state.activeDexReserveUsd
        });
        copyText(thread, 'Copied 4-part X Data Story Thread to clipboard!');
      });
    }

    // Phantom / Solflare Wallet Connect
    document.getElementById('connectWalletBtn').addEventListener('click', async () => {
      const badge = document.getElementById('walletBadge');
      const info = document.getElementById('walletInfo');
      const provider = window.solana || (window.solflare && window.solflare.isSolflare ? window.solflare : null);
      if (!provider) {
        info.textContent = state.lang === 'vi'
          ? 'Không thấy ví Phantom/Solflare — vẫn phân tích dữ liệu đầy đủ bình thường.'
          : 'No Phantom/Solflare detected — analytics & Solana Pay QR work without connecting.';
        return;
      }
      try {
        const resp = await provider.connect();
        const pk = resp.publicKey.toString();
        badge.textContent = 'Connected';
        badge.classList.add('ok');
        info.innerHTML = `Wallet: <code>${pk.slice(0, 6)}...${pk.slice(-4)}</code>`;
      } catch (_) {
        info.textContent = 'Wallet connection cancelled.';
      }
    });

    // Settings Modal
    document.getElementById('settingsBtn').addEventListener('click', () => {
      document.getElementById('cgKeyInput').value = localStorage.getItem(LS_KEY_CG) || '';
      document.getElementById('settingsModal').hidden = false;
    });
    document.getElementById('saveSettingsBtn').addEventListener('click', async () => {
      localStorage.setItem(LS_KEY_CG, document.getElementById('cgKeyInput').value.trim());
      document.getElementById('settingsModal').hidden = true;
      await fetchEcosystemMarkets();
      await loadTokenAnalytics(state.activeToken);
    });

    // Solana Pay Modal
    document.getElementById('payBtn').addEventListener('click', () => {
      refreshPayModal();
      document.getElementById('payModal').hidden = false;
    });
    document.querySelectorAll('.asset-btn[data-pay-asset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.payAsset = btn.dataset.payAsset;
        document.querySelectorAll('.asset-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        refreshPayModal();
      });
    });
    document.getElementById('payAmountInput').addEventListener('input', refreshPayModal);
    document.getElementById('copyAddrBtn').addEventListener('click', () => {
      copyText(DP.SOLANA_PAY_RECIPIENT, 'Copied Solana Pay recipient address!');
    });
    document.getElementById('copyPayUriBtn').addEventListener('click', () => {
      copyText(document.getElementById('payUriPreview').textContent, 'Copied Solana Pay URI!');
    });

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => {
        document.getElementById(el.dataset.closeModal).hidden = true;
      });
    });
  }

  async function loadGlobalMacroStrip() {
    const strip = document.getElementById('globalMacroStrip');
    if (!strip || typeof DP.parseGlobalMacro !== 'function') return;
    let parsed = null;
    try {
      const res = await fetch('https://api.coingecko.com/api/v3/global', { headers: getCgHeaders() });
      if (res.ok) parsed = DP.parseGlobalMacro(await res.json());
    } catch (_) {
      parsed = null;
    }
    if (!parsed) parsed = DP.parseGlobalMacro(null);
    strip.innerHTML =
      `<span><strong>CoinGecko Global Crypto (${parsed.isLive ? 'LIVE' : 'SNAPSHOT'}):</strong> Mcap ${formatUsd(parsed.totalMarketCapUsd)} (${formatPct(parsed.marketCapChange24hPct)} 24h)</span>` +
      `<span>24h Vol: <strong>${formatUsd(parsed.totalVolume24hUsd)}</strong></span>` +
      `<span>BTC Dom: <strong>${parsed.btcDominancePct}%</strong> • ETH: <strong>${parsed.ethDominancePct}%</strong> • SOL: <strong class="pos">${parsed.solDominancePct}%</strong></span>`;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    wireEvents();
    const qs = new URLSearchParams(window.location.search);
    const qDays = Number(qs.get('days'));
    if ([7, 30, 90].includes(qDays)) {
      state.days = qDays;
      document.querySelectorAll('.tf-btn[data-days]').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.days) === qDays);
      });
    }
    const qCoin = (qs.get('coin') || '').trim();
    if (qCoin) {
      const found = DP.findTokenById(qCoin) || DP.findTokenByMint(qCoin);
      if (found) state.activeToken = found;
    }
    applyI18n();
    loadGlobalMacroStrip();
    await fetchEcosystemMarkets();
    await loadTokenAnalytics(state.activeToken);
  });
})();
