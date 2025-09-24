import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import jwt from "jsonwebtoken"
import { ObjectId } from "mongodb"

export async function PUT(request, { params }) {
  try {
    const token = request.cookies.get("token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const { db } = await connectToDatabase()

    // Check if user is admin
    const adminUser = await db.collection("users").findOne({ _id: decoded.userId })
    if (!adminUser || adminUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { balance } = await request.json()
    const userId = params.id

    // Update user balance
    const result = await db
      .collection("users")
      .updateOne({ _id: new ObjectId(userId) }, { $set: { balance: Number.parseFloat(balance) } })

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Log the balance change
    await db.collection("transactions").insertOne({
      userId: new ObjectId(userId),
      type: "admin_adjustment",
      amount: Number.parseFloat(balance),
      description: `Balance adjusted by admin ${adminUser.email}`,
      timestamp: new Date(),
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Admin balance update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
