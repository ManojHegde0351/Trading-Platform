import express from 'express'
import clientPromise from '../../lib/mongodb.js'

const router = express.Router()

router.get('/performance', async (req, res) => {
  try {
    // Basic performance summary per user
    const client = await clientPromise
    const db = client.db('trading-platform')
    const trades = db.collection('trades')

    // This is a placeholder: real analytics would compute win/loss, portfolio value over time, etc.
    const metrics = { totalTrades: await trades.countDocuments() }
    const data = []
    res.json({ success: true, metrics, data })
  } catch (err) {
    console.error('Analytics error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.get('/trades', async (req, res) => {
  try {
    const client = await clientPromise
    const db = client.db('trading-platform')
    const trades = await db.collection('trades').find({}).limit(100).toArray()
    res.json({ success: true, trades })
  } catch (err) {
    console.error('Analytics trades error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
