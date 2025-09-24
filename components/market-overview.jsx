"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, BarChart3, RefreshCw } from "lucide-react";
import { apiUrl } from '@/lib/apiClient'

export function MarketOverview({ onSelectStock }) {
  const [stocks, setStocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchMarketData = async () => {
    try {
  const response = await fetch(apiUrl('/api/market/prices'));
  const result = await response.json();
      if (result.success) {
        setStocks(result.data);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error("Failed to fetch market data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketData();
    const interval = setInterval(fetchMarketData, 30000);
    return () => clearInterval(interval);
  }, []);
  
  // Demo stock selection (client-side list)
  const [selectedSymbol, setSelectedSymbol] = useState(stocks[0]?.symbol || 'AAPL');

  const formatPrice = (price) => `$${price.toFixed(2)}`;
  const formatChange = (change) => `${change >= 0 ? "+" : ""}${change.toFixed(2)}`;
  const formatPercent = (percent) => {
    const numericPercent = parseFloat(percent);
    return `${numericPercent >= 0 ? "+" : ""}${numericPercent.toFixed(2)}%`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Market Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading market data...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle>Market Overview</CardTitle>
        {lastUpdate && <span className="text-sm text-muted-foreground">Last updated: {lastUpdate.toLocaleTimeString()}</span>}
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-4">
          <div>
            <label className="text-sm text-muted-foreground mr-2">Choose stock:</label>
            <select
              value={selectedSymbol}
              onChange={(e) => {
                  const sym = e.target.value;
                  setSelectedSymbol(sym);
                  if (onSelectStock) {
                    const s = stocks.find((x) => x.symbol === sym);
                    if (s) onSelectStock(s);
                  }
                }}
              className="bg-transparent border border-border/50 rounded px-2 py-1 text-sm"
            >
              {stocks.map((s) => (
                <option key={s.symbol} value={s.symbol}>
                  {s.symbol} - {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={fetchMarketData}>
              <RefreshCw className="h-4 w-4 mr-1" /> Refresh
            </Button>
            {lastUpdate && <span className="text-sm text-muted-foreground">Last updated: {lastUpdate.toLocaleTimeString()}</span>}
          </div>
        </div>
        <div className="space-y-2">
          {stocks.map((stock) => (
            <div
              key={stock.symbol}
              className="flex items-center justify-between p-2 cursor-pointer hover:bg-muted rounded"
              onClick={() => onSelectStock && onSelectStock(stock)}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  {stock.symbol.slice(0, 2)}
                </div>
                <div>
                  <p className="font-semibold">{stock.symbol}</p>
                  <p className="text-xs text-muted-foreground">{stock.name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold">{formatPrice(stock.price)}</p>
                <div className="flex items-center justify-end gap-2">
                  {stock.change >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <Badge variant={stock.change >= 0 ? "default" : "destructive"}>
                    {formatChange(stock.change)} ({formatPercent(stock.changePercent)})
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
