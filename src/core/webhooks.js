/**
 * Circle & Arc Payment Webhook Handler
 */

import { defaultCheckoutEngine } from './checkout.js';
import { defaultLedger } from './ledger.js';

export class WebhookHandler {
  constructor() {
    this.processedEvents = new Set();
  }

  /**
   * Handle incoming Circle transfer/payment webhook
   */
  async processEvent(event) {
    const eventId = event.id || event.eventId || `evt_${Date.now()}`;
    if (this.processedEvents.has(eventId)) {
      return { status: 'ignored', message: 'Event already processed' };
    }

    const eventType = event.type || event.notificationType;

    // Circle Payment / Transfer Success Event
    if (eventType === 'transfers.complete' || eventType === 'payments.paid' || eventType === 'mock.payment_success') {
      const sessionId = event.data?.sessionId || event.sessionId;
      const userAddress = event.data?.destinationAddress || event.userAddress;
      const txHash = event.data?.transactionHash || event.txHash;

      if (sessionId) {
        const session = defaultCheckoutEngine.markPaid(sessionId, txHash);
        const recipient = userAddress || session.depositAddress;

        // Credit the user's agent balance
        const ledgerAccount = defaultLedger.addCredits(
          recipient,
          session.creditsToGrant,
          `USDC Checkout: ${session.packageName}`,
          session.sessionId
        );

        this.processedEvents.add(eventId);

        return {
          status: 'success',
          sessionId,
          creditedUser: recipient,
          creditsGranted: session.creditsToGrant,
          newBalance: ledgerAccount.credits,
        };
      }
    }

    return { status: 'unhandled_event', type: eventType };
  }
}

export const defaultWebhookHandler = new WebhookHandler();
