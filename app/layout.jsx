import { Inter } from "next/font/google";
import "./globals.css";
import GlobalProgress from "@/components/global-progress";
import PageTransition from "@/components/page-transition";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "TradePro - Virtual Trading Platform",
  description: "Professional virtual trading platform with real-time market data",
  generator: "v0.app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className}`}>
        <div className="min-h-screen" style={{ background: 'linear-gradient(180deg,#07101a,#06121b)' }}>
          {/* Top header for mobile and desktop */}
          <header className="w-full border-b border-slate-800 bg-transparent backdrop-blur-sm">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <a href="/" className="text-lg font-bold text-white">TradePro</a>

                {/* Boxed-style nav buttons placed next to brand (left) */}
                <nav className="hidden md:flex items-center gap-2">
                  <a href="/dashboard" className="text-sm text-slate-200 bg-slate-900/40 hover:bg-slate-800/60 px-3 py-1.5 rounded-md border border-slate-700 shadow-sm transition-colors">Dashboard</a>
                  <a href="/market" className="text-sm text-slate-200 bg-slate-900/40 hover:bg-slate-800/60 px-3 py-1.5 rounded-md border border-slate-700 shadow-sm transition-colors">Market</a>
                  <a href="/trading" className="text-sm text-slate-200 bg-slate-900/40 hover:bg-slate-800/60 px-3 py-1.5 rounded-md border border-slate-700 shadow-sm transition-colors">Trading</a>
                  <a href="/analytics" className="text-sm text-slate-200 bg-slate-900/40 hover:bg-slate-800/60 px-3 py-1.5 rounded-md border border-slate-700 shadow-sm transition-colors">Analytics</a>
                  <a href="/wallet" className="text-sm text-slate-200 bg-slate-900/40 hover:bg-slate-800/60 px-3 py-1.5 rounded-md border border-slate-700 shadow-sm transition-colors">Wallet</a>
                  <a href="/admin" className="text-sm text-slate-200 bg-slate-900/40 hover:bg-slate-800/60 px-3 py-1.5 rounded-md border border-slate-700 shadow-sm transition-colors">Admin</a>
                </nav>
              </div>

              {/* right-side area left intentionally empty for a cleaner header */}
              <div className="flex items-center">
                {/* reserved for profile / utilities in future */}
              </div>
            </div>
          </header>

          <div className="flex">
            {/* Sidebar - visible on md+ */}
            <aside className="hidden md:flex md:w-64 flex-col p-4 gap-4" style={{ background: 'transparent' }}>
              <div className="card" style={{ padding: 12 }}>
                <h2 className="text-white font-semibold">Navigation</h2>
                <nav className="mt-4 flex flex-col gap-3 text-slate-300">
                  <a href="/" className="hover:text-white">Home</a>
                </nav>
              </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 overflow-y-auto">
              <GlobalProgress />
              <div className="container mx-auto px-4"><PageTransition>{children}</PageTransition></div>
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}
