/**
 * Webhook Processor Tests
 */

import { defaultWebhookHandler } from '../src/core/webhooks.js';
import { defaultCheckoutEngine } from '../src/core/checkout.js';

async function runWebhookTests() {
  console.log('Testing Circle Webhook Processor...');

  const session = defaultCheckoutEngine.createSession('tier-pro', '0xTestUserAddress9999');
  
  const webhookResult = await defaultWebhookHandler.processEvent({
    id: `evt_test_${Date.now()}`,
    type: 'payments.paid',
    sessionId: session.sessionId,
    userAddress: '0xTestUserAddress9999',
    txHash: '0xabc123',
  });

  if (webhookResult.status !== 'success' || webhookResult.creditsGranted !== 2500) {
    throw new Error('Webhook processing failed to grant credits');
  }

  console.log('✅ Webhook Processor Tests Passed!');
}

runWebhookTests().catch(e => {
  console.error('❌ Webhook Test Failed:', e);
  process.exit(1);
});
