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

    // Get trade analytics by symbol
    const tradesBySymbol = await db
      .collection("trades")
      .aggregate([
  { $match: { userId: new (await import('mongodb')).ObjectId(decoded.userId) } },
        {
          $group: {
            _id: "$symbol",
            totalTrades: { $sum: 1 },
            totalVolume: { $sum: { $multiply: ["$quantity", "$price"] } },
            avgPrice: { $avg: "$price" },
            totalQuantity: { $sum: "$quantity" },
          },
        },
        { $sort: { totalVolume: -1 } },
      ])
      .toArray()

    // Get monthly trade volume
    const monthlyVolume = await db
      .collection("trades")
      .aggregate([
  { $match: { userId: new (await import('mongodb')).ObjectId(decoded.userId) } },
        {
          $group: {
            _id: {
              year: { $year: "$timestamp" },
              month: { $month: "$timestamp" },
            },
            volume: { $sum: { $multiply: ["$quantity", "$price"] } },
            trades: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ])
      .toArray()

    return NextResponse.json({
      tradesBySymbol: tradesBySymbol.map((item) => ({
        symbol: item._id,
        trades: item.totalTrades,
        volume: item.totalVolume,
        avgPrice: item.avgPrice,
        quantity: item.totalQuantity,
      })),
      monthlyVolume: monthlyVolume.map((item) => ({
        month: `${item._id.year}-${item._id.month.toString().padStart(2, "0")}`,
        volume: item.volume,
        trades: item.trades,
      })),
    })
  } catch (error) {
    console.error("Trade analytics error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
