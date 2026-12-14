(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DataPulseAnalytics = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SOLANA_PAY_RECIPIENT = 'B3mwfJubaDurM3TPLo2kdg2NVjLNzgwZNtoxjhtAPkcy';
  const USDT_SPL_MINT = 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB';
  const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const BASE58_MAP = new Map(BASE58_ALPHABET.split('').map((ch, idx) => [ch, idx]));

  const SECTORS = [
    'Layer 1 / Core',
    'DeFi / DEX',
    'Liquid Staking',
    'Oracle & Infra',
    'DePIN',
    'Meme & Community'
  ];

  const TOKEN_REGISTRY = {
    solana: {
      id: 'solana',
      symbol: 'SOL',
      name: 'Solana',
      sector: 'Layer 1 / Core',
      mint: 'So11111111111111111111111111111111111111112'
    },
    'jupiter-exchange-solana': {
      id: 'jupiter-exchange-solana',
      symbol: 'JUP',
      name: 'Jupiter',
      sector: 'DeFi / DEX',
      mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN'
    },
    raydium: {
      id: 'raydium',
      symbol: 'RAY',
      name: 'Raydium',
      sector: 'DeFi / DEX',
      mint: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R'
    },
    orca: {
      id: 'orca',
      symbol: 'ORCA',
      name: 'Orca',
      sector: 'DeFi / DEX',
      mint: 'orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE'
    },
    'drift-protocol': {
      id: 'drift-protocol',
      symbol: 'DRIFT',
      name: 'Drift Protocol',
      sector: 'DeFi / DEX',
      mint: 'DriFtupJYLTosbwoN8koMbEYSx54aFAVLddWsbksjwg7'
    },
    'jito-governance-token': {
      id: 'jito-governance-token',
      symbol: 'JTO',
      name: 'Jito',
      sector: 'Liquid Staking',
      mint: 'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL'
    },
    msol: {
      id: 'msol',
      symbol: 'mSOL',
      name: 'Marinade Staked SOL',
      sector: 'Liquid Staking',
      mint: 'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So'
    },
    marinade: {
      id: 'marinade',
      symbol: 'MNDE',
      name: 'Marinade',
      sector: 'Liquid Staking',
      mint: 'MNDEFzGvMt87ueuHvVU9VcTqsAP5b3fTGPsHuuPA5ey'
    },
    'pyth-network': {
      id: 'pyth-network',
      symbol: 'PYTH',
      name: 'Pyth Network',
      sector: 'Oracle & Infra',
      mint: 'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3'
    },
    wormhole: {
      id: 'wormhole',
      symbol: 'W',
      name: 'Wormhole',
      sector: 'Oracle & Infra',
      mint: '85VBFQZC9TZkfaptBWjvUw7YbZjy52A6mjtPGjstQAmQ'
    },
    'render-token': {
      id: 'render-token',
      symbol: 'RENDER',
      name: 'Render',
      sector: 'DePIN',
      mint: 'rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof'
    },
    helium: {
      id: 'helium',
      symbol: 'HNT',
      name: 'Helium',
      sector: 'DePIN',
      mint: 'hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux'
    },
    dogwifcoin: {
      id: 'dogwifcoin',
      symbol: 'WIF',
      name: 'dogwifhat',
      sector: 'Meme & Community',
      mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm'
    },
    bonk: {
      id: 'bonk',
      symbol: 'BONK',
      name: 'Bonk',
      sector: 'Meme & Community',
      mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'
    },
    popcat: {
      id: 'popcat',
      symbol: 'POPCAT',
      name: 'Popcat',
      sector: 'Meme & Community',
      mint: '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr'
    }
  };

  const FALLBACK_SNAPSHOT_TIMESTAMP = '2026-12-07T11:30:00Z';

  const FALLBACK_MARKETS = [
    {
      id: 'solana',
      symbol: 'sol',
      name: 'Solana',
      current_price: 218.4,
      market_cap: 104200000000,
      market_cap_rank: 5,
      fully_diluted_valuation: 129500000000,
      total_volume: 5840000000,
      high_24h: 224.1,
      low_24h: 210.3,
      price_change_percentage_24h: 3.42,
      price_change_percentage_7d_in_currency: 11.85,
      circulating_supply: 477106227,
      total_supply: 589600000
    },
    {
      id: 'render-token',
      symbol: 'render',
      name: 'Render',
      current_price: 8.64,
      market_cap: 4470000000,
      market_cap_rank: 29,
      fully_diluted_valuation: 4610000000,
      total_volume: 492000000,
      high_24h: 8.98,
      low_24h: 8.02,
      price_change_percentage_24h: 5.84,
      price_change_percentage_7d_in_currency: 16.4,
      circulating_supply: 517361111,
      total_supply: 532476763
    },
    {
      id: 'bonk',
      symbol: 'bonk',
      name: 'Bonk',
      current_price: 0.0000382,
      market_cap: 2880000000,
      market_cap_rank: 42,
      fully_diluted_valuation: 3380000000,
      total_volume: 615000000,
      high_24h: 0.0000405,
      low_24h: 0.0000348,
      price_change_percentage_24h: 6.12,
      price_change_percentage_7d_in_currency: 18.9,
      circulating_supply: 75392670157068,
      total_supply: 88872162328522
    },
    {
      id: 'dogwifcoin',
      symbol: 'wif',
      name: 'dogwifhat',
      current_price: 2.74,
      market_cap: 2736000000,
      market_cap_rank: 45,
      fully_diluted_valuation: 2736000000,
      total_volume: 742000000,
      high_24h: 2.91,
      low_24h: 2.52,
      price_change_percentage_24h: 4.18,
      price_change_percentage_7d_in_currency: 14.2,
      circulating_supply: 998842149,
      total_supply: 998842149
    },
    {
      id: 'jupiter-exchange-solana',
      symbol: 'jup',
      name: 'Jupiter',
      current_price: 1.18,
      market_cap: 1605000000,
      market_cap_rank: 61,
      fully_diluted_valuation: 11800000000,
      total_volume: 248000000,
      high_24h: 1.23,
      low_24h: 1.11,
      price_change_percentage_24h: 4.92,
      price_change_percentage_7d_in_currency: 13.7,
      circulating_supply: 1360169491,
      total_supply: 10000000000
    },
    {
      id: 'raydium',
      symbol: 'ray',
      name: 'Raydium',
      current_price: 5.42,
      market_cap: 1576000000,
      market_cap_rank: 64,
      fully_diluted_valuation: 3008000000,
      total_volume: 312000000,
      high_24h: 5.66,
      low_24h: 5.01,
      price_change_percentage_24h: 6.48,
      price_change_percentage_7d_in_currency: 21.3,
      circulating_supply: 290848708,
      total_supply: 555000000
    },
    {
      id: 'pyth-network',
      symbol: 'pyth',
      name: 'Pyth Network',
      current_price: 0.465,
      market_cap: 1685000000,
      market_cap_rank: 59,
      fully_diluted_valuation: 4650000000,
      total_volume: 134000000,
      high_24h: 0.482,
      low_24h: 0.449,
      price_change_percentage_24h: 1.75,
      price_change_percentage_7d_in_currency: 7.6,
      circulating_supply: 3624999999,
      total_supply: 10000000000
    },
    {
      id: 'helium',
      symbol: 'hnt',
      name: 'Helium',
      current_price: 7.95,
      market_cap: 1385000000,
      market_cap_rank: 72,
      fully_diluted_valuation: 1772000000,
      total_volume: 68500000,
      high_24h: 8.18,
      low_24h: 7.62,
      price_change_percentage_24h: 2.34,
      price_change_percentage_7d_in_currency: 9.8,
      circulating_supply: 174213836,
      total_supply: 223000000
    },
    {
      id: 'msol',
      symbol: 'msol',
      name: 'Marinade Staked SOL',
      current_price: 268.1,
      market_cap: 1210000000,
      market_cap_rank: 78,
      fully_diluted_valuation: 1210000000,
      total_volume: 42100000,
      high_24h: 274.5,
      low_24h: 258.4,
      price_change_percentage_24h: 3.38,
      price_change_percentage_7d_in_currency: 12.1,
      circulating_supply: 4513241,
      total_supply: 4513241
    },
    {
      id: 'popcat',
      symbol: 'popcat',
      name: 'Popcat',
      current_price: 1.14,
      market_cap: 1117000000,
      market_cap_rank: 83,
      fully_diluted_valuation: 1117000000,
      total_volume: 196000000,
      high_24h: 1.24,
      low_24h: 1.09,
      price_change_percentage_24h: -2.15,
      price_change_percentage_7d_in_currency: 5.4,
      circulating_supply: 979974293,
      total_supply: 979974293
    },
    {
      id: 'wormhole',
      symbol: 'w',
      name: 'Wormhole',
      current_price: 0.342,
      market_cap: 968000000,
      market_cap_rank: 91,
      fully_diluted_valuation: 3420000000,
      total_volume: 89000000,
      high_24h: 0.359,
      low_24h: 0.331,
      price_change_percentage_24h: -0.94,
      price_change_percentage_7d_in_currency: 3.1,
      circulating_supply: 2830409356,
      total_supply: 10000000000
    },
    {
      id: 'jito-governance-token',
      symbol: 'jto',
      name: 'Jito',
      current_price: 3.48,
      market_cap: 952000000,
      market_cap_rank: 94,
      fully_diluted_valuation: 3480000000,
      total_volume: 128000000,
      high_24h: 3.62,
      low_24h: 3.24,
      price_change_percentage_24h: 5.14,
      price_change_percentage_7d_in_currency: 15.6,
      circulating_supply: 273563218,
      total_supply: 1000000000
    },
    {
      id: 'orca',
      symbol: 'orca',
      name: 'Orca',
      current_price: 4.12,
      market_cap: 219000000,
      market_cap_rank: 245,
      fully_diluted_valuation: 412000000,
      total_volume: 38400000,
      high_24h: 4.31,
      low_24h: 3.92,
      price_change_percentage_24h: 2.95,
      price_change_percentage_7d_in_currency: 8.9,
      circulating_supply: 53155339,
      total_supply: 100000000
    },
    {
      id: 'drift-protocol',
      symbol: 'drift',
      name: 'Drift Protocol',
      current_price: 1.46,
      market_cap: 388000000,
      market_cap_rank: 175,
      fully_diluted_valuation: 1460000000,
      total_volume: 74200000,
      high_24h: 1.54,
      low_24h: 1.38,
      price_change_percentage_24h: 4.02,
      price_change_percentage_7d_in_currency: 17.2,
      circulating_supply: 265753424,
      total_supply: 1000000000
    },
    {
      id: 'marinade',
      symbol: 'mnde',
      name: 'Marinade',
      current_price: 0.148,
      market_cap: 58400000,
      market_cap_rank: 520,
      fully_diluted_valuation: 148000000,
      total_volume: 4900000,
      high_24h: 0.153,
      low_24h: 0.141,
      price_change_percentage_24h: -1.35,
      price_change_percentage_7d_in_currency: 4.2,
      circulating_supply: 394594594,
      total_supply: 1000000000
    }
  ];

  function decodeBase58(input) {
    if (typeof input !== 'string' || input.length === 0) return null;
    const bytes = [0];
    for (let i = 0; i < input.length; i++) {
      const val = BASE58_MAP.get(input[i]);
      if (val === undefined) return null;
      let carry = val;
      for (let j = 0; j < bytes.length; j++) {
        carry += bytes[j] * 58;
        bytes[j] = carry & 0xff;
        carry >>= 8;
      }
      while (carry > 0) {
        bytes.push(carry & 0xff);
        carry >>= 8;
      }
    }
    for (let k = 0; k < input.length && input[k] === '1'; k++) {
      bytes.push(0);
    }
    return new Uint8Array(bytes.reverse());
  }

  function isValidSolanaAddress(addr) {
    if (typeof addr !== 'string') return false;
    const trimmed = addr.trim();
    if (trimmed.length < 32 || trimmed.length > 44) return false;
    const decoded = decodeBase58(trimmed);
    return Boolean(decoded && decoded.length === 32);
  }

  function findTokenByMint(mint) {
    const clean = String(mint || '').trim();
    const entries = Object.values(TOKEN_REGISTRY);
    return entries.find((t) => t.mint === clean) || null;
  }

  function findTokenById(coinId) {
    const clean = String(coinId || '').trim().toLowerCase();
    return TOKEN_REGISTRY[clean] || null;
  }

  function classifySector(coin) {
    if (!coin) return 'DeFi / DEX';
    const reg = TOKEN_REGISTRY[String(coin.id || '').toLowerCase()];
    if (reg && reg.sector) return reg.sector;
    if (coin.sector && SECTORS.includes(coin.sector)) return coin.sector;

    const text = `${coin.id || ''} ${coin.symbol || ''} ${coin.name || ''}`.toLowerCase();
    if (/\bsol\b|solana/.test(text) && !/msol|jitosol|bsol/.test(text)) return 'Layer 1 / Core';
    if (/stake|staked|jto|jito|marinade|msol|mnde|bsol|sanctum/.test(text)) return 'Liquid Staking';
    if (/render|helium|hnt|hivemapper|honey|nosana|io\.net|depin/.test(text)) return 'DePIN';
    if (/pyth|wormhole|switchboard|oracle|bridge|chainlink/.test(text)) return 'Oracle & Infra';
    if (/bonk|wif|dogwif|popcat|cat|dog|meme|pnut|bome|mew|wen|samo/.test(text)) return 'Meme & Community';
    return 'DeFi / DEX';
  }

  function hashString(str) {
    let h = 2166136261;
    const s = String(str || 'solana');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /**
   * Generates deterministic, realistic CoinGecko /market_chart JSON for offline/rate-limit resilience.
   */
  function generateFallbackMarketChart(coinId, days) {
    const numDays = [7, 30, 90].includes(Number(days)) ? Number(days) : 30;
    const marketItem =
      FALLBACK_MARKETS.find((m) => m.id === coinId) ||
      FALLBACK_MARKETS[0];

    const endPrice = marketItem.current_price;
    const baseMcap = marketItem.market_cap;
    const baseVol = marketItem.total_volume;
    const seed = hashString(`${coinId}:${numDays}`);

    // Use 29 points (6h steps) for 7D so 7-pt SMA & anomaly stats have rich sample size,
    // and daily steps for 30D / 90D.
    const pointCount = numDays === 7 ? 29 : numDays + 1;
    const stepMs = (numDays * 24 * 3600 * 1000) / (pointCount - 1);
    const endTs = Date.parse(FALLBACK_SNAPSHOT_TIMESTAMP);

    // Build relative trajectory ending at 1.0 so final price matches snapshot exactly
    const relPrices = [];
    const trendPct = numDays === 7
      ? (marketItem.price_change_percentage_7d_in_currency || 10) / 100
      : (numDays === 30 ? 0.24 : 0.48);

    const startMult = 1 / Math.max(0.35, 1 + trendPct);
    const spikeIdxA = Math.floor(pointCount * 0.42);
    const spikeIdxB = Math.floor(pointCount * 0.76);

    for (let i = 0; i < pointCount; i++) {
      const progress = i / (pointCount - 1);
      const wave1 = Math.sin(progress * Math.PI * 3 + (seed % 7)) * 0.055;
      const wave2 = Math.cos(progress * Math.PI * 6 + (seed % 11)) * 0.025;
      let val = startMult + (1 - startMult) * progress + wave1 + wave2;
      // Realistic pullback & surge impulse
      if (i === spikeIdxA) val *= 0.91;
      if (i === spikeIdxB) val *= 1.095;
      relPrices.push(Math.max(0.15, val));
    }
    const lastRel = relPrices[relPrices.length - 1];

    const prices = [];
    const market_caps = [];
    const total_volumes = [];

    for (let i = 0; i < pointCount; i++) {
      const ts = Math.round(endTs - (pointCount - 1 - i) * stepMs);
      const price = endPrice * (relPrices[i] / lastRel);
      const mcap = baseMcap * (price / endPrice);
      const waveVol = 0.72 + 0.35 * Math.abs(Math.sin(i * 0.85 + (seed % 5)));
      let vol = baseVol * waveVol;
      if (i === spikeIdxA) vol = baseVol * 2.45;
      if (i === spikeIdxB) vol = baseVol * 3.15;
      if (i === pointCount - 1) vol = baseVol;

      prices.push([ts, price]);
      market_caps.push([ts, mcap]);
      total_volumes.push([ts, vol]);
    }

    return { prices, market_caps, total_volumes };
  }

  function parseCoinGeckoContract(data) {
    if (!data || typeof data !== 'object') {
      return {
        found: false,
        id: null,
        symbol: 'UNKNOWN',
        name: 'Unknown Token',
        mint: null,
        priceUsd: null,
        priceChange24hPct: null,
        priceChange7dPct: null,
        marketCapUsd: null,
        fdvUsd: null,
        volume24hUsd: null,
        sector: 'DeFi / DEX'
      };
    }

    const md = data.market_data || {};
    const mint = (data.platforms && data.platforms.solana) || data.contract_address || null;
    return {
      found: true,
      id: data.id || null,
      symbol: String(data.symbol || '').toUpperCase() || 'TOKEN',
      name: data.name || 'Solana Token',
      mint,
      priceUsd: md.current_price && typeof md.current_price.usd === 'number' ? md.current_price.usd : null,
      priceChange24hPct: typeof md.price_change_percentage_24h === 'number' ? md.price_change_percentage_24h : null,
      priceChange7dPct: typeof md.price_change_percentage_7d === 'number' ? md.price_change_percentage_7d : null,
      marketCapUsd: md.market_cap && typeof md.market_cap.usd === 'number' ? md.market_cap.usd : null,
      fdvUsd: md.fully_diluted_valuation && typeof md.fully_diluted_valuation.usd === 'number' ? md.fully_diluted_valuation.usd : null,
      volume24hUsd: md.total_volume && typeof md.total_volume.usd === 'number' ? md.total_volume.usd : null,
      sector: classifySector({ id: data.id, symbol: data.symbol, name: data.name })
    };
  }

  function formatShortDate(ts) {
    const d = new Date(ts);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, '0')}`;
  }

  /**
   * Normalizes CoinGecko /market_chart payload into aligned chronological observations.
   */
  function parseMarketChart(rawChart) {
    if (!rawChart || !Array.isArray(rawChart.prices) || rawChart.prices.length === 0) {
      return [];
    }

    const prices = rawChart.prices.filter(
      (pt) => Array.isArray(pt) && pt.length >= 2 && Number.isFinite(Number(pt[0])) && Number.isFinite(Number(pt[1]))
    );
    const mcaps = Array.isArray(rawChart.market_caps) ? rawChart.market_caps : [];
    const vols = Array.isArray(rawChart.total_volumes) ? rawChart.total_volumes : [];

    // Sort chronologically just in case
    const sortedIndices = prices
      .map((_, idx) => idx)
      .sort((a, b) => Number(prices[a][0]) - Number(prices[b][0]));

    const series = [];
    for (let k = 0; k < sortedIndices.length; k++) {
      const idx = sortedIndices[k];
      const ts = Number(prices[idx][0]);
      const price = Number(prices[idx][1]);
      const mcapEntry = mcaps[idx];
      const volEntry = vols[idx];
      const marketCap = mcapEntry && Number.isFinite(Number(mcapEntry[1])) ? Number(mcapEntry[1]) : 0;
      const volume = volEntry && Number.isFinite(Number(volEntry[1])) ? Number(volEntry[1]) : 0;

      let stepReturnPct = null;
      if (series.length > 0 && series[series.length - 1].price > 0) {
        const prev = series[series.length - 1].price;
        stepReturnPct = ((price - prev) / prev) * 100;
      }

      series.push({
        index: series.length,
        ts,
        dateIso: new Date(ts).toISOString(),
        dateLabel: formatShortDate(ts),
        price,
        marketCap,
        volume,
        stepReturnPct
      });
    }

    return series;
  }

  function computeSMA(values, windowSize) {
    const w = typeof windowSize === 'number' && windowSize >= 1 ? Math.floor(windowSize) : 7;
    if (!Array.isArray(values) || values.length === 0) return [];
    const out = new Array(values.length).fill(null);
    let sum = 0;
    for (let i = 0; i < values.length; i++) {
      const val = Number(values[i]);
      if (!Number.isFinite(val)) {
        out[i] = null;
        continue;
      }
      sum += val;
      if (i >= w) {
        const old = Number(values[i - w]);
        if (Number.isFinite(old)) sum -= old;
      }
      if (i >= w - 1) {
        out[i] = sum / w;
      }
    }
    return out;
  }

  function computeMaxDrawdown(prices) {
    if (!Array.isArray(prices) || prices.length === 0) {
      return {
        maxDrawdownPct: 0,
        maxDrawdownSignedPct: 0,
        peakPrice: 0,
        troughPrice: 0,
        peakIndex: 0,
        troughIndex: 0
      };
    }

    let runningPeak = Number(prices[0]) || 0;
    let runningPeakIdx = 0;
    let bestDd = 0;
    let bestPeak = runningPeak;
    let bestTrough = runningPeak;
    let bestPeakIdx = 0;
    let bestTroughIdx = 0;

    for (let i = 0; i < prices.length; i++) {
      const p = Number(prices[i]);
      if (!Number.isFinite(p) || p <= 0) continue;
      if (p > runningPeak) {
        runningPeak = p;
        runningPeakIdx = i;
      }
      const dd = runningPeak > 0 ? ((runningPeak - p) / runningPeak) * 100 : 0;
      if (dd > bestDd) {
        bestDd = dd;
        bestPeak = runningPeak;
        bestTrough = p;
        bestPeakIdx = runningPeakIdx;
        bestTroughIdx = i;
      }
    }

    return {
      maxDrawdownPct: bestDd,
      maxDrawdownSignedPct: bestDd === 0 ? 0 : -bestDd,
      peakPrice: bestPeak,
      troughPrice: bestTrough,
      peakIndex: bestPeakIdx,
      troughIndex: bestTroughIdx
    };
  }

  function computeMeanAndStd(nums) {
    if (!Array.isArray(nums) || nums.length === 0) return { mean: 0, stdDev: 0 };
    const mean = nums.reduce((acc, v) => acc + v, 0) / nums.length;
    if (nums.length < 2) return { mean, stdDev: 0 };
    const variance = nums.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (nums.length - 1);
    return { mean, stdDev: Math.sqrt(variance) };
  }

  function computeQuantiles(nums) {
    if (!Array.isArray(nums) || nums.length === 0) return { q1: 0, median: 0, q3: 0, iqr: 0 };
    const sorted = [...nums].sort((a, b) => a - b);
    const pick = (q) => {
      const pos = (sorted.length - 1) * q;
      const base = Math.floor(pos);
      const rest = pos - base;
      if (sorted[base + 1] !== undefined) {
        return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
      }
      return sorted[base];
    };
    const q1 = pick(0.25);
    const median = pick(0.5);
    const q3 = pick(0.75);
    return { q1, median, q3, iqr: q3 - q1 };
  }

  function computeVolatility(prices, periodsPerYear) {
    const ppy = typeof periodsPerYear === 'number' && periodsPerYear > 0 ? periodsPerYear : 365;
    if (!Array.isArray(prices) || prices.length < 2) {
      return {
        totalReturnPct: 0,
        periodVolatilityPct: 0,
        annualizedVolatilityPct: 0,
        returnToVolatility: 0
      };
    }

    const first = Number(prices[0]);
    const last = Number(prices[prices.length - 1]);
    const totalReturnPct = first > 0 ? ((last - first) / first) * 100 : 0;

    const returnsPct = [];
    for (let i = 1; i < prices.length; i++) {
      const prev = Number(prices[i - 1]);
      const curr = Number(prices[i]);
      if (Number.isFinite(prev) && Number.isFinite(curr) && prev > 0) {
        returnsPct.push(((curr - prev) / prev) * 100);
      }
    }

    const { stdDev } = computeMeanAndStd(returnsPct);
    const annualizedVolatilityPct = stdDev * Math.sqrt(ppy);
    const periodRisk = stdDev * Math.sqrt(Math.max(1, returnsPct.length));
    const returnToVolatility = periodRisk > 0 ? totalReturnPct / periodRisk : 0;

    return {
      totalReturnPct,
      periodVolatilityPct: stdDev,
      annualizedVolatilityPct,
      returnToVolatility
    };
  }

  /**
   * Detects volume spikes & extreme price moves via Z-score and IQR outlier fences.
   */
  function detectAnomalies(series, opts) {
    if (!Array.isArray(series) || series.length < 5) return [];
    const options = opts || {};
    const zThreshold = typeof options.zThreshold === 'number' ? options.zThreshold : 1.9;

    const volumes = series.map((s) => s.volume).filter((v) => Number.isFinite(v) && v >= 0);
    const volStats = computeMeanAndStd(volumes);
    const volQuant = computeQuantiles(volumes);
    const volIqrFence = volQuant.q3 + 1.5 * volQuant.iqr;

    const stepReturns = series
      .map((s) => s.stepReturnPct)
      .filter((r) => r !== null && Number.isFinite(r));
    const retStats = computeMeanAndStd(stepReturns);

    const anomalies = [];

    for (let i = 0; i < series.length; i++) {
      const pt = series[i];
      if (volStats.stdDev > 0) {
        const volZ = (pt.volume - volStats.mean) / volStats.stdDev;
        const iqrSpike = volQuant.iqr > 0 && pt.volume > volIqrFence;
        if (volZ >= zThreshold || (iqrSpike && volZ >= 1.5)) {
          const multiple = volStats.mean > 0 ? pt.volume / volStats.mean : 1;
          anomalies.push({
            index: i,
            ts: pt.ts,
            dateIso: pt.dateIso,
            dateLabel: pt.dateLabel,
            type: 'volume_spike',
            value: pt.volume,
            baseline: volStats.mean,
            zScore: volZ,
            iqrFlag: iqrSpike,
            magnitudeLabel: `${multiple.toFixed(2)}x avg vol (Z=${volZ.toFixed(2)})`,
            summary: `Volume surged to ${multiple.toFixed(2)}x period average on ${pt.dateLabel} (Z=${volZ.toFixed(2)})`
          });
        }
      }

      if (pt.stepReturnPct !== null && retStats.stdDev > 0) {
        const retZ = (pt.stepReturnPct - retStats.mean) / retStats.stdDev;
        if (Math.abs(retZ) >= zThreshold) {
          const isSurge = retZ > 0;
          anomalies.push({
            index: i,
            ts: pt.ts,
            dateIso: pt.dateIso,
            dateLabel: pt.dateLabel,
            type: isSurge ? 'price_surge' : 'price_drop',
            value: pt.stepReturnPct,
            baseline: retStats.mean,
            zScore: retZ,
            iqrFlag: false,
            magnitudeLabel: `${pt.stepReturnPct >= 0 ? '+' : ''}${pt.stepReturnPct.toFixed(2)}% (Z=${retZ.toFixed(2)})`,
            summary: `${isSurge ? 'Price surge' : 'Sharp pullback'} of ${pt.stepReturnPct >= 0 ? '+' : ''}${pt.stepReturnPct.toFixed(2)}% on ${pt.dateLabel} (Z=${retZ.toFixed(2)})`
          });
        }
      }
    }

    return anomalies.sort((a, b) => Math.abs(b.zScore) - Math.abs(a.zScore));
  }

  function analyzeMarketChart(rawChart, opts) {
    const options = opts || {};
    const days = Number(options.days) || 30;
    const series = parseMarketChart(rawChart);
    if (series.length === 0) {
      return {
        series: [],
        sma7: [],
        count: 0,
        startPrice: 0,
        endPrice: 0,
        highPrice: 0,
        lowPrice: 0,
        totalReturnPct: 0,
        maxDrawdownPct: 0,
        maxDrawdownSignedPct: 0,
        peakIndex: 0,
        troughIndex: 0,
        periodVolatilityPct: 0,
        annualizedVolatilityPct: 0,
        returnToVolatility: 0,
        avgVolume: 0,
        peakVolume: 0,
        latestVolume: 0,
        latestMarketCap: 0,
        liquidityRatioPct: 0,
        anomalies: [],
        smaPosition: 'NEUTRAL'
      };
    }

    const prices = series.map((s) => s.price);
    const volumes = series.map((s) => s.volume);
    const sma7 = computeSMA(prices, 7);
    const dd = computeMaxDrawdown(prices);

    // Estimate observations per year from timestamps so 7D (6h) and 30D/90D (24h) annualize properly
    const spanDays = Math.max(1, (series[series.length - 1].ts - series[0].ts) / (24 * 3600 * 1000));
    const obsPerYear = Math.max(1, ((series.length - 1) / spanDays) * 365);
    const volMetrics = computeVolatility(prices, obsPerYear);

    const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
    const peakVolume = Math.max(...volumes);
    const latest = series[series.length - 1];
    const liquidityRatioPct = latest.marketCap > 0 ? (latest.volume / latest.marketCap) * 100 : 0;
    const anomalies = detectAnomalies(series, options);

    const latestSma = sma7[sma7.length - 1];
    let smaPosition = 'NEUTRAL';
    if (latestSma !== null && latestSma > 0) {
      smaPosition = latest.price >= latestSma ? 'ABOVE_SMA7' : 'BELOW_SMA7';
    }

    return {
      days,
      series,
      sma7,
      count: series.length,
      startPrice: prices[0],
      endPrice: latest.price,
      highPrice: Math.max(...prices),
      lowPrice: Math.min(...prices),
      totalReturnPct: volMetrics.totalReturnPct,
      maxDrawdownPct: dd.maxDrawdownPct,
      maxDrawdownSignedPct: dd.maxDrawdownSignedPct,
      peakIndex: dd.peakIndex,
      troughIndex: dd.troughIndex,
      periodVolatilityPct: volMetrics.periodVolatilityPct,
      annualizedVolatilityPct: volMetrics.annualizedVolatilityPct,
      returnToVolatility: volMetrics.returnToVolatility,
      avgVolume,
      peakVolume,
      latestVolume: latest.volume,
      latestMarketCap: latest.marketCap,
      liquidityRatioPct,
      anomalies,
      smaPosition
    };
  }

  function enrichTokenMatrix(markets) {
    if (!Array.isArray(markets)) return [];
    return markets.map((coin) => {
      const reg = TOKEN_REGISTRY[String(coin.id || '').toLowerCase()] || {};
      const mcap = Number(coin.market_cap) || 0;
      const fdv = Number(coin.fully_diluted_valuation) || mcap;
      const vol = Number(coin.total_volume) || 0;
      const price = Number(coin.current_price) || 0;
      const high24 = Number(coin.high_24h) || price;
      const low24 = Number(coin.low_24h) || price;
      const chg24 = Number(coin.price_change_percentage_24h) || 0;
      const chg7d =
        typeof coin.price_change_percentage_7d_in_currency === 'number'
          ? coin.price_change_percentage_7d_in_currency
          : typeof coin.price_change_percentage_7d === 'number'
            ? coin.price_change_percentage_7d
            : chg24;

      const liquidityRatioPct = mcap > 0 ? (vol / mcap) * 100 : 0;
      const fdvMcapRatio = mcap > 0 ? fdv / mcap : 1;
      const intradayRangePct = low24 > 0 ? ((high24 - low24) / low24) * 100 : 0;
      const momentumScore = chg7d * 0.65 + chg24 * 0.35 + Math.min(20, liquidityRatioPct * 0.25);

      let liquidityTier = 'Thin';
      if (liquidityRatioPct >= 15) liquidityTier = 'High Velocity';
      else if (liquidityRatioPct >= 4) liquidityTier = 'Healthy';

      return {
        id: coin.id,
        symbol: String(coin.symbol || reg.symbol || '').toUpperCase(),
        name: coin.name || reg.name || coin.id,
        sector: classifySector(coin),
        mint: coin.mint || reg.mint || null,
        rank: coin.market_cap_rank || null,
        priceUsd: price,
        marketCapUsd: mcap,
        fdvUsd: fdv,
        volume24hUsd: vol,
        change24hPct: chg24,
        change7dPct: chg7d,
        liquidityRatioPct,
        fdvMcapRatio,
        intradayRangePct,
        momentumScore,
        liquidityTier
      };
    });
  }

  function computeNarrativeRotation(markets) {
    const matrix = enrichTokenMatrix(markets);
    if (matrix.length === 0) return [];

    const totalEcosystemMcap = matrix.reduce((acc, t) => acc + t.marketCapUsd, 0);
    const totalEcosystemVol = matrix.reduce((acc, t) => acc + t.volume24hUsd, 0);

    const groups = new Map();
    for (const token of matrix) {
      if (!groups.has(token.sector)) groups.set(token.sector, []);
      groups.get(token.sector).push(token);
    }

    const sectors = [];
    for (const [sector, tokens] of groups.entries()) {
      const totalMarketCap = tokens.reduce((a, t) => a + t.marketCapUsd, 0);
      const totalVolume24h = tokens.reduce((a, t) => a + t.volume24hUsd, 0);
      const avgChange24h = tokens.reduce((a, t) => a + t.change24hPct, 0) / tokens.length;
      const avgChange7d = tokens.reduce((a, t) => a + t.change7dPct, 0) / tokens.length;

      const mcapWeightedChange24h =
        totalMarketCap > 0
          ? tokens.reduce((a, t) => a + t.change24hPct * t.marketCapUsd, 0) / totalMarketCap
          : avgChange24h;
      const mcapWeightedChange7d =
        totalMarketCap > 0
          ? tokens.reduce((a, t) => a + t.change7dPct * t.marketCapUsd, 0) / totalMarketCap
          : avgChange7d;

      const avgLiquidityRatioPct =
        totalMarketCap > 0 ? (totalVolume24h / totalMarketCap) * 100 : 0;

      const sortedBy7d = [...tokens].sort((a, b) => b.change7dPct - a.change7dPct);
      const leader = sortedBy7d[0];

      let rotationSignal = 'NEUTRAL';
      if (mcapWeightedChange7d >= 12 && avgLiquidityRatioPct >= 5) {
        rotationSignal = 'INFLOW / LEADING';
      } else if (mcapWeightedChange7d >= 6) {
        rotationSignal = 'ACCUMULATION';
      } else if (mcapWeightedChange7d < 0) {
        rotationSignal = 'ROTATION OUT';
      } else {
        rotationSignal = 'CONSOLIDATING';
      }

      sectors.push({
        sector,
        tokenCount: tokens.length,
        tokens: tokens.map((t) => t.symbol),
        totalMarketCap,
        mcapSharePct: totalEcosystemMcap > 0 ? (totalMarketCap / totalEcosystemMcap) * 100 : 0,
        totalVolume24h,
        volSharePct: totalEcosystemVol > 0 ? (totalVolume24h / totalEcosystemVol) * 100 : 0,
        avgChange24h,
        avgChange7d,
        mcapWeightedChange24h,
        mcapWeightedChange7d,
        avgLiquidityRatioPct,
        leaderSymbol: leader ? leader.symbol : '-',
        leaderChange7d: leader ? leader.change7dPct : 0,
        rotationSignal
      });
    }

    return sectors.sort((a, b) => b.mcapWeightedChange7d - a.mcapWeightedChange7d);
  }

  function formatCompactUsd(val) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return 'N/A';
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
    if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
    if (val >= 1000) return `$${Math.round(val).toLocaleString('en-US')}`;
    if (val >= 1) return `$${val.toFixed(2)}`;
    if (val >= 0.001) return `$${val.toFixed(4)}`;
    return `$${val.toFixed(7)}`;
  }

  function generateResearchInsights(payload) {
    const token = payload.token || { symbol: 'SOL', name: 'Solana', sector: 'Layer 1 / Core' };
    const days = payload.days || 30;
    const analysis = payload.chartAnalysis;
    const rotation = Array.isArray(payload.rotation) ? payload.rotation : [];
    const matrix = Array.isArray(payload.matrix) ? payload.matrix : [];

    const en = [];
    const vi = [];

    if (analysis && analysis.count > 0) {
      const sign = analysis.totalReturnPct >= 0 ? '+' : '';
      const trendEn = analysis.smaPosition === 'ABOVE_SMA7' ? 'trading above its 7-period SMA (bullish trend bias)' : 'trading below its 7-period SMA (cautious momentum)';
      const trendVi = analysis.smaPosition === 'ABOVE_SMA7' ? 'đang nằm trên đường SMA-7 (xu hướng tăng ngắn hạn)' : 'đang nằm dưới đường SMA-7 (động lượng thận trọng)';

      en.push(
        `${token.symbol} posted ${sign}${analysis.totalReturnPct.toFixed(2)}% over ${days}D with ${analysis.maxDrawdownPct.toFixed(2)}% max drawdown and is ${trendEn}.`
      );
      vi.push(
        `${token.symbol} ghi nhận ${sign}${analysis.totalReturnPct.toFixed(2)}% trong ${days} ngày với mức sụt giảm tối đa (Max Drawdown) ${analysis.maxDrawdownPct.toFixed(2)}% và ${trendVi}.`
      );

      en.push(
        `Risk-adjusted return score is ${analysis.returnToVolatility.toFixed(2)} (annualized vol ${analysis.annualizedVolatilityPct.toFixed(1)}%), with ${analysis.liquidityRatioPct.toFixed(2)}% 24h volume-to-mcap turnover.`
      );
      vi.push(
        `Tỷ số lợi nhuận/rủi ro đạt ${analysis.returnToVolatility.toFixed(2)} (biến động năm hóa ${analysis.annualizedVolatilityPct.toFixed(1)}%), thanh khoản 24h đạt ${analysis.liquidityRatioPct.toFixed(2)}% vốn hóa.`
      );

      if (analysis.anomalies.length > 0) {
        const top = analysis.anomalies[0];
        en.push(`Anomaly Radar flagged ${analysis.anomalies.length} statistical outlier(s); strongest signal: ${top.summary}.`);
        vi.push(`Radar bất thường phát hiện ${analysis.anomalies.length} điểm đột biến thống kê; tín hiệu mạnh nhất: ${top.dateLabel} (${top.magnitudeLabel}).`);
      } else {
        en.push(`No extreme volume or return outliers exceeded the Z-score threshold in the ${days}D window.`);
        vi.push(`Không có đột biến khối lượng hay giá vượt ngưỡng Z-score trong khung ${days} ngày.`);
      }
    }

    if (rotation.length > 0) {
      const topSector = rotation[0];
      const laggard = rotation[rotation.length - 1];
      en.push(
        `Narrative Rotation: "${topSector.sector}" leads 7D mcap-weighted performance at ${topSector.mcapWeightedChange7d >= 0 ? '+' : ''}${topSector.mcapWeightedChange7d.toFixed(2)}% (led by ${topSector.leaderSymbol}), while "${laggard.sector}" trails at ${laggard.mcapWeightedChange7d.toFixed(2)}%.`
      );
      vi.push(
        `Luân chuyển dòng tiền: Nhóm "${topSector.sector}" dẫn đầu 7 ngày với ${topSector.mcapWeightedChange7d >= 0 ? '+' : ''}${topSector.mcapWeightedChange7d.toFixed(2)}% (dẫn dắt bởi ${topSector.leaderSymbol}), nhóm "${laggard.sector}" chậm hơn ở mức ${laggard.mcapWeightedChange7d.toFixed(2)}%.`
      );
    }

    if (matrix.length > 0) {
      const topTurnover = [...matrix].sort((a, b) => b.liquidityRatioPct - a.liquidityRatioPct)[0];
      if (topTurnover) {
        en.push(
          `Liquidity Velocity Leader: ${topTurnover.symbol} trades ${topTurnover.liquidityRatioPct.toFixed(1)}% of its market cap daily (${formatCompactUsd(topTurnover.volume24hUsd)} 24h vol).`
        );
        vi.push(
          `Dẫn đầu vòng quay thanh khoản: ${topTurnover.symbol} giao dịch ${topTurnover.liquidityRatioPct.toFixed(1)}% vốn hóa mỗi ngày (${formatCompactUsd(topTurnover.volume24hUsd)} / 24h).`
        );
      }
    }

    return { en, vi };
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Renders a self-contained, dual-panel (Price+SMA7 + Volume+Anomalies) SVG chart.
   */
  function renderDualChartSVG(analysis, opts) {
    const options = opts || {};
    const width = Number(options.width) || 880;
    const height = Number(options.height) || 380;
    const symbol = escapeXml(options.symbol || 'SOL');
    const days = Number(options.days || (analysis && analysis.days) || 30);

    if (!analysis || !Array.isArray(analysis.series) || analysis.series.length < 2) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="12" fill="#0b1220"/><text x="${width / 2}" y="${height / 2}" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="14" text-anchor="middle">No time-series data available</text></svg>`;
    }

    const series = analysis.series;
    const sma7 = analysis.sma7 || [];
    const padL = 68;
    const padR = 24;
    const padT = 44;
    const priceH = 200;
    const volTop = padT + priceH + 24;
    const volH = 68;
    const plotW = width - padL - padR;

    const prices = series.map((s) => s.price);
    const validSma = sma7.filter((v) => v !== null);
    const minP = Math.min(...prices, ...(validSma.length ? validSma : prices));
    const maxP = Math.max(...prices, ...(validSma.length ? validSma : prices));
    const spanP = maxP - minP || minP * 0.05 || 1;
    const lowP = minP - spanP * 0.08;
    const highP = maxP + spanP * 0.08;
    const maxVol = Math.max(...series.map((s) => s.volume), 1);

    const xAt = (i) => padL + (i / (series.length - 1)) * plotW;
    const yPrice = (p) => padT + priceH - ((p - lowP) / (highP - lowP)) * priceH;

    const gridLines = [];
    for (let g = 0; g <= 4; g++) {
      const frac = g / 4;
      const y = padT + frac * priceH;
      const pVal = highP - frac * (highP - lowP);
      const pLabel = pVal >= 1 ? `$${pVal.toFixed(2)}` : pVal >= 0.001 ? `$${pVal.toFixed(4)}` : `$${pVal.toFixed(6)}`;
      gridLines.push(`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3 3"/>`);
      gridLines.push(`<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" fill="#94a3b8" font-family="ui-monospace,monospace" font-size="10.5" text-anchor="end">${escapeXml(pLabel)}</text>`);
    }

    const pricePoints = series.map((s, i) => `${xAt(i).toFixed(1)},${yPrice(s.price).toFixed(1)}`).join(' ');
    const areaPoints = `${xAt(0).toFixed(1)},${(padT + priceH).toFixed(1)} ${pricePoints} ${xAt(series.length - 1).toFixed(1)},${(padT + priceH).toFixed(1)}`;

    const smaPts = [];
    for (let i = 0; i < series.length; i++) {
      if (sma7[i] !== null && sma7[i] !== undefined) {
        smaPts.push(`${xAt(i).toFixed(1)},${yPrice(sma7[i]).toFixed(1)}`);
      }
    }

    const barW = Math.max(3, (plotW / series.length) * 0.62);
    const anomalyIndices = new Set((analysis.anomalies || []).map((a) => a.index));
    const volBars = series.map((s, i) => {
      const h = Math.max(2, (s.volume / maxVol) * volH);
      const x = xAt(i) - barW / 2;
      const y = volTop + volH - h;
      const isSpike = anomalyIndices.has(i);
      const fill = isSpike ? '#f59e0b' : 'rgba(153, 69, 255, 0.55)';
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${fill}" data-idx="${i}"/>`;
    }).join('');

    const anomalyDots = (analysis.anomalies || []).slice(0, 6).map((a) => {
      const s = series[a.index];
      if (!s) return '';
      const cx = xAt(a.index).toFixed(1);
      const cy = yPrice(s.price).toFixed(1);
      const color = a.type === 'price_drop' ? '#fb7185' : '#f59e0b';
      return `<circle cx="${cx}" cy="${cy}" r="5" fill="${color}" stroke="#0b1220" stroke-width="2"/><text x="${cx}" y="${(Number(cy) - 9).toFixed(1)}" fill="${color}" font-family="system-ui,sans-serif" font-size="9.5" font-weight="700" text-anchor="middle">${a.type === 'volume_spike' ? 'VOL!' : a.type === 'price_surge' ? '▲' : '▼'}</text>`;
    }).join('');

    const labelStep = Math.max(1, Math.floor((series.length - 1) / 5));
    const xLabels = [];
    for (let i = 0; i < series.length; i += labelStep) {
      xLabels.push(`<text x="${xAt(i).toFixed(1)}" y="${volTop + volH + 18}" fill="#94a3b8" font-family="ui-monospace,monospace" font-size="10.5" text-anchor="middle">${escapeXml(series[i].dateLabel)}</text>`);
    }

    const retSign = analysis.totalReturnPct >= 0 ? '+' : '';
    const retColor = analysis.totalReturnPct >= 0 ? '#14f195' : '#fb7185';

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${symbol} ${days}D Price and Volume Analytics Chart">` +
      `<defs><linearGradient id="dpPriceGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#14f195" stop-opacity="0.28"/><stop offset="100%" stop-color="#14f195" stop-opacity="0.01"/></linearGradient></defs>` +
      `<rect width="${width}" height="${height}" rx="12" fill="#0b1220"/>` +
      `<text x="${padL}" y="24" fill="#f1f5f9" font-family="system-ui,sans-serif" font-size="13.5" font-weight="700">${symbol} • ${days}D Price &amp; Volume Intelligence</text>` +
      `<text x="${width - padR}" y="24" fill="${retColor}" font-family="ui-monospace,monospace" font-size="12.5" font-weight="700" text-anchor="end">Return: ${retSign}${analysis.totalReturnPct.toFixed(2)}% | MaxDD: -${analysis.maxDrawdownPct.toFixed(2)}%</text>` +
      gridLines.join('') +
      `<polygon points="${areaPoints}" fill="url(#dpPriceGrad)"/>` +
      `<polyline fill="none" stroke="#14f195" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="${pricePoints}"/>` +
      (smaPts.length > 1 ? `<polyline fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="5 4" points="${smaPts.join(' ')}"/>` : '') +
      volBars +
      anomalyDots +
      xLabels.join('') +
      `<text x="${padL}" y="${volTop - 6}" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="10">24h Volume (Amber = Z-Score Spike) • Dashed Cyan = SMA-7 • Powered by CoinGecko API</text>` +
      `</svg>`
    );
  }

  /**
   * Renders a standalone horizontal bar chart SVG for Solana Narrative Rotation.
   */
  function renderSectorRotationSVG(rotation, opts) {
    const options = opts || {};
    const width = Number(options.width) || 640;
    const rowH = 44;
    const padT = 36;
    const padB = 24;
    const list = Array.isArray(rotation) ? rotation : [];
    const height = Math.max(160, padT + list.length * rowH + padB);

    if (list.length === 0) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" rx="12" fill="#0b1220"/></svg>`;
    }

    const maxAbs = Math.max(5, ...list.map((s) => Math.abs(s.mcapWeightedChange7d)));
    const labelW = 152;
    const barZoneW = width - labelW - 140;
    const zeroX = labelW + barZoneW * 0.25;

    const rows = list.map((s, idx) => {
      const y = padT + idx * rowH;
      const val = s.mcapWeightedChange7d;
      const scaleW = (Math.abs(val) / maxAbs) * (barZoneW * 0.72);
      const barX = val >= 0 ? zeroX : zeroX - scaleW;
      const color = val >= 10 ? '#14f195' : val >= 0 ? '#38bdf8' : '#fb7185';
      const sign = val >= 0 ? '+' : '';
      return (
        `<text x="14" y="${y + 20}" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="12" font-weight="600">${escapeXml(s.sector)}</text>` +
        `<rect x="${barX.toFixed(1)}" y="${y + 8}" width="${Math.max(4, scaleW).toFixed(1)}" height="16" rx="4" fill="${color}" fill-opacity="0.88"/>` +
        `<text x="${width - 14}" y="${y + 20}" fill="${color}" font-family="ui-monospace,monospace" font-size="11.5" font-weight="700" text-anchor="end">${sign}${val.toFixed(1)}% (${s.mcapSharePct.toFixed(1)}% share)</text>`
      );
    }).join('');

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Solana Narrative Rotation 7D Performance">` +
      `<rect width="${width}" height="${height}" rx="12" fill="#0b1220"/>` +
      `<text x="14" y="22" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="11.5" font-weight="600">7D Mcap-Weighted Sector Return &amp; Ecosystem Share (CoinGecko)</text>` +
      `<line x1="${zeroX.toFixed(1)}" y1="${padT}" x2="${zeroX.toFixed(1)}" y2="${height - padB}" stroke="rgba(148,163,184,0.28)" stroke-dasharray="3 3"/>` +
      rows +
      `</svg>`
    );
  }

  function csvEscape(cell) {
    const str = cell === null || cell === undefined ? '' : String(cell);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function formatSeriesCSV(series, tokenMeta) {
    const meta = tokenMeta || { symbol: 'TOKEN' };
    const headers = ['symbol', 'timestamp_iso', 'price_usd', 'market_cap_usd', 'volume_24h_usd', 'step_return_pct'];
    const lines = [headers.join(',')];
    for (const row of series || []) {
      lines.push([
        csvEscape(meta.symbol),
        csvEscape(row.dateIso),
        csvEscape(row.price),
        csvEscape(row.marketCap),
        csvEscape(row.volume),
        csvEscape(row.stepReturnPct === null ? '' : row.stepReturnPct.toFixed(4))
      ].join(','));
    }
    return lines.join('\n');
  }

  function formatMatrixCSV(matrix) {
    const headers = [
      'rank',
      'symbol',
      'name',
      'sector',
      'price_usd',
      'change_24h_pct',
      'change_7d_pct',
      'market_cap_usd',
      'fdv_usd',
      'volume_24h_usd',
      'liquidity_ratio_pct',
      'fdv_mcap_ratio',
      'mint'
    ];
    const lines = [headers.join(',')];
    for (const row of matrix || []) {
      lines.push([
        csvEscape(row.rank || ''),
        csvEscape(row.symbol),
        csvEscape(row.name),
        csvEscape(row.sector),
        csvEscape(row.priceUsd),
        csvEscape(row.change24hPct.toFixed(2)),
        csvEscape(row.change7dPct.toFixed(2)),
        csvEscape(row.marketCapUsd),
        csvEscape(row.fdvUsd),
        csvEscape(row.volume24hUsd),
        csvEscape(row.liquidityRatioPct.toFixed(2)),
        csvEscape(row.fdvMcapRatio.toFixed(2)),
        csvEscape(row.mint || '')
      ].join(','));
    }
    return lines.join('\n');
  }

  function buildResearchJSON(payload) {
    const p = payload || {};
    return JSON.stringify(
      {
        generator: 'CoinGecko x DataPulse Solana Analytics Studio',
        attribution: 'Powered by CoinGecko API v3 (https://www.coingecko.com/en/api)',
        generatedAt: new Date().toISOString(),
        sourceMode: p.sourceMode || 'SNAPSHOT',
        token: p.token || null,
        timeframeDays: p.days || 30,
        metrics: p.chartAnalysis
          ? {
              startPrice: p.chartAnalysis.startPrice,
              endPrice: p.chartAnalysis.endPrice,
              totalReturnPct: Number(p.chartAnalysis.totalReturnPct.toFixed(4)),
              maxDrawdownPct: Number(p.chartAnalysis.maxDrawdownPct.toFixed(4)),
              periodVolatilityPct: Number(p.chartAnalysis.periodVolatilityPct.toFixed(4)),
              annualizedVolatilityPct: Number(p.chartAnalysis.annualizedVolatilityPct.toFixed(4)),
              returnToVolatility: Number(p.chartAnalysis.returnToVolatility.toFixed(4)),
              liquidityRatioPct: Number(p.chartAnalysis.liquidityRatioPct.toFixed(4)),
              anomalies: p.chartAnalysis.anomalies
            }
          : null,
        narrativeRotation: p.rotation || [],
        insights: p.insights || { en: [], vi: [] },
        tokenMatrixCount: Array.isArray(p.matrix) ? p.matrix.length : 0
      },
      null,
      2
    );
  }

  function buildMarkdownBriefing(payload) {
    const p = payload || {};
    const token = p.token || { symbol: 'SOL', name: 'Solana', sector: 'Layer 1 / Core' };
    const days = p.days || 30;
    const a = p.chartAnalysis;
    const rot = Array.isArray(p.rotation) ? p.rotation : [];
    const insights = p.insights || { en: [] };

    const lines = [
      `# ${token.name} (${token.symbol}) — ${days}D Solana Research Briefing`,
      `> Data Source: CoinGecko API v3 (${p.sourceMode || 'SNAPSHOT'}) • Generated by DataPulse Analytics Studio`,
      ''
    ];

    if (a) {
      lines.push('## Core Performance & Risk Metrics');
      lines.push(`- **Current Price:** ${formatCompactUsd(a.endPrice)}`);
      lines.push(`- **${days}D Total Return:** ${a.totalReturnPct >= 0 ? '+' : ''}${a.totalReturnPct.toFixed(2)}%`);
      lines.push(`- **Max Drawdown:** -${a.maxDrawdownPct.toFixed(2)}%`);
      lines.push(`- **Annualized Volatility:** ${a.annualizedVolatilityPct.toFixed(2)}%`);
      lines.push(`- **Return / Volatility Score:** ${a.returnToVolatility.toFixed(2)}`);
      lines.push(`- **24h Volume / Market Cap:** ${a.liquidityRatioPct.toFixed(2)}%`);
      lines.push(`- **Detected Anomalies:** ${a.anomalies.length}`);
      lines.push('');
    }

    if (rot.length > 0) {
      lines.push('## Solana Narrative Rotation (7D Mcap-Weighted)');
      lines.push('| Sector | 7D Weighted | Mcap Share | Leader | Signal |');
      lines.push('| --- | ---: | ---: | --- | --- |');
      for (const s of rot) {
        lines.push(`| ${s.sector} | ${s.mcapWeightedChange7d >= 0 ? '+' : ''}${s.mcapWeightedChange7d.toFixed(2)}% | ${s.mcapSharePct.toFixed(1)}% | ${s.leaderSymbol} | ${s.rotationSignal} |`);
      }
      lines.push('');
    }

    if (insights.en && insights.en.length > 0) {
      lines.push('## Key Research Takeaways');
      for (const bullet of insights.en) {
        lines.push(`- ${bullet}`);
      }
      lines.push('');
    }

    lines.push('---');
    lines.push('*Market data powered by [CoinGecko API](https://www.coingecko.com/en/api).*');
    return lines.join('\n');
  }

  function buildEmbedSnippet(opts) {
    const o = opts || {};
    const token = o.token || { symbol: 'SOL', name: 'Solana' };
    const days = o.days || 30;
    const svg = o.svgMarkup || '';
    return [
      `<!-- CoinGecko x DataPulse Embeddable Analytics Widget -->`,
      `<figure style="margin:0;padding:16px;background:#0b1220;border:1px solid #1e293b;border-radius:14px;font-family:system-ui,sans-serif;color:#f1f5f9;">`,
      `  ${svg}`,
      `  <figcaption style="margin-top:8px;font-size:12px;color:#94a3b8;display:flex;justify-content:space-between;">`,
      `    <span>${escapeXml(token.name)} (${escapeXml(token.symbol)}) • ${days}D Analytics</span>`,
      `    <span>Powered by <a href="https://www.coingecko.com/en/api" style="color:#14f195;text-decoration:none;">CoinGecko API</a></span>`,
      `  </figcaption>`,
      `</figure>`
    ].join('\n');
  }

  /**
   * Builds a compliant Solana Pay transfer URI for native SOL or SPL USDT.
   */
  function buildSolanaPayUri(opts) {
    const o = opts || {};
    const recipient = (o.recipient || SOLANA_PAY_RECIPIENT).trim();
    if (!isValidSolanaAddress(recipient)) {
      throw new Error('Invalid Solana Pay recipient address.');
    }
    const asset = String(o.asset || 'USDT').toUpperCase();
    const amountNum = Number(o.amount);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      throw new Error('Solana Pay amount must be a positive number.');
    }

    const params = [];
    params.push(`amount=${encodeURIComponent(String(amountNum))}`);
    if (asset === 'USDT') {
      params.push(`spl-token=${encodeURIComponent(USDT_SPL_MINT)}`);
    } else if (asset !== 'SOL') {
      throw new Error(`Unsupported Solana Pay asset: ${asset}`);
    }
    if (o.label) params.push(`label=${encodeURIComponent(String(o.label))}`);
    if (o.message) params.push(`message=${encodeURIComponent(String(o.message))}`);
    if (o.memo) params.push(`memo=${encodeURIComponent(String(o.memo))}`);

    return `solana:${recipient}?${params.join('&')}`;
  }

  function _pearson(xs, ys) {
    const n = Math.min(xs.length, ys.length);
    if (n < 2) return 0;
    let mx = 0;
    let my = 0;
    for (let i = 0; i < n; i++) {
      mx += xs[i];
      my += ys[i];
    }
    mx /= n;
    my /= n;
    let num = 0;
    let dx2 = 0;
    let dy2 = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - mx;
      const dy = ys[i] - my;
      num += dx * dy;
      dx2 += dx * dx;
      dy2 += dy * dy;
    }
    const denom = Math.sqrt(dx2 * dy2);
    return denom > 0 ? Number((num / denom).toFixed(2)) : 0;
  }

  function computeCorrelationAndBeta(seriesBySymbol, benchmarkSymbol = 'SOL') {
    const symbols = Object.keys(seriesBySymbol || {}).filter(
      (s) => Array.isArray(seriesBySymbol[s]) && seriesBySymbol[s].length >= 3
    );
    const returnsBySymbol = {};
    const totalReturns = {};
    const volatilitiesBySymbol = {};
    for (const sym of symbols) {
      const prices = seriesBySymbol[sym];
      const rets = [];
      for (let i = 1; i < prices.length; i++) {
        const prev = Number(prices[i - 1]);
        const cur = Number(prices[i]);
        rets.push(prev > 0 ? (cur - prev) / prev : 0);
      }
      returnsBySymbol[sym] = rets;
      const meanR = rets.length ? rets.reduce((a, b) => a + b, 0) / rets.length : 0;
      const varianceR = rets.length > 1
        ? rets.reduce((s, r) => s + Math.pow(r - meanR, 2), 0) / (rets.length - 1)
        : 0;
      volatilitiesBySymbol[sym] = Number((Math.sqrt(Math.max(varianceR, 0)) * Math.sqrt(365) * 100).toFixed(2));
      const p0 = Number(prices[0]);
      const pN = Number(prices[prices.length - 1]);
      totalReturns[sym] = p0 > 0 ? ((pN - p0) / p0) * 100 : 0;
    }

    const matrix = symbols.map((rowSym) =>
      symbols.map((colSym) => {
        if (rowSym === colSym) return 1;
        return _pearson(returnsBySymbol[rowSym], returnsBySymbol[colSym]);
      })
    );

    const benchSym = returnsBySymbol[benchmarkSymbol] ? benchmarkSymbol : (symbols[0] || benchmarkSymbol);
    const benchRets = returnsBySymbol[benchSym] || [];
    const benchTotal = totalReturns[benchSym] || 0;
    const benchMean = benchRets.length ? benchRets.reduce((a, b) => a + b, 0) / benchRets.length : 0;
    const benchVar = benchRets.reduce((s, r) => s + Math.pow(r - benchMean, 2), 0);

    const alphaLeaderboard = symbols.map((sym) => {
      const rets = returnsBySymbol[sym];
      const n = Math.min(rets.length, benchRets.length);
      let beta = 1;
      if (sym !== benchSym && n >= 2 && benchVar > 0) {
        const rMean = rets.slice(0, n).reduce((a, b) => a + b, 0) / n;
        let cov = 0;
        for (let i = 0; i < n; i++) {
          cov += (rets[i] - rMean) * (benchRets[i] - benchMean);
        }
        beta = Number((cov / benchVar).toFixed(2));
      }
      const tot = Number(totalReturns[sym].toFixed(2));
      const alphaPct = Number((tot - beta * benchTotal).toFixed(2));
      const corrToBench = sym === benchSym ? 1 : _pearson(rets, benchRets);
      let regime = 'MARKET_BETA';
      if (sym === benchSym) regime = 'BENCHMARK';
      else if (alphaPct >= 3) regime = 'TRUE_ALPHA_OUTPERFORMER';
      else if (corrToBench < 0.35) regime = 'DECORRELATED_HEDGE';
      else if (alphaPct <= -3) regime = 'LAGGING';
      return {
        symbol: sym,
        totalReturnPct: tot,
        betaToBenchmark: beta,
        corrToBenchmark: corrToBench,
        volatilityPct: volatilitiesBySymbol[sym],
        alphaPct,
        regime
      };
    }).sort((a, b) => b.alphaPct - a.alphaPct);

    return { benchmarkSymbol: benchSym, symbols, matrix, volatilitiesBySymbol, alphaLeaderboard };
  }

  /**
   * Compute inverse-volatility risk-parity portfolio weights from correlation matrix & volatilities.
   */
  function computeRiskParityWeights(corrResult, volatilityBySymbol) {
    const syms = (corrResult && Array.isArray(corrResult.symbols)) ? corrResult.symbols : [];
    if (!syms.length) return { weights: [], totalWeightPct: 0 };

    const leaderboard = (corrResult && Array.isArray(corrResult.alphaLeaderboard)) ? corrResult.alphaLeaderboard : [];
    const bySym = new Map(leaderboard.map((row) => [row.symbol, row]));
    const volMap = volatilityBySymbol || (corrResult && corrResult.volatilitiesBySymbol) || {};

    const raw = syms.map((sym) => {
      const row = bySym.get(sym) || {};
      const vRaw = Number(volMap[sym] ?? row.volatilityPct);
      const volPct = Number.isFinite(vRaw) && vRaw > 0
        ? vRaw
        : Number(Math.max(10, Math.abs(row.betaToBenchmark || 1) * 35).toFixed(2));
      const invVol = 1 / Math.max(volPct, 1);
      return {
        symbol: sym,
        volatilityPct: Number(volPct.toFixed(2)),
        corrToBenchmark: Number(row.corrToBenchmark ?? 1),
        alphaPct: Number(row.alphaPct ?? 0),
        invVol
      };
    });

    const sumInv = raw.reduce((s, r) => s + r.invVol, 0) || 1;
    let allocated = 0;
    const weights = raw.map((r, idx) => {
      let pct = idx === raw.length - 1
        ? Number((100 - allocated).toFixed(1))
        : Number(((r.invVol / sumInv) * 100).toFixed(1));
      if (idx < raw.length - 1) allocated += pct;
      pct = Math.max(0, pct);
      let role = 'BALANCED_SATELLITE';
      if (r.symbol === (corrResult && corrResult.benchmarkSymbol)) role = 'BENCHMARK_ANCHOR';
      else if (r.corrToBenchmark < 0.35) role = 'DECORRELATED_HEDGE';
      else if (r.alphaPct >= 3) role = 'ALPHA_BOOSTER';
      return {
        symbol: r.symbol,
        weightPct: pct,
        volatilityPct: r.volatilityPct,
        corrToBenchmark: r.corrToBenchmark,
        role
      };
    }).sort((a, b) => b.weightPct - a.weightPct);

    const avgWeightedVol = Number(weights.reduce((s, w) => s + (w.weightPct / 100) * w.volatilityPct, 0).toFixed(2));
    return { weights, totalWeightPct: 100, avgWeightedVolPct: avgWeightedVol };
  }

  function renderCorrelationHeatmapSVG(corrResult, opts) {
    const res = corrResult || { symbols: [], matrix: [] };
    const syms = res.symbols || [];
    if (!syms.length) return '';
    const cell = (opts && opts.cellSize) || 54;
    const padL = 78;
    const padT = 38;
    const w = padL + syms.length * cell + 20;
    const h = padT + syms.length * cell + 20;
    const out = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Solana Correlation Matrix Heatmap">`,
      `<rect width="${w}" height="${h}" rx="12" fill="#070b14"/>`
    ];
    syms.forEach((sym, i) => {
      const cx = padL + i * cell + cell / 2;
      out.push(`<text x="${cx}" y="24" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="700">${escapeXml(sym)}</text>`);
      const ry = padT + i * cell + cell / 2 + 4;
      out.push(`<text x="${padL - 10}" y="${ry}" text-anchor="end" fill="#cbd5e1" font-size="11" font-weight="700">${escapeXml(sym)}</text>`);
      syms.forEach((_, j) => {
        const val = Number((res.matrix[i] && res.matrix[i][j]) || 0);
        const x = padL + j * cell + 2;
        const y = padT + i * cell + 2;
        const size = cell - 4;
        const intensity = Math.min(0.85, Math.max(0.14, Math.abs(val) * 0.78));
        const fill = val >= 0
          ? `rgba(20, 241, 149, ${intensity.toFixed(2)})`
          : `rgba(251, 113, 133, ${intensity.toFixed(2)})`;
        const textColor = Math.abs(val) > 0.55 ? '#06111e' : '#f1f5f9';
        out.push(`<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="7" fill="${fill}"/>`);
        out.push(`<text x="${x + size / 2}" y="${y + size / 2 + 4}" text-anchor="middle" fill="${textColor}" font-size="11" font-weight="700">${val.toFixed(2)}</text>`);
      });
    });
    out.push('</svg>');
    return out.join('');
  }

  /**
   * Render Base-100 Indexed Multi-Asset Performance Race SVG from price series map.
   */
  function renderNormalizedRaceSVG(seriesBySymbol, opts) {
    const o = opts || {};
    const width = Number(o.width || 660);
    const height = Number(o.height || 300);
    const syms = Object.keys(seriesBySymbol || {}).filter(
      (s) => Array.isArray(seriesBySymbol[s]) && seriesBySymbol[s].length >= 2 && Number(seriesBySymbol[s][0]) > 0
    );
    if (!syms.length) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="12" fill="#0b1220"/><text x="24" y="42" fill="#94a3b8" font-size="13">Insufficient series data for Base-100 race.</text></svg>`;
    }

    const palette = ['#14f195', '#38bdf8', '#a855f7', '#f59e0b', '#fb7185', '#e2e8f0'];
    const padL = 48;
    const padR = 92;
    const padT = 34;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const minLen = Math.min(...syms.map((s) => seriesBySymbol[s].length));
    const indexedBySym = {};
    let yMin = 100;
    let yMax = 100;
    syms.forEach((s) => {
      const base = Number(seriesBySymbol[s][0]);
      const arr = [];
      for (let i = 0; i < minLen; i++) {
        const idxVal = (Number(seriesBySymbol[s][i]) / base) * 100;
        arr.push(idxVal);
        if (idxVal < yMin) yMin = idxVal;
        if (idxVal > yMax) yMax = idxVal;
      }
      indexedBySym[s] = arr;
    });

    const span = Math.max(5, yMax - yMin);
    const vMin = yMin - span * 0.08;
    const vMax = yMax + span * 0.08;
    const toX = (i) => padL + (minLen > 1 ? (i / (minLen - 1)) * plotW : plotW / 2);
    const toY = (v) => padT + ((vMax - v) / (vMax - vMin)) * plotH;

    const out = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
      `<rect width="${width}" height="${height}" rx="12" fill="#0b1220"/>`,
      `<text x="${padL}" y="20" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="12" font-weight="700">BASE-100 INDEXED PERFORMANCE RACE (${minLen} POINTS)</text>`
    ];

    const y100 = toY(100);
    out.push(`<line x1="${padL}" y1="${y100.toFixed(1)}" x2="${padL + plotW}" y2="${y100.toFixed(1)}" stroke="rgba(148,163,184,0.35)" stroke-dasharray="4 4"/>`);
    out.push(`<text x="8" y="${(y100 + 4).toFixed(1)}" fill="#64748b" font-size="10">100</text>`);

    syms.forEach((sym, sIdx) => {
      const color = palette[sIdx % palette.length];
      const arr = indexedBySym[sym];
      const pts = arr.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
      const endVal = arr[arr.length - 1];
      const retPct = endVal - 100;
      const endY = Math.max(padT + 10, Math.min(height - padB - 4, toY(endVal)));
      out.push(`<polyline fill="none" stroke="${color}" stroke-width="2.2" points="${pts}"/>`);
      out.push(`<text x="${padL + plotW + 6}" y="${(endY + 4).toFixed(1)}" fill="${color}" font-family="system-ui,sans-serif" font-size="11" font-weight="700">${sym} ${retPct >= 0 ? '+' : ''}${retPct.toFixed(1)}%</text>`);
    });

    out.push('</svg>');
    return out.join('');
  }

  /**
   * Simulate $1,000 backtest across Risk-Parity, Equal-Weight, and 100% SOL Benchmark.
   */
  function computePortfolioBacktest(seriesBySymbol, riskParity, initialUsd = 1000) {
    const syms = Object.keys(seriesBySymbol || {}).filter(
      (s) => Array.isArray(seriesBySymbol[s]) && seriesBySymbol[s].length >= 3 && Number(seriesBySymbol[s][0]) > 0
    );
    if (!syms.length) return { initialUsd, strategies: [], winner: null };

    const minLen = Math.min(...syms.map((s) => seriesBySymbol[s].length));
    const rpMap = new Map(((riskParity && riskParity.weights) || []).map((w) => [w.symbol, Number(w.weightPct) / 100]));

    function evalWeights(label, weightFn) {
      let equity = [initialUsd];
      const rets = [];
      let totalW = 0;
      const wBySym = {};
      syms.forEach((s) => {
        const w = Math.max(0, Number(weightFn(s) || 0));
        wBySym[s] = w;
        totalW += w;
      });
      if (totalW <= 0) {
        syms.forEach((s) => { wBySym[s] = 1 / syms.length; });
        totalW = 1;
      }
      for (let i = 1; i < minLen; i++) {
        let stepRet = 0;
        syms.forEach((s) => {
          const prev = Number(seriesBySymbol[s][i - 1]);
          const cur = Number(seriesBySymbol[s][i]);
          const r = prev > 0 ? (cur - prev) / prev : 0;
          stepRet += (wBySym[s] / totalW) * r;
        });
        rets.push(stepRet);
        equity.push(equity[equity.length - 1] * (1 + stepRet));
      }
      let peak = equity[0];
      let maxDd = 0;
      equity.forEach((v) => {
        if (v > peak) peak = v;
        const dd = peak > 0 ? ((peak - v) / peak) * 100 : 0;
        if (dd > maxDd) maxDd = dd;
      });
      const meanR = rets.length ? rets.reduce((a, b) => a + b, 0) / rets.length : 0;
      const varR = rets.length > 1 ? rets.reduce((acc, r) => acc + Math.pow(r - meanR, 2), 0) / (rets.length - 1) : 0;
      const annVolPct = Math.sqrt(Math.max(varR, 0)) * Math.sqrt(365) * 100;
      const finalUsd = equity[equity.length - 1];
      const returnPct = ((finalUsd - initialUsd) / initialUsd) * 100;
      const sharpeRatio = annVolPct > 0.1 ? Number((returnPct / annVolPct).toFixed(2)) : 0;
      return {
        name: label,
        finalUsd: Number(finalUsd.toFixed(2)),
        returnPct: Number(returnPct.toFixed(2)),
        maxDrawdownPct: Number(maxDd.toFixed(2)),
        annualizedVolPct: Number(annVolPct.toFixed(2)),
        sharpeRatio
      };
    }

    const eqW = 1 / syms.length;
    const strategies = [
      evalWeights('Risk-Parity Basket', (s) => (rpMap.has(s) ? rpMap.get(s) : eqW)),
      evalWeights('Equal-Weight Basket', () => eqW),
      evalWeights('100% SOL Benchmark', (s) => (s === 'SOL' ? 1 : 0))
    ];
    const sorted = [...strategies].sort((a, b) => b.sharpeRatio - a.sharpeRatio || b.finalUsd - a.finalUsd);
    return { initialUsd, strategies, winner: sorted[0] ? sorted[0].name : null };
  }

  /**
   * Parse CoinGecko /api/v3/global macro dominance & market cap telemetry with graceful fallback.
   */
  function parseGlobalMacro(rawGlobal) {
    const d = (rawGlobal && rawGlobal.data) ? rawGlobal.data : (rawGlobal || {});
    const mcapPct = d.market_cap_percentage || {};
    const totalMcapUsd = Number((d.total_market_cap && d.total_market_cap.usd) || 3420000000000);
    const totalVolUsd = Number((d.total_volume && d.total_volume.usd) || 148000000000);
    return {
      isLive: Boolean(rawGlobal && rawGlobal.data && rawGlobal.data.total_market_cap),
      totalMarketCapUsd: totalMcapUsd,
      totalVolume24hUsd: totalVolUsd,
      btcDominancePct: Number(Number(mcapPct.btc || 56.4).toFixed(2)),
      ethDominancePct: Number(Number(mcapPct.eth || 12.1).toFixed(2)),
      solDominancePct: Number(Number(mcapPct.sol || 3.4).toFixed(2)),
      marketCapChange24hPct: Number(Number(d.market_cap_change_percentage_24h_usd || 0).toFixed(2))
    };
  }

  /**
   * Render Efficient-Frontier Risk-Return Scatter SVG (Annualized Vol vs Period Return %).
   */
  function renderRiskReturnScatterSVG(corrResult, opts) {
    const o = opts || {};
    const width = Number(o.width || 1120);
    const height = Number(o.height || 240);
    const rows = (corrResult && Array.isArray(corrResult.alphaLeaderboard)) ? corrResult.alphaLeaderboard : [];
    if (!rows.length) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="12" fill="#0b1220"/><text x="24" y="42" fill="#94a3b8" font-size="13">Risk-Return scatter unavailable.</text></svg>`;
    }

    const vols = rows.map((r) => Number(r.volatilityPct || 35));
    const rets = rows.map((r) => Number(r.totalReturnPct || 0));
    const minX = Math.max(0, Math.min(...vols) - 8);
    const maxX = Math.max(minX + 20, Math.max(...vols) + 8);
    const minY = Math.min(-5, Math.min(...rets) - 4);
    const maxY = Math.max(5, Math.max(...rets) + 4);

    const padL = 62;
    const padR = 36;
    const padT = 36;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const toX = (v) => padL + ((v - minX) / (maxX - minX)) * plotW;
    const toY = (y) => padT + ((maxY - y) / (maxY - minY)) * plotH;
    const yZero = toY(0);

    const out = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
      `<rect width="${width}" height="${height}" rx="12" fill="#0b1220"/>`,
      `<text x="${padL}" y="22" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="12" font-weight="700">EFFICIENT FRONTIER SCATTER: PERIOD RETURN (%) VS ANNUALIZED VOLATILITY (%)</text>`,
      `<line x1="${padL}" y1="${yZero.toFixed(1)}" x2="${padL + plotW}" y2="${yZero.toFixed(1)}" stroke="rgba(148,163,184,0.35)" stroke-dasharray="4 4"/>`,
      `<text x="12" y="${(yZero + 4).toFixed(1)}" fill="#64748b" font-size="10">0%</text>`,
      `<text x="${padL + plotW - 110}" y="${height - 10}" fill="#64748b" font-size="10">Ann. Volatility (%) →</text>`
    ];

    rows.forEach((r) => {
      const x = toX(Number(r.volatilityPct || 35));
      const y = toY(Number(r.totalReturnPct || 0));
      const color = r.regime === 'TRUE_ALPHA_OUTPERFORMER'
        ? '#14f195'
        : r.regime === 'DECORRELATED_HEDGE'
        ? '#38bdf8'
        : r.regime === 'BENCHMARK'
        ? '#f59e0b'
        : '#94a3b8';
      out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${color}" stroke="#070b14" stroke-width="2"/>`);
      out.push(`<text x="${(x + 10).toFixed(1)}" y="${(y + 4).toFixed(1)}" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="11" font-weight="700">${r.symbol} (${r.totalReturnPct >= 0 ? '+' : ''}${r.totalReturnPct}%)</text>`);
    });

    out.push('</svg>');
    return out.join('');
  }

  function buildXResearchThread(opts) {
    const o = opts || {};
    const t = o.token || { symbol: 'SOL', name: 'Solana' };
    const days = o.days || 30;
    const a = o.chartAnalysis || { totalReturnPct: 0, maxDrawdownPct: 0, annualizedVolatilityPct: 0, liquidityRatioPct: 0, anomalies: [] };
    const alpha = o.alphaRow;
    const lpUsd = o.dexReserveUsd ? `$${Math.round(o.dexReserveUsd).toLocaleString('en-US')}` : 'N/A';
    const posts = [
      `1/4 🧵 ${t.name} ($${t.symbol}) ${days}D Solana Intelligence Thread via @coingecko DataPulse:\n• Return: ${a.totalReturnPct >= 0 ? '+' : ''}${Number(a.totalReturnPct || 0).toFixed(2)}%\n• Max Drawdown: -${Number(a.maxDrawdownPct || 0).toFixed(2)}%\n• Ann. Volatility: ${Number(a.annualizedVolatilityPct || 0).toFixed(1)}%`,
      `2/4 Liquidity & Onchain DEX Depth:\n• 24h Turnover: ${Number(a.liquidityRatioPct || 0).toFixed(2)}% of Mcap\n• Top Solana DEX Pool Reserve: ${lpUsd}\n• Z-Score Anomalies (${days}D): ${(a.anomalies || []).length}`,
      alpha
        ? `3/4 Relative Strength vs $SOL:\n• Beta to SOL: ${alpha.betaToBenchmark}\n• Correlation: ${alpha.corrToBenchmark}\n• Net Alpha: ${alpha.alphaPct >= 0 ? '+' : ''}${alpha.alphaPct}% (${alpha.regime})`
        : `3/4 Market Regime:\n• Trend vs SMA-7: ${a.smaPosition || 'N/A'}\n• Return / Vol Score: ${Number(a.returnToVolatility || 0).toFixed(2)}`,
      `4/4 Explore live interactive charts, Pearson correlation matrix & embeddable SVGs:\nhttps://solana-digital-studio-vn.netlify.app/coingecko-analytics-studio/\nPowered by @coingecko API`
    ];
    return posts.join('\n\n');
  }

  return {
    SOLANA_PAY_RECIPIENT,
    USDT_SPL_MINT,
    SECTORS,
    TOKEN_REGISTRY,
    FALLBACK_SNAPSHOT_TIMESTAMP,
    FALLBACK_MARKETS,
    isValidSolanaAddress,
    findTokenByMint,
    findTokenById,
    classifySector,
    generateFallbackMarketChart,
    parseCoinGeckoContract,
    parseMarketChart,
    computeSMA,
    computeMaxDrawdown,
    computeVolatility,
    detectAnomalies,
    analyzeMarketChart,
    enrichTokenMatrix,
    computeNarrativeRotation,
    generateResearchInsights,
    computeCorrelationAndBeta,
    computeRiskParityWeights,
    renderCorrelationHeatmapSVG,
    renderNormalizedRaceSVG,
    computePortfolioBacktest,
    parseGlobalMacro,
    renderRiskReturnScatterSVG,
    buildXResearchThread,
    renderDualChartSVG,
    renderSectorRotationSVG,
    formatSeriesCSV,
    formatMatrixCSV,
    buildResearchJSON,
    buildMarkdownBriefing,
    buildEmbedSnippet,
    buildSolanaPayUri
  };
});
