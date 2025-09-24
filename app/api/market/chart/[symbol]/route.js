import { NextResponse } from "next/server"
import { AlphaVantageAPI } from "../../../../../lib/alphaVantage.js"
import { generateDemoChart } from "@/lib/demoMarket"

export async function GET(request, { params }) {
  try {
    const { symbol } = params
    const { searchParams } = new URL(request.url)
    const interval = searchParams.get("interval") || "5min"

    if (!symbol) {
      return NextResponse.json({ error: "Symbol is required" }, { status: 400 })
    }

    // Use demo data if configured
    if (process.env.NEXT_PUBLIC_USE_DEMO_MARKET === 'true') {
      const demo = generateDemoChart(symbol, interval)
      return NextResponse.json({ success: true, symbol: symbol.toUpperCase(), interval, data: demo, demo: true })
    }

    // Get chart data from Alpha Vantage API
    const chartData = await AlphaVantageAPI.getIntradayData(symbol, interval)

    return NextResponse.json({
      success: true,
      symbol: symbol.toUpperCase(),
      interval,
      data: chartData,
    })
  } catch (error) {
    console.error("Chart data error:", error)
    // Fallback to demo chart data
    const demo = generateDemoChart(params.symbol, '30d')
    return NextResponse.json({ success: true, symbol: params.symbol.toUpperCase(), interval: '30d', data: demo, demo: true })
  }
}
