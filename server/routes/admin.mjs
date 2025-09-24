import express from 'express'
import clientPromise from '../../lib/mongodb.js'

const router = express.Router()

router.get('/users', async (req, res) => {
  try {
    const client = await clientPromise
    const db = client.db('trading-platform')
    const users = await db.collection('users').find({}, { projection: { password: 0 } }).toArray()
    const summary = { totalUsers: users.length }
    res.json({ success: true, users, summary })
  } catch (err) {
    console.error('Admin users error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/reset-balance', async (req, res) => {
  try {
    const { userId, balance } = req.body
    if (!userId) return res.status(400).json({ error: 'Missing userId' })
    const client = await clientPromise
    const db = client.db('trading-platform')
    const users = db.collection('users')
    await users.updateOne({ _id: new (require('mongodb').ObjectId)(userId) }, { $set: { balance } })
    res.json({ success: true })
  } catch (err) {
    console.error('Reset balance error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
