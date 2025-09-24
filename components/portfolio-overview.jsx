"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Briefcase, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";

export function PortfolioOverview() {
  const [portfolio, setPortfolio] = useState([]);
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPortfolio = async () => {
    try {
  const response = await fetch(apiUrl('/api/trading/portfolio'), { credentials: 'include' });
      const result = await response.json();
      if (result.success) {
        setPortfolio(result.portfolio);
        setSummary(result.summary);
      }
    } catch (error) {
      console.error("Failed to fetch portfolio:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
    const interval = setInterval(fetchPortfolio, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (value) => value.toFixed(2);
  const formatPercent = (percent) => (percent > 0 ? percent.toFixed(2) : percent.toFixed(2)); 

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" /> Portfolio
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading portfolio...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!summary) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" /> Portfolio
          </CardTitle>
          <CardDescription>Your current positions and performance</CardDescription>
          <div>
            <Button variant="outline" size="sm" onClick={fetchPortfolio}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Value</p>
              <p className="text-2xl font-bold">{formatCurrency(summary.totalValue)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Gain/Loss</p>
              <div className="flex items-center gap-2">
                {summary.totalGainLoss > 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
                <span className={`text-2xl font-bold ${summary.totalGainLoss > 0 ? "text-green-600" : "text-red-600"}`}>
                  {formatCurrency(summary.totalGainLoss)}
                </span>
                <Badge variant={summary.totalGainLoss > 0 ? "default" : "destructive"}>
                  {formatPercent(summary.totalGainLossPercent)}%
                </Badge>
              </div>
            </div>
          </div>
        </div>
        {portfolio.length === 0 ? (
          <div className="text-center py-8">
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No positions yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Start trading to build your portfolio
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {portfolio.map((position) => (
              <div key={position.symbol} className="flex items-center justify-between p-4 border border-border/50 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">
                      {position.symbol.slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">{position.symbol}</p>
                    <p className="text-sm text-muted-foreground">
                      {position.quantity} shares @ {formatCurrency(position.avgPrice)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatCurrency(position.totalValue)}</p>
                  <div className="flex items-center gap-2">
                    {position.gainLoss > 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <Badge variant={position.gainLoss > 0 ? "default" : "destructive"}>
                      {formatCurrency(position.gainLoss)} ({formatPercent(position.gainLossPercent)}%)
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
