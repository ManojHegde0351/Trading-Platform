import { NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import clientPromise from "../../../../lib/mongodb.js"
import { ObjectId } from 'mongodb'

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

    const { amount } = await request.json()

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("trading-platform")
    const users = db.collection("users")
    const transactions = db.collection("transactions")

    const userOid = new ObjectId(userId)

    // Get current user
    const user = await users.findOne({ _id: userOid })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.balance < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 })
    }

    // Create transaction record
    const transaction = {
      userId,
      type: "withdrawal",
      amount,
      description: "Virtual withdrawal",
      timestamp: new Date(),
      status: "completed",
    }

    const insertResult = await transactions.insertOne(transaction)

    // Update user balance
    const newBalance = (Number(user.balance) || 0) - amount
    await users.updateOne(
      { _id: userOid },
      {
        $set: {
          balance: newBalance,
          updatedAt: new Date(),
        },
      },
    )

    return NextResponse.json({
      success: true,
      message: `Successfully withdrew $${amount.toLocaleString()}`,
      newBalance,
      transaction: {
        ...transaction,
        id: insertResult.insertedId?.toString?.(),
      },
    })
  } catch (error) {
    console.error("Withdrawal error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
