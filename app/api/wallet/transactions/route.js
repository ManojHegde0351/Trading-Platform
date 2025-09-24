import { NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import clientPromise from "../../../../lib/mongodb.js"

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
    const transactions = db.collection("transactions")

    // Get user transactions
    const userTransactions = await transactions.find({ userId }).sort({ timestamp: -1 }).limit(50).toArray()

    return NextResponse.json({
      success: true,
      transactions: userTransactions.map((tx) => ({
        ...tx,
        id: tx._id,
      })),
    })
  } catch (error) {
    console.error("Transactions error:", error)
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
  }
}
