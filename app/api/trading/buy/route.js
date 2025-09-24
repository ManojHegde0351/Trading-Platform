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

  // Get current user (ensure _id is ObjectId)
  const { ObjectId } = await import('mongodb')
  const user = await users.findOne({ _id: new ObjectId(userId) })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Calculate total cost with commission
    const commission = 2.99
    const totalCost = quantity * price + commission

    if (user.balance < totalCost) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 })
    }

    // Get current market price for validation
    const currentQuote = await AlphaVantageAPI.getQuote(symbol)
    const currentPrice = currentQuote.price

    // Create trade record
    const trade = {
      userId,
      symbol: symbol.toUpperCase(),
      type: "buy",
      quantity,
      price: currentPrice, // Use current market price
      commission,
      total: quantity * currentPrice + commission,
      timestamp: new Date(),
      status: "completed",
    }

    await trades.insertOne(trade)

    // Update user balance
    await users.updateOne(
      { _id: userId },
      {
        $inc: { balance: -(quantity * currentPrice + commission) },
        $set: { updatedAt: new Date() },
      },
    )

    // Update portfolio
    const existingPosition = await portfolio.findOne({ userId, symbol: symbol.toUpperCase() })

    if (existingPosition) {
      // Update existing position
      const newQuantity = existingPosition.quantity + quantity
      const newAvgPrice =
        (existingPosition.averagePrice * existingPosition.quantity + currentPrice * quantity) / newQuantity

      await portfolio.updateOne(
        { userId, symbol: symbol.toUpperCase() },
        {
          $set: {
            quantity: newQuantity,
            averagePrice: newAvgPrice,
            updatedAt: new Date(),
          },
        },
      )
    } else {
      // Create new position
      await portfolio.insertOne({
        userId,
        symbol: symbol.toUpperCase(),
        quantity,
        averagePrice: currentPrice,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }

    return NextResponse.json({
      success: true,
      trade: {
        ...trade,
        id: trade._id,
      },
      newBalance: user.balance - (quantity * currentPrice + commission),
    })
  } catch (error) {
    console.error("Buy trade error:", error)
    return NextResponse.json({ error: "Failed to execute buy order" }, { status: 500 })
  }
}
