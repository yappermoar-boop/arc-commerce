/**
 * Arc Commerce API & Web Server
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { ARC_CONFIG } from '../config.js';
import { defaultCheckoutEngine } from '../core/checkout.js';
import { defaultLedger } from '../core/ledger.js';
import { defaultWebhookHandler } from '../core/webhooks.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.join(__dirname, '../../web');

const app = express();
const PORT = process.env.PORT || 3404;

app.use(cors());
app.use(express.json());
app.use(express.static(WEB_ROOT));

// 1. Get Packages & Config
app.get('/api/config', (req, res) => {
  res.json({
    network: ARC_CONFIG.network,
    usdc: ARC_CONFIG.usdc,
    packages: ARC_CONFIG.packages,
    adminWallet: ARC_CONFIG.adminWallet,
  });
});

// 2. Create Checkout Session
app.post('/api/checkout/create-session', (req, res) => {
  const { packageId, userAddress } = req.body;
  try {
    const session = defaultCheckoutEngine.createSession(packageId, userAddress);
    res.json({ success: true, session });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 3. Get Session Status
app.get('/api/checkout/session/:id', (req, res) => {
  const session = defaultCheckoutEngine.getSession(req.params.id);
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }
  res.json(session);
});

// 4. User Credit Balance & History
app.get('/api/credits/:address', (req, res) => {
  const balance = defaultLedger.getBalance(req.params.address);
  res.json(balance);
});

// 5. Consume Credits (Agent Task)
app.post('/api/credits/consume', (req, res) => {
  const { address, amount, task } = req.body;
  try {
    const updated = defaultLedger.consumeCredits(address, amount, task);
    res.json({ success: true, balance: updated.credits });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 6. Circle Webhook Receiver
app.post('/api/webhooks/circle', async (req, res) => {
  try {
    const result = await defaultWebhookHandler.processEvent(req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Mock USDC Payment (Simulate Instant Payment in Development)
app.post('/api/checkout/simulate-payment', async (req, res) => {
  const { sessionId } = req.body;
  try {
    const session = defaultCheckoutEngine.getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Trigger mock webhook
    const webhookResult = await defaultWebhookHandler.processEvent({
      id: `mock_evt_${Date.now()}`,
      type: 'mock.payment_success',
      sessionId,
      userAddress: session.depositAddress,
      txHash: `0xmock_${Date.now()}`,
    });

    res.json({ success: true, webhookResult });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`⚡ Arc Commerce Store & USDC Checkout Server Running!`);
    console.log(`🌐 Web Dashboard: http://localhost:${PORT}`);
    console.log(`⛓️  Powered by: Circle & Arc Layer-1 Ecosystem`);
    console.log(`======================================================\n`);
  });
}

export default app;
