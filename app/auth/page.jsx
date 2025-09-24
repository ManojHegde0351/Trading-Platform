"use client"

import AuthForm from "@/components/auth-form"
import TradingLogo from "@/components/trading-logo"
import { Toaster } from "@/components/ui/sonner"

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-6">
      <Toaster position="top-right" />
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <TradingLogo />
          <h1 className="mt-6 text-3xl font-bold text-white">Welcome to TradePro</h1>
          <p className="mt-2 text-slate-400">Create an account or sign in to continue</p>
        </div>
        <AuthForm />
      </div>
    </div>
  )
}


