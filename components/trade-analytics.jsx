"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

export function TradeAnalytics({ symbol }) {
  const [analytics, setAnalytics] = useState(null);
  const [topSymbols, setTopSymbols] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
  const response = await fetch(apiUrl(`/api/analytics/trading${symbol ? `?symbol=${encodeURIComponent(symbol)}` : ''}`), { credentials: 'include' });
        const result = await response.json();
        if (result.success) {
          setAnalytics(result.analytics);
          setTopSymbols(result.topSymbols);
        }
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const formatCurrency = (value) => `$${value.toFixed(2)}`;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Trade Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading analytics...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analytics) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" /> Trade Analytics
        </CardTitle>
        <CardDescription>Performance and profitability metrics</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">Win Rate</p>
            <p className="text-lg font-bold">{analytics.winRate}%</p>
            <p className="text-xs text-muted-foreground">{analytics.winningTrades} wins</p>
          </div>
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">Profit Factor</p>
            <p className="text-lg font-bold">{analytics.profitFactor}</p>
            <p className="text-xs text-muted-foreground">Gross profit / Gross loss</p>
          </div>
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">Avg Win</p>
            <p className="text-lg font-bold">{formatCurrency(analytics.avgWin)}</p>
            <p className="text-xs text-muted-foreground">Per winning trade</p>
          </div>
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">Avg Loss</p>
            <p className="text-lg font-bold">{formatCurrency(analytics.avgLoss)}</p>
            <p className="text-xs text-muted-foreground">Per losing trade</p>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold my-4">Top Traded Symbols</h3>
          {topSymbols.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">No symbol data available</div>
          ) : (
            <div className="space-y-2">
              {topSymbols.map((symbol) => (
                <div
                  key={symbol.symbol}
                  className="flex items-center justify-between bg-muted p-2 rounded-lg"
                >
                  <span className="font-medium">{symbol.symbol}</span>
                  <span>{symbol.trades} trades</span>
                  <span className={`font-bold ${symbol.profit > 0 ? "text-green-600" : "text-red-600"}`}>
                    {formatCurrency(symbol.profit)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
