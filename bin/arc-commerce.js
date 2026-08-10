#!/usr/bin/env node

/**
 * Arc Commerce CLI Tool
 */

import { ARC_CONFIG } from '../src/config.js';
import { defaultCheckoutEngine } from '../src/core/checkout.js';
import { defaultLedger } from '../src/core/ledger.js';
import { defaultWebhookHandler } from '../src/core/webhooks.js';

const args = process.argv.slice(2);
const command = args[0] || 'help';

async function main() {
  switch (command.toLowerCase()) {
    case 'packages': {
      console.log('\n📦 Available Arc Agent Credit Packages:');
      ARC_CONFIG.packages.forEach(p => {
        console.log(`  • [${p.id}] ${p.name}`);
        console.log(`    Price:   ${p.priceUsdc} USDC`);
        console.log(`    Credits: ${p.credits} credits`);
        console.log(`    Info:    ${p.description}\n`);
      });
      break;
    }

    case 'checkout': {
      const packageId = args[1] || 'tier-pro';
      const address = args[2] || '0xDemoUserAddress123456789';
      console.log(`\n💳 Creating USDC Checkout Session for '${packageId}'...`);
      const session = defaultCheckoutEngine.createSession(packageId, address);
      console.log(`  Session ID:      ${session.sessionId}`);
      console.log(`  Package:         ${session.packageName}`);
      console.log(`  Amount:          ${session.priceUsdc} USDC`);
      console.log(`  Credits Granted: ${session.creditsToGrant}`);
      console.log(`  Deposit Address: ${session.depositAddress}`);
      console.log(`  Expires At:      ${session.expiresAt}\n`);
      break;
    }

    case 'pay': {
      const sessionId = args[1];
      if (!sessionId) {
        console.error('Usage: arc-commerce pay <sessionId>');
        process.exit(1);
      }
      console.log(`\n⚡ Simulating USDC payment for session ${sessionId}...`);
      const res = await defaultWebhookHandler.processEvent({
        type: 'mock.payment_success',
        sessionId,
      });
      console.log('Payment Result:', res);
      console.log('');
      break;
    }

    case 'balance': {
      const address = args[1] || '0xDemoUserAddress123456789';
      console.log(`\n💰 Checking Agent Credit Balance for ${address}...`);
      const account = defaultLedger.getBalance(address);
      console.log(`  Available Credits: ${account.credits}`);
      console.log(`  Transaction Count: ${account.history.length}\n`);
      break;
    }

    case 'store':
    case 'studio': {
      console.log('\n🌐 Launching Arc Commerce Web Studio on :3404...');
      await import('../src/server/app.js');
      break;
    }

    default: {
      console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                   ⚡ ARC COMMERCE CLI (CIRCLE)                   ║
║  USDC Payments & Agent Credit Purchasing for Arc Blockchain      ║
╚══════════════════════════════════════════════════════════════════╝

Commands:
  arc-commerce packages                  List available credit packages
  arc-commerce checkout [tier] [addr]    Create a new USDC checkout session
  arc-commerce pay <sessionId>           Simulate instant payment & webhook credit
  arc-commerce balance [address]         Check user agent credit balance
  arc-commerce store                     Launch Web Checkout Store on :3404
      `);
      break;
    }
  }
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
