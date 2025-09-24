import { NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import clientPromise from "../../../../lib/mongodb.js"
import { AlphaVantageAPI } from "../../../../lib/alphaVantage.js"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function POST(request) {
  try {
    // Get auth token from cookies
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET)
    const userId = decoded.userId

    const { symbol, quantity, price } = await request.json()

    if (!symbol || !quantity || !price || quantity <= 0) {
      return NextResponse.json({ error: "Invalid trade parameters" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("trading-platform")
    const users = db.collection("users")
    const trades = db.collection("trades")
    const portfolio = db.collection("portfolio")

    // Get current user
  const { ObjectId } = await import('mongodb')
  const user = await users.findOne({ _id: new ObjectId(userId) })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Check if user owns enough shares
    const position = await portfolio.findOne({ userId, symbol: symbol.toUpperCase() })
    if (!position || position.quantity < quantity) {
      return NextResponse.json({ error: "Insufficient shares to sell" }, { status: 400 })
    }

    // Get current market price
    const currentQuote = await AlphaVantageAPI.getQuote(symbol)
    const currentPrice = currentQuote.price

    // Calculate total value with commission
    const commission = 2.99
    const totalValue = quantity * currentPrice - commission

    // Create trade record
    const trade = {
      userId,
      symbol: symbol.toUpperCase(),
      type: "sell",
      quantity,
      price: currentPrice,
      commission,
      total: totalValue,
      timestamp: new Date(),
      status: "completed",
    }

    await trades.insertOne(trade)

    // Update user balance
    await users.updateOne(
      { _id: userId },
      {
        $inc: { balance: totalValue },
        $set: { updatedAt: new Date() },
      },
    )

    // Update portfolio
    if (position.quantity === quantity) {
      // Remove position entirely
      await portfolio.deleteOne({ userId, symbol: symbol.toUpperCase() })
    } else {
      // Reduce quantity
      await portfolio.updateOne(
        { userId, symbol: symbol.toUpperCase() },
        {
          $inc: { quantity: -quantity },
          $set: { updatedAt: new Date() },
        },
      )
    }

    return NextResponse.json({
      success: true,
      trade: {
        ...trade,
        id: trade._id,
      },
      newBalance: user.balance + totalValue,
    })
  } catch (error) {
    console.error("Sell trade error:", error)
    return NextResponse.json({ error: "Failed to execute sell order" }, { status: 500 })
  }
}
