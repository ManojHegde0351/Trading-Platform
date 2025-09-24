import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import jwt from "jsonwebtoken"
import { ObjectId } from 'mongodb'

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function GET(request) {
  try {
    // The auth cookie used elsewhere is 'auth-token'
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET)
    const { db } = await connectToDatabase()

    // Check if user is admin (convert id to ObjectId for lookup)
    const adminUser = await db.collection("users").findOne({ _id: new ObjectId(decoded.userId) })
    if (!adminUser || adminUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Get all users with their portfolio data
    const users = await db
      .collection("users")
      .aggregate([
        {
          $lookup: {
            from: "portfolio",
            localField: "_id",
            foreignField: "userId",
            as: "portfolio",
          },
        },
        {
          $project: {
            password: 0, // Don't return passwords
          },
        },
      ])
      .toArray()

    // Normalize users to include an `id` string property (frontend expects user.id)
    const normalized = users.map((u) => {
      const { password, _id, ...rest } = u
      return { ...rest, _id, id: _id ? _id.toString() : undefined }
    })

    // Compute a minimal summary for the UI
    const summary = {
      totalUsers: normalized.length,
      activeUsers: normalized.filter((u) => u.status === "active").length,
      suspendedUsers: normalized.filter((u) => u.status === "suspended").length,
      totalBalance: normalized.reduce((acc, u) => acc + (Number(u.balance) || 0), 0),
      totalTrades: normalized.reduce((acc, u) => acc + (Number(u.totalTrades) || 0), 0),
    }

    return NextResponse.json({ success: true, users: normalized, summary })
  } catch (error) {
    console.error("Admin users error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
