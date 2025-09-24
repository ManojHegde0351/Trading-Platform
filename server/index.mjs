import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import bodyParser from 'body-parser'
import dotenv from 'dotenv'

dotenv.config()

import authRoutes from './routes/auth.mjs'
import marketRoutes from './routes/market.mjs'
import tradingRoutes from './routes/trading.mjs'
import walletRoutes from './routes/wallet.mjs'
import adminRoutes from './routes/admin.mjs'
import analyticsRoutes from './routes/analytics.mjs'

const app = express()
const PORT = process.env.EXPRESS_PORT || 4000

// Allow requests from the frontend origin during development
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000', credentials: true }))
app.use(cookieParser())
app.use(bodyParser.json())

// Mount routes under /api
app.use('/api/auth', authRoutes)
app.use('/api/market', marketRoutes)
app.use('/api/trading', tradingRoutes)
app.use('/api/wallet', walletRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/analytics', analyticsRoutes)

app.get('/', (req, res) => {
  res.json({ message: 'Express API running' })
})

app.listen(PORT, () => {
  console.log(`Express API listening on http://localhost:${PORT}`)
})
