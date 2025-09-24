import { NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import clientPromise from "../../../../lib/mongodb.js"
import { AlphaVantageAPI } from "../../../../lib/alphaVantage.js"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function GET(request) {
  try {
    // Get auth token from cookies
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET)
    const userId = decoded.userId

  const client = await clientPromise
  const db = client.db("trading-platform")
  const portfolio = db.collection("portfolio")

  const { ObjectId } = await import('mongodb')
  // Get user portfolio (userId stored as ObjectId)
  const positions = await portfolio.find({ userId: new ObjectId(userId) }).toArray()

    if (positions.length === 0) {
      return NextResponse.json({
        success: true,
        portfolio: [],
        totalValue: 0,
        totalGainLoss: 0,
      })
    }

    // Get current prices for all positions
    const pricePromises = positions.map((position) => AlphaVantageAPI.getQuote(position.symbol))
    const currentPrices = await Promise.all(pricePromises)

    // Calculate portfolio with current values
    let totalValue = 0
    let totalCost = 0

    const portfolioWithValues = positions.map((position, index) => {
      const currentPrice = currentPrices[index].price
      const currentValue = position.quantity * currentPrice
      const cost = position.quantity * position.averagePrice
      const gainLoss = currentValue - cost
      const gainLossPercent = ((gainLoss / cost) * 100).toFixed(2)

      totalValue += currentValue
      totalCost += cost

      return {
        ...position,
        id: position._id,
        currentPrice,
        currentValue,
        cost,
        gainLoss,
        gainLossPercent: Number.parseFloat(gainLossPercent),
      }
    })

    const totalGainLoss = totalValue - totalCost

    return NextResponse.json({
      success: true,
      portfolio: portfolioWithValues,
      totalValue,
      totalGainLoss,
      totalGainLossPercent: totalCost > 0 ? ((totalGainLoss / totalCost) * 100).toFixed(2) : "0.00",
    })
  } catch (error) {
    console.error("Portfolio error:", error)
    return NextResponse.json({ error: "Failed to fetch portfolio" }, { status: 500 })
  }
}
