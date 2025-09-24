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

    // Get user's trade history
    const trades = await db
      .collection("trades")
  .find({ userId: new (await import('mongodb')).ObjectId(decoded.userId) })
      .sort({ timestamp: -1 })
      .limit(100)
      .toArray()

    return NextResponse.json(trades)
  } catch (error) {
    console.error("Trade history error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
