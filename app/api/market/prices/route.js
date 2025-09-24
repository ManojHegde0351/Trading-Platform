import { NextResponse } from "next/server"
import { AlphaVantageAPI } from "../../../../lib/alphaVantage.js"
import { generateDemoPrices } from "@/lib/demoMarket"

const POPULAR_SYMBOLS = ["AAPL", "GOOGL", "MSFT", "AMZN", "TSLA", "NVDA", "META", "NFLX"]

export async function GET() {
  try {
    // If explicitly configured to use demo data, skip external API
    if (process.env.NEXT_PUBLIC_USE_DEMO_MARKET === 'true') {
      const demo = generateDemoPrices()
      return NextResponse.json({ success: true, data: demo, timestamp: new Date().toISOString(), demo: true })
    }

    // Get quotes for popular symbols using Alpha Vantage API
    const pricePromises = POPULAR_SYMBOLS.map((symbol) => AlphaVantageAPI.getQuote(symbol))

    const prices = await Promise.all(pricePromises)

    return NextResponse.json({
      success: true,
      data: prices,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Market prices error: falling back to demo data:", error)
    const demo = generateDemoPrices()
    return NextResponse.json({ success: true, data: demo, timestamp: new Date().toISOString(), demo: true })
  }
}
