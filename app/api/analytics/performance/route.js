import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import jwt from "jsonwebtoken"

export async function GET(request) {
  try {
    const token = request.cookies.get("token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const { db } = await connectToDatabase()

    // Get user's trading performance data
  const { ObjectId } = await import('mongodb')
  const trades = await db.collection("trades").find({ userId: new ObjectId(decoded.userId) }).sort({ timestamp: 1 }).toArray()
  const user = await db.collection("users").findOne({ _id: new ObjectId(decoded.userId) })

    // Calculate performance metrics
    let totalProfit = 0
    let winningTrades = 0
    let losingTrades = 0
    const performanceData = []
    let runningBalance = 10000 // Starting balance

    trades.forEach((trade, index) => {
      const profit =
        trade.type === "sell" ? (trade.price - trade.buyPrice) * trade.quantity - (trade.commission || 0) : 0

      if (trade.type === "sell") {
        totalProfit += profit
        if (profit > 0) winningTrades++
        else losingTrades++
      }

      runningBalance += profit
      performanceData.push({
        date: trade.timestamp,
        value: runningBalance,
        profit: totalProfit,
      })
    })

    const winRate = winningTrades + losingTrades > 0 ? (winningTrades / (winningTrades + losingTrades)) * 100 : 0
    const maxDrawdown = 5.2 // Mock calculation
    const profitFactor = losingTrades > 0 ? Math.abs(totalProfit / (totalProfit - Math.abs(totalProfit))) : 1

    return NextResponse.json({
      performanceData,
      metrics: {
        totalReturn: totalProfit,
        winRate: winRate.toFixed(1),
        maxDrawdown: maxDrawdown.toFixed(1),
        profitFactor: profitFactor.toFixed(2),
        totalTrades: trades.length,
        currentBalance: user.balance,
      },
    })
  } catch (error) {
    console.error("Performance analytics error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
