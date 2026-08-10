/**
 * Arc Agent Credits Ledger
 */

export class CreditLedger {
  constructor() {
    this.balances = new Map(); // address -> { credits, history }
  }

  getBalance(address) {
    const norm = address.toLowerCase();
    if (!this.balances.has(norm)) {
      this.balances.set(norm, { credits: 0, history: [] });
    }
    return this.balances.get(norm);
  }

  addCredits(address, amount, reason = 'Purchased via USDC Checkout', ref = null) {
    const norm = address.toLowerCase();
    const account = this.getBalance(norm);

    account.credits += Number(amount);
    const entry = {
      id: `tx_${Date.now()}`,
      type: 'CREDIT',
      amount: Number(amount),
      balanceAfter: account.credits,
      reason,
      ref,
      timestamp: new Date().toISOString(),
    };
    account.history.unshift(entry);

    this.balances.set(norm, account);
    return account;
  }

  consumeCredits(address, amount, agentTask = 'AI Agent Inference') {
    const norm = address.toLowerCase();
    const account = this.getBalance(norm);

    if (account.credits < amount) {
      throw new Error(`Insufficient credits: required ${amount}, available ${account.credits}`);
    }

    account.credits -= Number(amount);
    const entry = {
      id: `tx_${Date.now()}`,
      type: 'DEBIT',
      amount: Number(amount),
      balanceAfter: account.credits,
      reason: agentTask,
      timestamp: new Date().toISOString(),
    };
    account.history.unshift(entry);

    this.balances.set(norm, account);
    return account;
  }
}

export const defaultLedger = new CreditLedger();
