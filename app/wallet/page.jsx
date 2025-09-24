"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { WalletCard } from "@/components/wallet-card"
import { apiUrl } from '@/lib/apiClient'

export default function WalletPage() {
  const [user, setUser] = useState(null)
  const [balance, setBalance] = useState(0)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(apiUrl('/api/auth/me'), { credentials: 'include' })
        if (response.ok) {
          const userData = await response.json()
          setUser(userData)
          if (typeof userData.balance === 'number') setBalance(userData.balance)
        } else {
          router.push('/')
        }
      } catch (e) {
        router.push('/')
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
  }, [])

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(180deg,#07101a,#06121b)' }}>
      <main className="container mx-auto px-4 py-8">
        <WalletCard balance={balance} onBalanceUpdate={setBalance} />
      </main>
    </div>
  )
}
