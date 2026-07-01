<div align="center">

# ⚡ CounterFlow

### The point-of-sale built for hardware retail

A lightning-fast, offline-first POS for computer hardware shops — barcode
checkout, live inventory, thermal receipts and an AI that closes your day for
you. Runs entirely in the browser and saves locally, so there's nothing to
install and nothing to configure.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Ollama](https://img.shields.io/badge/AI-Gemma_3_via_Ollama-000000)](https://ollama.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

</div>

---

## ✨ Features

- **Scan-to-sell speed** — barcode-wedge support and instant search, with an audible confirmation beep.
- **Keyboard-first flow** — `F1` new sale, `F2` checkout, `F4` focus search; built for cashiers.
- **Live inventory** — every sale decrements stock in real time; low-stock alerts and stock history.
- **Thermal receipts** — 58 mm-ready receipts print straight from the browser (cash / bKash / card).
- **Catalog import** — pull items from a built-in hardware catalog with your own price and stock.
- **AI close-of-day** — a local Gemma 3 model summarizes the day's trading, with a heuristic fallback.
- **Offline-first** — all data persists in the browser via `localStorage`. No backend required.

## 🚀 Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

Open the marketing page, hit **Open the register**, and start selling. The
register seeds itself with a realistic hardware catalog on first run.

### AI insights (optional)

```bash
ollama serve
ollama pull gemma3:4b
# allow the browser to reach Ollama during local dev:
#   set OLLAMA_ORIGINS=* before starting `ollama serve`
```

Configure via `.env` (see `.env.example`). Without Ollama, CounterFlow uses a
built-in heuristic analyst so the feature always works.

## 🧱 Tech

| Area        | Stack                                                        |
| ----------- | ------------------------------------------------------------ |
| UI          | React 18 · Vite 5 · lucide-react · custom CSS design system  |
| Data        | Browser `localStorage` service (`src/lib/store.js`)          |
| AI          | Ollama `gemma3:4b` (browser fetch) with heuristic fallback   |

## 📁 Structure

```
counterflow/
├── index.html
├── src/
│   ├── App.jsx              # landing ⇄ register shell
│   ├── components/          # Landing, Sidebar, Reveal
│   ├── pages/               # Dashboard, POS, Inventory, Import, History, Settings
│   └── lib/                 # store.js (data), ai.js (insights)
└── vite.config.js
```

## ☁️ Deploy

Zero-config on **Vercel** — framework preset Vite, build `npm run build`,
output `dist/`. It's a fully static SPA; all state lives in the browser.

## 📄 License

MIT © [Shahriar Ahmed](https://github.com/shahriar-ahmed-seam)
