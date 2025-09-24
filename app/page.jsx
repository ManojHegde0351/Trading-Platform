import TradingLogo from "@/components/trading-logo"
import Link from "next/link"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">
      <header className="container mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <TradingLogo />
          <span className="text-xl font-semibold">TradePro</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/auth" className="px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500">Get Started</Link>
        </nav>
      </header>

      <section className="container mx-auto px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
            Trade smarter with real‑time insights and a beautiful experience
          </h1>
          <p className="mt-4 text-slate-300 max-w-prose">
            Practice strategies, analyze performance, manage a virtual portfolio, and execute simulated trades with
            low latency. Built for learning and loving the markets.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/auth" className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-medium">
              Create your account
            </Link>
            <Link href="/analytics" className="px-6 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 font-medium">
              Explore analytics
            </Link>
          </div>
          <ul className="mt-10 grid sm:grid-cols-2 gap-4 text-slate-300">
            <li className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">Live market overview</li>
            <li className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">Paper trading engine</li>
            <li className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">Portfolio performance</li>
            <li className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">Advanced analytics</li>
          </ul>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
          <div className="aspect-video rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-300/5 border border-emerald-700/30 grid place-items-center">
            {/* simple animated sparkline SVG as lightweight interactive preview */}
            <svg viewBox="0 0 200 80" className="w-11/12 h-3/4">
              <defs>
                <linearGradient id="g1" x1="0" x2="1">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.05" />
                </linearGradient>
              </defs>
              <rect x="0" y="0" width="200" height="80" rx="10" fill="url(#g1)" />
              <polyline id="line" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" points="0,60 20,50 40,52 60,40 80,44 100,30 120,36 140,28 160,34 180,22 200,28" />
              <circle cx="200" cy="28" r="3.5" fill="#7c3aed">
                <animate attributeName="r" values="3.5;6;3.5" dur="1.6s" repeatCount="indefinite" />
              </circle>
              {/* animated dash offset to make the line appear drawing */}
              <style>{`#line{stroke-dasharray: 300; stroke-dashoffset: 300; animation: dash 2s ease forwards infinite alternate;} @keyframes dash{to{stroke-dashoffset:0}}`}</style>
            </svg>
          </div>
        </div>
      </section>
    </main>
  )
}
