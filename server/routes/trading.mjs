import express from 'express'
import jwt from 'jsonwebtoken'
import clientPromise from '../../lib/mongodb.js'
import * as alphaPkg from '../../lib/alphaVantage.js'

const AlphaVantageAPI = alphaPkg?.AlphaVantageAPI ?? alphaPkg?.default?.AlphaVantageAPI ?? alphaPkg

const router = express.Router()

// Buy
router.post('/buy', async (req, res) => {
  try {
    const token = req.cookies['auth-token']
    if (!token) return res.status(401).json({ error: 'Authentication required' })
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
    const { symbol, quantity, price } = req.body
    if (!symbol || !quantity || !price || quantity <= 0) return res.status(400).json({ error: 'Invalid trade parameters' })

    const client = await clientPromise
    const db = client.db('trading-platform')
    const users = db.collection('users')
    const trades = db.collection('trades')
    const portfolio = db.collection('portfolio')

    const user = await users.findOne({ _id: new (require('mongodb').ObjectId)(decoded.userId) })
    if (!user) return res.status(404).json({ error: 'User not found' })

    const commission = 2.99
    const totalCost = quantity * price + commission
    if (user.balance < totalCost) return res.status(400).json({ error: 'Insufficient balance' })

    const currentQuote = await AlphaVantageAPI.getQuote(symbol)
    const currentPrice = currentQuote.price

    const trade = { userId: user._id, symbol, quantity, price: currentPrice, type: 'buy', commission, timestamp: new Date() }
    await trades.insertOne(trade)

    // Update balance and portfolio (basic)
    await users.updateOne({ _id: user._id }, { $inc: { balance: -totalCost } })
    await portfolio.updateOne({ userId: user._id, symbol }, { $inc: { quantity } }, { upsert: true })

    res.json({ success: true, trade, newBalance: user.balance - totalCost })
  } catch (err) {
    console.error('Buy error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Sell
router.post('/sell', async (req, res) => {
  try {
    const token = req.cookies['auth-token']
    if (!token) return res.status(401).json({ error: 'Authentication required' })
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
    const { symbol, quantity, price } = req.body
    if (!symbol || !quantity || !price || quantity <= 0) return res.status(400).json({ error: 'Invalid trade parameters' })

    const client = await clientPromise
    const db = client.db('trading-platform')
    const users = db.collection('users')
    const trades = db.collection('trades')
    const portfolio = db.collection('portfolio')

    const user = await users.findOne({ _id: new (require('mongodb').ObjectId)(decoded.userId) })
    if (!user) return res.status(404).json({ error: 'User not found' })

    const currentQuote = await AlphaVantageAPI.getQuote(symbol)
    const currentPrice = currentQuote.price

    const trade = { userId: user._id, symbol, quantity, price: currentPrice, type: 'sell', commission: 2.99, timestamp: new Date() }
    await trades.insertOne(trade)

    // Update portfolio and balance (basic)
    await portfolio.updateOne({ userId: user._id, symbol }, { $inc: { quantity: -quantity } })
    const proceeds = quantity * currentPrice - 2.99
    await users.updateOne({ _id: user._id }, { $inc: { balance: proceeds } })

    res.json({ success: true, trade, newBalance: user.balance + proceeds })
  } catch (err) {
    console.error('Sell error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Portfolio
router.get('/portfolio', async (req, res) => {
  try {
    const token = req.cookies['auth-token']
    if (!token) return res.status(401).json({ error: 'Authentication required' })
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
    const client = await clientPromise
    const db = client.db('trading-platform')
    const portfolio = db.collection('portfolio')

    const positions = await portfolio.find({ userId: new (require('mongodb').ObjectId)(decoded.userId) }).toArray()
    res.json({ success: true, positions })
  } catch (err) {
    console.error('Portfolio error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// History
router.get('/history', async (req, res) => {
  try {
    const token = req.cookies['auth-token']
    if (!token) return res.status(401).json({ error: 'Unauthorized' })
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
    const client = await clientPromise
    const db = client.db('trading-platform')
    const trades = db.collection('trades')

    const userTrades = await trades.find({ userId: new (require('mongodb').ObjectId)(decoded.userId) }).sort({ timestamp: -1 }).toArray()
    res.json({ success: true, trades: userTrades })
  } catch (err) {
    console.error('History error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
