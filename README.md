# CoinGecko × DataPulse — Solana Analytics & Token Intelligence Studio

> Built for **Long Tail: Analytics, Data & Media with CoinGecko Data** (CoinGecko × Superteam Earn Hackathon, Dec 2026).

**Powered by:** [CoinGecko API v3](https://www.coingecko.com/en/api) & Solana Pay  
**Receiving Solana Address (SOL & USDT SPL):** `B3mwfJubaDurM3TPLo2kdg2NVjLNzgwZNtoxjhtAPkcy`

---

## Overview

**CoinGecko × DataPulse** turns raw CoinGecko market and time-series data into actionable Solana ecosystem insights, publication-ready charts, and exportable research bundles — running **100% in the browser with zero external CDN dependencies**.

### Key Capabilities
1. **Interactive `market_chart` Intelligence (`7D / 30D / 90D`):**
   - Renders a dual-panel SVG chart (Price + 7-period SMA overlay + 24h Volume bars) with interactive hover crosshair tooltips.
   - Computes Total Return %, Max Drawdown %, Annualized Volatility %, Return-to-Volatility score, and 24h Volume-to-Mcap Turnover %.
2. **Z-Score & IQR Anomaly Radar:**
   - Automatically flags statistical volume surges and extreme price moves with exact dates and Z-score magnitudes.
3. **Solana Narrative Rotation, Live Cross-Token Pearson Correlation & Risk-Parity Allocation:**
   - Aggregates Solana ecosystem tokens into core sectors (*Layer 1 / Core*, *DeFi / DEX*, *Liquid Staking*, *Oracle & Infra*, *DePIN*, *Meme & Community*) using market-cap-weighted 7D performance, capital share %, and sector leaders.
   - Fetches cached live CoinGecko `/market_chart` series across ecosystem benchmarks (with live vs fallback badge transparency) and `/api/v3/global` macro dominance strip to compute an embeddable **Pearson Correlation Matrix ($r$) SVG Heatmap**, **Base-100 Indexed Performance Race SVG**, **Efficient-Frontier Risk-Return Scatter SVG**, **Relative Alpha vs SOL Beta**, **Inverse-Volatility Risk-Parity Portfolio Weights**, and a **$1,000 Quantitative Strategy Backtester** (Risk-Parity vs Equal-Weight vs SOL), with `?coin=&days=` deep-links and 1-click **Copy X Research Thread**.
4. **"What the Numbers Mean" Auto Insights (EN / VI):**
   - Generates plain-language research takeaways grounded directly in the computed time-series and sector-rotation metrics.
5. **Media & Research Export Kit:**
   - **Download SVG** & **Download Branded PNG Card (1760×900)** with embedded KPI strip & CoinGecko attribution directly in browser
   - **Copy Embed HTML** widget snippet (self-contained `<figure>` + `<svg>` + CoinGecko attribution for blogs/newsletters)
   - **Export Series CSV** & **Export Ecosystem Matrix CSV**
   - **Export JSON Report** & **Copy Markdown Briefing**
6. **Solana Pay Checkout & Wallet Support:**
   - Pure-JS ISO/IEC 18004 QR generator (`qr.js`) supporting **USDT (SPL Mint `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB`)** and **native SOL** to `B3mwfJubaDurM3TPLo2kdg2NVjLNzgwZNtoxjhtAPkcy`, plus optional Phantom/Solflare wallet connection (`window.solana`).

---

## CoinGecko API Endpoints Used
1. `GET https://api.coingecko.com/api/v3/coins/{id}/market_chart?vs_currency=usd&days={7|30|90}` — Historical price, market cap, and 24h volume series.
2. `GET https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=25&page=1&price_change_percentage=24h,7d` — Live Solana ecosystem matrix & narrative rotation feed.
3. `GET https://api.coingecko.com/api/v3/coins/solana/contract/{mint_address}` — Resolve any pasted Solana SPL mint address to its CoinGecko asset ID and live metrics.
4. Optional **`x-cg-demo-api-key`** via the in-app **API Settings** modal (stored strictly in browser `localStorage`, never hardcoded), with deterministic offline snapshot fallbacks if rate-limited or offline.

---

## Setup & Local Verification

1. Optional configuration: see `.env.example` (no build step or secrets required to run locally).
2. Serve locally with any static server:
   ```powershell
   python -m http.server 8080
   ```
   Then open `http://localhost:8080/coingecko-analytics-studio/` (or open `coingecko-analytics-studio/index.html` directly).
3. Run automated unit tests:
   ```powershell
   node .\test_analytics.js
   ```

---

## Attribution
Market data powered by [CoinGecko API](https://www.coingecko.com/en/api).
