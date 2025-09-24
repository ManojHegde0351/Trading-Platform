"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, ShoppingCart, TrendingDown } from "lucide-react";

export function TradeHistory() {
  const [trades, setTrades] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTrades = async () => {
      try {
  const response = await fetch(apiUrl('/api/trading/history'), { credentials: 'include' });
        const result = await response.json();
        if (result.success) setTrades(result.trades);
      } catch (error) {
        console.error("Failed to fetch trade history:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTrades();
  }, []);

  const formatDate = (timestamp) =>
    new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const getTradeIcon = (type) =>
    type === "buy"
      ? <ShoppingCart className="h-4 w-4 text-green-600" />
      : <TrendingDown className="h-4 w-4 text-red-600" />;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <History className="h-5 w-5 inline-block mr-2" />
            Trade History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading trades...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <History className="h-5 w-5 inline-block mr-2" />
          Trade History
        </CardTitle>
        <CardDescription>Your recent trading activity</CardDescription>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No trades yet</div>
        ) : (
          <div className="space-y-4">
            {trades.map((trade) => (
              <div
                key={trade.id}
                className="flex items-center justify-between p-3 border border-border/50 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {getTradeIcon(trade.type)}
                  <div>
                    <div className="font-semibold">
                      {trade.type.toUpperCase()} {trade.quantity} {trade.symbol}
                    </div>
                    <div className="text-xs text-muted-foreground">{formatDate(trade.timestamp)}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">${(trade.totalCost || trade.totalValue || 0).toFixed(2)}</div>
                  <div className="text-xs">@ ${trade.price.toFixed(2)}</div>
                  <Badge variant={trade.status === "completed" ? "default" : "destructive"}>{trade.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
