/**
 * Arc Commerce Configuration
 * Circle USDC Payments & Arc Agent Credits
 */

export const ARC_CONFIG = {
  network: {
    name: 'Arc Network',
    chainId: 9999, // Arc EVM testnet
    rpcUrl: process.env.ARC_RPC_URL || 'https://rpc.arc.network',
    explorerUrl: 'https://explore.arc.network',
  },
  usdc: {
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    contractAddress: '0x036CbD53842c5426634e7929541eC2318f3dCF7e', // Circle Testnet USDC
  },
  packages: [
    {
      id: 'tier-starter',
      name: 'Starter Agent Pack',
      priceUsdc: '5.00',
      credits: 500,
      description: 'Ideal for lightweight AI agents and initial experimentation.',
      popular: false,
    },
    {
      id: 'tier-pro',
      name: 'Pro Agent Pack',
      priceUsdc: '20.00',
      credits: 2500,
      description: 'High-throughput LLM tokens, automated workflows, and priority settlement.',
      popular: true,
    },
    {
      id: 'tier-enterprise',
      name: 'Enterprise Fleet Pack',
      priceUsdc: '100.00',
      credits: 15000,
      description: 'Dedicated payment channels, multi-agent fleet credit sharing, and 24/7 uptime.',
      popular: false,
    },
  ],
  adminWallet: process.env.ADMIN_WALLET || '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
};
