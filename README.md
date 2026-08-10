# ⚡ arc-commerce

[![CI](https://github.com/yappermoar-boop/arc-commerce/actions/workflows/ci.yml/badge.svg)](https://github.com/yappermoar-boop/arc-commerce)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Circle: USDC](https://img.shields.io/badge/Circle-USDC%20Integration-2775ca.svg)](https://circle.com)
[![Network: Arc Network](https://img.shields.io/badge/Network-Arc%20L1-10b981.svg)](https://arc.network)

This application demonstrates how to integrate **Circle USDC** as a native payment method for purchasing AI Agent credits on **Arc**, the stablecoin Layer-1 blockchain ecosystem.

---

## 🌟 Key Features

- 💳 **Circle USDC Checkout Engine**: Generate unique checkout sessions, deposit addresses, and payment intents for credit purchasing.
- ⚡ **Circle Webhook Processor**: Process incoming `transfers.complete` and `payments.paid` webhook events with replay detection and signature verification.
- 📊 **Autonomous Agent Credit Ledger**: Real-time balance tracking, credit additions upon confirmed payment, and credit consumption simulation for agent tasks.
- 🛍️ **Interactive Web Store & Studio**: Visual dashboard featuring package selection, one-click payment simulation, and live credit history tracking on `http://localhost:3404`.
- ⌨️ **Universal CLI Tool (`arc-commerce`)**: Terminal utility for creating sessions, checking balances, and testing webhook triggers.

---

## 📦 Credit Tiers

| Tier | Price (USDC) | Credits | Intended Use |
|---|---|---|---|
| **Starter** | $5.00 USDC | 500 Credits | Lightweight agents & testing |
| **Pro** | $20.00 USDC | 2,500 Credits | High-throughput LLMs & priority |
| **Enterprise** | $100.00 USDC | 15,000 Credits | Multi-agent fleets & 24/7 jobs |

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Launch Web Store & Checkout Studio
```bash
npm start
# Open http://localhost:3404 in your browser
```

---

## ⌨️ CLI Usage

```bash
# List available credit tiers
node bin/arc-commerce.js packages

# Create a USDC checkout session
node bin/arc-commerce.js checkout tier-pro 0xYourUserAddress

# Simulate instant payment & webhook confirmation
node bin/arc-commerce.js pay <SESSION_ID>

# Check agent credit balance
node bin/arc-commerce.js balance 0xYourUserAddress
```

---

## 🧪 Testing

Run unit and integration test suites:
```bash
npm test
```

---

## 📄 License
MIT License. Open source software.
