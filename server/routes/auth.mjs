import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { ObjectId } from 'mongodb'
import clientPromise from '../../lib/mongodb.js'

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password are required' })
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' })

    const client = await clientPromise
    const db = client.db('trading-platform')
    const users = db.collection('users')

    const existing = await users.findOne({ email })
    if (existing) return res.status(409).json({ error: 'User already exists with this email' })

    const hashed = await bcrypt.hash(password, 12)
    const newUser = { name, email, password: hashed, balance: 10000, role: 'user', createdAt: new Date(), updatedAt: new Date() }
    const result = await users.insertOne(newUser)

    const token = jwt.sign({ userId: result.insertedId.toString(), email, role: 'user' }, JWT_SECRET, { expiresIn: '24h' })

    res.cookie('auth-token', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 24 * 3600 * 1000 })

    res.json({ success: true, user: { id: result.insertedId, email, name, role: 'user', balance: 10000 } })
  } catch (err) {
    console.error('Signup error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' })

    const client = await clientPromise
    const db = client.db('trading-platform')
    const users = db.collection('users')

    const user = await users.findOne({ email })
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' })

    const token = jwt.sign({ userId: user._id.toString(), email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' })

    res.cookie('auth-token', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 24 * 3600 * 1000 })

    res.json({ success: true, user: { id: user._id, email: user.email, name: user.name, role: user.role, balance: user.balance } })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('auth-token')
  res.json({ success: true })
})

// Me
router.get('/me', async (req, res) => {
  try {
    const token = req.cookies['auth-token']
    console.log('[auth.me] received cookie:', typeof token === 'string' ? `${token.slice(0,40)}... (len=${token.length})` : token)
    if (!token) return res.status(401).json({ error: 'No token provided' })

    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
    } catch (verr) {
      console.error('[auth.me] jwt.verify error:', verr && verr.message)
      throw verr
    }
    const client = await clientPromise
    const db = client.db('trading-platform')
  const user = await db.collection('users').findOne({ _id: new ObjectId(decoded.userId) }, { projection: { password: 0 } })
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json(user)
  } catch (err) {
    console.error('Auth verification error:', err)
    res.status(401).json({ error: 'Invalid token' })
  }
})

export default router
