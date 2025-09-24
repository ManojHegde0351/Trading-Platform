import express from 'express'
import clientPromise from '../../lib/mongodb.js'
import jwt from 'jsonwebtoken'
import { ObjectId } from 'mongodb'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

const router = express.Router()

router.post('/deposit', async (req, res) => {
  try {
    const token = req.cookies['auth-token']
    if (!token) return res.status(401).json({ error: 'Authentication required' })
    let decoded
    try {
      decoded = jwt.verify(token, JWT_SECRET)
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' })
    }

    const { amount } = req.body
    const userId = decoded.userId
    if (!userId || !amount) return res.status(400).json({ error: 'Missing parameters' })

    const client = await clientPromise
    const db = client.db('trading-platform')
    const users = db.collection('users')

  const userOid = new ObjectId(userId)
  await users.updateOne({ _id: userOid }, { $inc: { balance: amount } })
  const user = await users.findOne({ _id: userOid })

    res.json({ success: true, newBalance: user.balance })
  } catch (err) {
    console.error('Wallet deposit error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/withdraw', async (req, res) => {
  try {
    const token = req.cookies['auth-token']
    if (!token) return res.status(401).json({ error: 'Authentication required' })
    let decoded
    try {
      decoded = jwt.verify(token, JWT_SECRET)
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' })
    }

    const { amount } = req.body
    const userId = decoded.userId
    if (!userId || !amount) return res.status(400).json({ error: 'Missing parameters' })

    const client = await clientPromise
    const db = client.db('trading-platform')
    const users = db.collection('users')

  const userOid = new ObjectId(userId)
  await users.updateOne({ _id: userOid }, { $inc: { balance: -amount } })
  const user = await users.findOne({ _id: userOid })

    res.json({ success: true, newBalance: user.balance })
  } catch (err) {
    console.error('Wallet withdraw error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.get('/transactions', async (req, res) => {
  try {
    const token = req.cookies['auth-token']
    if (!token) return res.status(401).json({ error: 'Authentication required' })
    let decoded
    try {
      decoded = jwt.verify(token, JWT_SECRET)
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' })
    }
    const userId = req.query.userId || decoded.userId
    if (!userId) return res.status(400).json({ error: 'Missing userId' })

    const client = await clientPromise
    const db = client.db('trading-platform')
    const transactions = db.collection('transactions')

  const docs = await transactions.find({ userId: new ObjectId(userId) }).sort({ timestamp: -1 }).toArray()
    res.json({ success: true, transactions: docs })
  } catch (err) {
    console.error('Wallet transactions error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
