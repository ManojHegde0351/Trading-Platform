// Alpha Vantage API integration
const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY || "demo"
const BASE_URL = "https://www.alphavantage.co/query"

export class AlphaVantageAPI {
  static async getQuote(symbol) {
    try {
      const response = await fetch(`${BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${ALPHA_VANTAGE_API_KEY}`)
      const data = await response.json()

      if (data["Global Quote"]) {
        const quote = data["Global Quote"]
        return {
          symbol: quote["01. symbol"],
          price: Number.parseFloat(quote["05. price"]),
          change: Number.parseFloat(quote["09. change"]),
          changePercent: quote["10. change percent"].replace("%", ""),
          volume: Number.parseInt(quote["06. volume"]),
          lastUpdated: quote["07. latest trading day"],
        }
      }

      // Fallback to mock data if API limit reached
      return this.getMockQuote(symbol)
    } catch (error) {
      console.error("Alpha Vantage API error:", error)
      return this.getMockQuote(symbol)
    }
  }

  static async getIntradayData(symbol, interval = "5min") {
    try {
      const response = await fetch(
        `${BASE_URL}?function=TIME_SERIES_INTRADAY&symbol=${symbol}&interval=${interval}&apikey=${ALPHA_VANTAGE_API_KEY}`,
      )
      const data = await response.json()

      const timeSeriesKey = `Time Series (${interval})`
      if (data[timeSeriesKey]) {
        const timeSeries = data[timeSeriesKey]
        return Object.entries(timeSeries)
          .slice(0, 100)
          .map(([time, values]) => ({
            time,
            open: Number.parseFloat(values["1. open"]),
            high: Number.parseFloat(values["2. high"]),
            low: Number.parseFloat(values["3. low"]),
            close: Number.parseFloat(values["4. close"]),
            volume: Number.parseInt(values["5. volume"]),
          }))
      }

      return this.getMockChartData(symbol)
    } catch (error) {
      console.error("Alpha Vantage API error:", error)
      return this.getMockChartData(symbol)
    }
  }

  static getMockQuote(symbol) {
    const basePrice = Math.random() * 200 + 50
    const change = (Math.random() - 0.5) * 10
    return {
      symbol,
      price: Number.parseFloat(basePrice.toFixed(2)),
      change: Number.parseFloat(change.toFixed(2)),
      changePercent: ((change / basePrice) * 100).toFixed(2),
      volume: Math.floor(Math.random() * 1000000),
      lastUpdated: new Date().toISOString().split("T")[0],
    }
  }

  static getMockChartData(symbol) {
    const data = []
    const now = new Date()
    for (let i = 99; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 5 * 60 * 1000)
      const basePrice = 100 + Math.sin(i * 0.1) * 20
      data.push({
        time: time.toISOString(),
        open: basePrice + Math.random() * 2 - 1,
        high: basePrice + Math.random() * 3,
        low: basePrice - Math.random() * 3,
        close: basePrice + Math.random() * 2 - 1,
        volume: Math.floor(Math.random() * 10000),
      })
    }
    return data
  }
}
