"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WalletCard } from "@/components/wallet-card"
import { MarketOverview } from "@/components/market-overview"
import { TradingPanel } from "@/components/trading-panel"
import { PortfolioOverview } from "@/components/portfolio-overview"
import { TradeHistory } from "@/components/trade-history"
import { TradeAnalytics } from "@/components/trade-analytics"
import { LogOut, BarChart3, Settings } from "lucide-react"
import { apiUrl } from '@/lib/apiClient'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [balance, setBalance] = useState(0)
  const [selectedStock, setSelectedStock] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('market')
  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const response = await fetch(apiUrl('/api/auth/me'), { credentials: 'include' })
      if (response.ok) {
        const userData = await response.json()
        setUser(userData)
        if (typeof userData.balance === 'number') setBalance(userData.balance)
      } else {
        console.warn("User not authenticated, redirecting to welcome page.")
        router.push("/")
      }
    } catch (error) {
      console.error("Auth check failed:", error)
      router.push("/")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch(apiUrl('/api/auth/logout'), { method: "POST", credentials: 'include' })
      router.push("/")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(180deg,#07101a,#06121b)' }}>
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-emerald-400">TradePro</h1>
            <span className="text-slate-400">Welcome, {user?.email}</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/analytics")}
              className="text-slate-400 hover:text-white"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
            {user?.role === "admin" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/admin")}
                className="text-slate-400 hover:text-white"
              >
                <Settings className="h-4 w-4 mr-2" />
                Admin
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-400 hover:text-white">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
  <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Wallet & Portfolio */}
          <div className="space-y-6">
            <WalletCard balance={balance} onBalanceUpdate={setBalance} />
            <PortfolioOverview />
          </div>

          {/* Center Column - Market & Trading */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-slate-800">
                <TabsTrigger value="market" className="data-[state=active]:bg-emerald-600">
                  Market
                </TabsTrigger>
                <TabsTrigger value="trading" className="data-[state=active]:bg-emerald-600">
                  Trading
                </TabsTrigger>
                <TabsTrigger value="history" className="data-[state=active]:bg-emerald-600">
                  History
                </TabsTrigger>
              </TabsList>

              <TabsContent value="market" className="mt-6">
                <MarketOverview onSelectStock={(stock) => {
                  setSelectedStock(stock)
                  setActiveTab('trading')
                }} />
              </TabsContent>

              <TabsContent value="trading" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <TradingPanel symbol={selectedStock?.symbol} currentPrice={selectedStock?.price} onBalanceUpdate={setBalance} onTradeComplete={() => setActiveTab('history')} />
                  </div>
                  <div className="lg:col-span-1">
                    <div className="space-y-4">
                      <div className="card p-4">
                        <div className="text-sm text-slate-400">Analytics for {selectedStock?.symbol ?? '—'}</div>
                      </div>
                      <div>
                        <TradeAnalytics symbol={selectedStock?.symbol} />
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="history" className="mt-6">
                <TradeHistory />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  )
}
