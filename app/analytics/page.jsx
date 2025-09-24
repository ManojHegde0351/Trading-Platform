"use client";

import { useEffect, useState } from "react";
import { apiUrl } from '@/lib/apiClient';
import { Button } from "@/components/ui/button";
import TradingLogo from "@/components/trading-logo";
import { PerformanceChart } from "@/components/performance-chart";
import { TradeAnalytics } from "@/components/trade-analytics";
import { LogOut, BarChart3 } from "lucide-react";

export default function AnalyticsPage() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(apiUrl('/api/auth/me'), { credentials: 'include' });
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          window.location.href = "/";
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        window.location.href = "/";
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
  await fetch(apiUrl('/api/auth/logout'), { method: "POST", credentials: 'include' });
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <TradingLogo />
              <div>
                <h1 className="text-xl font-bold">Analytics Dashboard</h1>
                <p className="text-sm text-muted-foreground">Comprehensive trading performance analysis</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={() => (window.location.href = "/dashboard")}>
                Back to Dashboard
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Trading Performance Analysis</h2>
          </div>
          <p className="text-muted-foreground">
            Detailed insights into your trading performance, risk metrics, and portfolio analytics.
          </p>
        </div>

        <div className="space-y-8">
          <PerformanceChart />
          <TradeAnalytics />
        </div>
      </main>
    </div>
  );
}
