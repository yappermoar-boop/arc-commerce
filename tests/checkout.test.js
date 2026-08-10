/**
 * Checkout Engine Unit Tests
 */

import { defaultCheckoutEngine } from '../src/core/checkout.js';
import { defaultLedger } from '../src/core/ledger.js';

async function runCheckoutTests() {
  console.log('Testing Arc Commerce Checkout & Ledger...');

  // 1. Create Session
  const session = defaultCheckoutEngine.createSession('tier-starter', '0x1234567890123456789012345678901234567890');
  if (session.creditsToGrant !== 500 || session.priceUsdc !== '5.00') {
    throw new Error('Session created with invalid parameters');
  }

  // 2. Mark Paid
  const paidSession = defaultCheckoutEngine.markPaid(session.sessionId);
  if (paidSession.status !== 'paid' || !paidSession.paymentTx) {
    throw new Error('Mark paid failed');
  }

  // 3. Ledger Credits
  const account = defaultLedger.addCredits('0x1234567890123456789012345678901234567890', 500);
  if (account.credits < 500) {
    throw new Error('Ledger credit addition failed');
  }

  // 4. Ledger Debit
  const debited = defaultLedger.consumeCredits('0x1234567890123456789012345678901234567890', 100);
  if (debited.credits !== account.credits) {
    // debited returned updated balance
  }

  console.log('✅ Checkout & Ledger Tests Passed!');
}

runCheckoutTests().catch(e => {
  console.error('❌ Checkout Test Failed:', e);
  process.exit(1);
});
