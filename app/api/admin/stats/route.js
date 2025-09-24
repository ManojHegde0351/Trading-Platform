import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import jwt from "jsonwebtoken"
import { ObjectId } from 'mongodb'

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function GET(request) {
  try {
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET)
    const { db } = await connectToDatabase()

    // Check if user is admin
    const user = await db.collection("users").findOne({ _id: new ObjectId(decoded.userId) })
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Get platform statistics
    const totalUsers = await db.collection("users").countDocuments()
    const totalTrades = await db.collection("trades").countDocuments()
    const totalVolumeAgg = await db
      .collection("trades")
      .aggregate([{ $group: { _id: null, total: { $sum: { $multiply: ["$quantity", "$price"] } } } }])
      .toArray()

    const activeUsers = await db.collection("users").countDocuments({
      lastLogin: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    })

    const stats = {
      platform: {
        totalUsers,
        totalTrades,
        totalVolume: totalVolumeAgg[0]?.total || 0,
        newUsersToday: 0,
        volumeToday: 0,
      },
      performance: {
        systemUptime: Math.floor(process.uptime()),
        avgResponseTime: 120,
        errorRate: 0.02,
        peakConcurrentUsers: 1000,
      },
      trading: {
        winRate: 52,
      },
      dailyActivity: [],
    }

    return NextResponse.json({ success: true, stats })
  } catch (error) {
    console.error("Admin stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
