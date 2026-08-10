/**
 * Arc Commerce Checkout Session Engine
 */

import crypto from 'crypto';
import { ARC_CONFIG } from '../config.js';

export class CheckoutEngine {
  constructor() {
    this.sessions = new Map();
  }

  /**
   * Create a new USDC checkout session for purchasing Arc credits
   */
  createSession(packageId, userAddress = null) {
    const pkg = ARC_CONFIG.packages.find(p => p.id === packageId);
    if (!pkg) {
      throw new Error(`Package ${packageId} not found`);
    }

    const sessionId = `cs_${crypto.randomBytes(12).toString('hex')}`;
    const depositAddress = userAddress || `0x${crypto.randomBytes(20).toString('hex')}`;
    const createdAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 mins

    const session = {
      sessionId,
      packageId: pkg.id,
      packageName: pkg.name,
      priceUsdc: pkg.priceUsdc,
      creditsToGrant: pkg.credits,
      depositAddress,
      recipientAddress: ARC_CONFIG.adminWallet,
      status: 'pending', // 'pending' | 'paid' | 'expired'
      createdAt,
      expiresAt,
      paymentTx: null,
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Get session by ID
   */
  getSession(sessionId) {
    const s = this.sessions.get(sessionId);
    if (!s) return null;

    // Check expiration
    if (s.status === 'pending' && new Date(s.expiresAt) < new Date()) {
      s.status = 'expired';
      this.sessions.set(sessionId, s);
    }
    return s;
  }

  /**
   * Mark session as paid (e.g. via Circle webhook or on-chain transfer)
   */
  markPaid(sessionId, txHash = null) {
    const s = this.sessions.get(sessionId);
    if (!s) throw new Error('Session not found');
    if (s.status === 'paid') return s;

    s.status = 'paid';
    s.paymentTx = txHash || `0x${crypto.randomBytes(32).toString('hex')}`;
    s.settledAt = new Date().toISOString();

    this.sessions.set(sessionId, s);
    return s;
  }

  listSessions() {
    return Array.from(this.sessions.values()).reverse();
  }
}

export const defaultCheckoutEngine = new CheckoutEngine();
