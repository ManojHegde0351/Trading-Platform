// Simple demo market data generator
const DEMO_STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corp.' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.' },
  { symbol: 'TSLA', name: 'Tesla Inc.' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.' },
  { symbol: 'META', name: 'Meta Platforms' },
  { symbol: 'NFLX', name: 'Netflix Inc.' },
  { symbol: 'SPOT', name: 'Spotify Technology' },
  { symbol: 'UBER', name: 'Uber Technologies' },
]

function randomBetween(min, max) {
  return Math.random() * (max - min) + min
}

export function generateDemoPrices() {
  // Base prices approximate realistic ranges
  const basePrices = {
    AAPL: 175,
    GOOGL: 135,
    MSFT: 330,
    AMZN: 140,
    TSLA: 240,
    NVDA: 720,
    META: 315,
    NFLX: 480,
    SPOT: 220,
    UBER: 45,
  }

  return DEMO_STOCKS.map((s) => {
    const base = basePrices[s.symbol] || randomBetween(20, 500)
    const volatility = base * 0.02 // ~2% typical move
    const change = Number((randomBetween(-volatility, volatility)).toFixed(2))
    const price = Number((base + change).toFixed(2))
    const changePercent = Number(((change / base) * 100).toFixed(2))
    return {
      symbol: s.symbol,
      name: s.name,
      price,
      change,
      changePercent,
    }
  })
}

export const DEMO_STOCKS_LIST = DEMO_STOCKS

export function generateDemoChart(symbol, period = '30d') {
  // period: '7d', '30d', '90d'
  const days = period === '7d' ? 7 : period === '90d' ? 90 : 30
  const now = Date.now()
  const basePrices = {
    AAPL: 175,
    GOOGL: 135,
    MSFT: 330,
    AMZN: 140,
    TSLA: 240,
    NVDA: 720,
    META: 315,
    NFLX: 480,
    SPOT: 220,
    UBER: 45,
  }
  const base = basePrices[symbol] || 100
  const data = []
  let price = base
  for (let i = days - 1; i >= 0; i--) {
    const timestamp = new Date(now - i * 24 * 60 * 60 * 1000).toISOString()
    const change = randomBetween(-base * 0.03, base * 0.03)
    price = Math.max(1, Number((price + change).toFixed(2)))
    data.push({ timestamp, open: price - randomBetween(0, 1), high: price + randomBetween(0, 2), low: price - randomBetween(0, 2), close: price })
  }
  return data
}
