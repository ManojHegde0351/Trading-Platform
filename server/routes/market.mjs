import express from 'express'
import * as alphaPkg from '../../lib/alphaVantage.js'

const AlphaVantageAPI = alphaPkg?.AlphaVantageAPI ?? alphaPkg?.default?.AlphaVantageAPI ?? alphaPkg

const router = express.Router()

const POPULAR_SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA', 'META', 'NFLX']

router.get('/prices', async (req, res) => {
  try {
    const pricePromises = POPULAR_SYMBOLS.map((s) => AlphaVantageAPI.getQuote(s))
    const prices = await Promise.all(pricePromises)
    res.json({ success: true, data: prices, timestamp: new Date().toISOString() })
  } catch (err) {
    console.error('Market prices error:', err)
    res.status(500).json({ error: 'Failed to fetch market prices' })
  }
})

export default router
