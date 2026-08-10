/**
 * Arc Commerce Web Client Logic
 */

let activeUserAddress = '0x' + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('');
let currentSession = null;

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('header-user-addr').textContent = `${activeUserAddress.slice(0, 6)}...${activeUserAddress.slice(-4)}`;
  loadConfigAndPackages();
  refreshUserCredits();
  initListeners();
});

async function loadConfigAndPackages() {
  const container = document.getElementById('packages-container');
  try {
    const res = await fetch('/api/config');
    const data = await res.json();

    container.innerHTML = '';
    data.packages.forEach(pkg => {
      const card = document.createElement('div');
      card.className = `package-card ${pkg.popular ? 'popular' : ''}`;
      card.innerHTML = `
        ${pkg.popular ? '<span class="popular-badge">MOST POPULAR</span>' : ''}
        <div>
          <h4 class="pkg-name">${pkg.name}</h4>
          <div class="pkg-price-row">
            <span class="pkg-price">$${pkg.priceUsdc}</span>
            <span class="pkg-currency">USDC</span>
          </div>
          <span class="pkg-credits">+${pkg.credits.toLocaleString()} Credits</span>
          <p class="pkg-desc">${pkg.description}</p>
        </div>
        <button class="btn btn-primary" onclick="startCheckout('${pkg.id}')">
          Buy with USDC ↗
        </button>
      `;
      container.appendChild(card);
    });
  } catch (err) {
    container.innerHTML = `<div class="empty-state">Failed to load packages: ${err.message}</div>`;
  }
}

window.startCheckout = async function(packageId) {
  const checkoutSection = document.getElementById('checkout-section');
  const resultBox = document.getElementById('checkout-result');
  resultBox.innerHTML = '';

  try {
    const res = await fetch('/api/checkout/create-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ packageId, userAddress: activeUserAddress }),
    });
    const data = await res.json();

    if (data.success) {
      currentSession = data.session;
      checkoutSection.style.display = 'block';
      checkoutSection.scrollIntoView({ behavior: 'smooth' });

      document.getElementById('checkout-session-subtitle').textContent = `Session: ${currentSession.sessionId}`;
      document.getElementById('checkout-pkg-name').textContent = currentSession.packageName;
      document.getElementById('checkout-pkg-price').textContent = `${currentSession.priceUsdc} USDC`;
      document.getElementById('checkout-pkg-credits').textContent = `+${currentSession.creditsToGrant.toLocaleString()} Credits`;
      document.getElementById('checkout-deposit-addr').textContent = currentSession.depositAddress;

      const badge = document.getElementById('checkout-status-badge');
      badge.textContent = 'Awaiting Payment';
      badge.className = 'badge yellow';
    }
  } catch (err) {
    alert(`Checkout error: ${err.message}`);
  }
};

async function refreshUserCredits() {
  try {
    const res = await fetch(`/api/credits/${activeUserAddress}`);
    const data = await res.json();

    document.getElementById('header-credit-val').textContent = `${data.credits.toLocaleString()} Credits`;

    const historyList = document.getElementById('ledger-history');
    if (!data.history || data.history.length === 0) {
      historyList.innerHTML = `<div class="empty-state">No credit transactions yet. Purchase a package above!</div>`;
      return;
    }

    historyList.innerHTML = '';
    data.history.forEach(tx => {
      const row = document.createElement('div');
      const isCredit = tx.type === 'CREDIT';
      row.className = 'ledger-row';
      row.innerHTML = `
        <div>
          <span class="row-reason">${tx.reason}</span>
          <div class="text-muted" style="font-size: 0.75rem;">${new Date(tx.timestamp).toLocaleTimeString()}</div>
        </div>
        <span class="row-amount ${isCredit ? 'credit' : 'debit'}">
          ${isCredit ? '+' : '-'}${tx.amount.toLocaleString()}
        </span>
      `;
      historyList.appendChild(row);
    });
  } catch (e) {
    console.warn('Failed to load user credits:', e);
  }
}

function initListeners() {
  // Simulate Payment Button
  document.getElementById('btn-simulate-pay').addEventListener('click', async () => {
    if (!currentSession) return;
    const btn = document.getElementById('btn-simulate-pay');
    const resultBox = document.getElementById('checkout-result');
    const badge = document.getElementById('checkout-status-badge');

    btn.disabled = true;
    btn.textContent = '⏳ Processing Circle Webhook...';

    try {
      const res = await fetch('/api/checkout/simulate-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: currentSession.sessionId }),
      });
      const data = await res.json();

      if (data.success) {
        badge.textContent = 'Settled & Paid';
        badge.className = 'badge green';

        resultBox.innerHTML = `
          <div class="card" style="border-color: #10b981; background: rgba(16, 185, 129, 0.08);">
            <strong style="color: #34d399;">✅ Payment Confirmed via Circle Webhook!</strong>
            <p class="mt-3">Granted <strong>+${currentSession.creditsToGrant.toLocaleString()} credits</strong> to ${activeUserAddress}.</p>
          </div>
        `;

        refreshUserCredits();
      }
    } catch (err) {
      resultBox.innerHTML = `<div class="badge red">Payment Error: ${err.message}</div>`;
    } finally {
      btn.disabled = false;
      btn.textContent = '⚡ Simulate Instant USDC Payment (Circle Webhook)';
    }
  });

  // Consume Credit Button (Agent Task)
  document.getElementById('btn-consume-credit').addEventListener('click', async () => {
    try {
      const res = await fetch('/api/credits/consume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: activeUserAddress,
          amount: 50,
          task: 'Autonomous AI Inference (Arc L1)',
        }),
      });
      const data = await res.json();

      if (data.success) {
        refreshUserCredits();
      } else {
        alert(data.error || 'Failed to consume credits');
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  });
}
