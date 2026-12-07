# CoinGecko × DataPulse — Solana Analytics & Token Intelligence Studio

> Built from **December 2026 onward** specifically for the **Long Tail: Analytics, Data & Media with CoinGecko Data** hackathon track (CoinGecko × Superteam).

- **Live Demo:** https://solana-digital-studio-vn.netlify.app/coingecko-analytics-studio/
- **Full Studio Showcase:** https://solana-digital-studio-vn.netlify.app
- **Solana Pay Recipient:** `B3mwfJubaDurM3TPLo2kdg2NVjLNzgwZNtoxjhtAPkcy`

---

## Overview

**CoinGecko × DataPulse Solana Analytics Studio** is a zero-dependency, browser-native research terminal that turns raw CoinGecko market and historical series data into actionable Solana intelligence:
- **Historical Price, SMA-7 & Volume Intelligence (`7D / 30D / 90D`)** with interactive SVG dual-charts and peak-to-trough **Max Drawdown**, **Annualized Volatility**, and **Return/Risk** scoring.
- **Z-Score & IQR Anomaly Radar** flagging abnormal price spikes, sharp selloffs, and volume surges directly on the chart.
- **Solana Narrative Rotation (7D Mcap-Weighted Sector Flow)** comparing **Layer 1 / Core**, **DeFi / DEX**, **Liquid Staking**, and **Oracle & Infra** sectors.
- **Publish-Ready Exports:** Download standalone **SVG**, copy **Embed HTML** snippets for articles/media, and export **CSV / JSON / Markdown** research briefings.

---

## Screenshots

### 1. Live 30D Market Intelligence, Dual SVG Chart & Auto Insights
![Analytics Overview](./screenshots/01_analytics_overview.png)

### 2. Z-Score Anomaly Radar & 7D Narrative Rotation
![Anomaly Radar and Narrative Rotation](./screenshots/02_anomaly_and_narrative.png)

### 3. Solana Ecosystem Intelligence Matrix (25 Live Tokens)
![Solana Ecosystem Matrix](./screenshots/03_ecosystem_matrix.png)

---

## How CoinGecko API is Used

1. **Historical Series (`GET /api/v3/coins/{id}/market_chart?vs_currency=usd&days={7|30|90}`):**
   - Drives chronological price, 7-period SMA, Max Drawdown, Annualized Volatility, and Z-score anomaly detection (`parseMarketChart` & `analyzeMarketChart` in `analytics.js`).
2. **Ecosystem Market Matrix (`GET /api/v3/coins/markets?vs_currency=usd&category=solana-ecosystem&sparkline=true&price_change_percentage=7d`):**
   - Powers the 25-token Ecosystem Intelligence Matrix and computes market-cap-weighted **Narrative Rotation** across Solana sectors (`computeNarrativeRotation` in `analytics.js`).
3. **SPL Mint Resolution (`GET /api/v3/coins/solana/contract/{mint_address}`):**
   - Resolves any pasted Solana SPL Mint address directly to its CoinGecko ID and historical `market_chart`.
4. **Optional API Key & Resilience:**
   - Supports optional `x-cg-demo-api-key` via the in-app **API Settings** modal (stored only in browser `localStorage`; never hardcoded) with deterministic fallback snapshots if public API rate limits occur.

---

## How Solana is Used

1. **Solana Ecosystem Token Registry & SPL Mint Lookup:** Maps native SPL mints (`So111...1112`, `JUPyiwr...`, `4k3Dyj...`, `DezXAZ...`, etc.) and resolves arbitrary Solana mint addresses via CoinGecko's Solana asset platform endpoint.
2. **Browser Wallet & Solana Pay Integration:** Connects Phantom/Solflare (`window.solana`) and includes a pure-JS ISO/IEC 18004 **Solana Pay QR Checkout** (`qr.js`) supporting **SOL** and **USDT (SPL)** to `B3mwfJubaDurM3TPLo2kdg2NVjLNzgwZNtoxjhtAPkcy`.

---

## Setup & Testing Steps

1. Clone this repository:
   ```bash
   git clone https://github.com/Toan79-83/coingecko-analytics-studio.git
   cd coingecko-analytics-studio
   ```
2. Optional configuration: see `.env.example` (`COINGECKO_DEMO_API_KEY`, `SOLANA_RPC_URL`). No build step or secrets required to run locally.
3. Serve locally:
   ```bash
   python -m http.server 8080
   ```
   Open `http://localhost:8080/index.html`.
4. Run automated unit tests (`Node.js`):
   ```bash
   node test_analytics.js
   ```

---

## Attribution

Market data powered by [CoinGecko API](https://www.coingecko.com/en/api).
