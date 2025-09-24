"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp } from "lucide-react";

export function PerformanceChart() {
  const [data, setData] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
  const response = await fetch(apiUrl('/api/analytics/performance'), { credentials: 'include' });
        const result = await response.json();
        if (result.success) {
          setData(result.data);
          setMetrics(result.metrics);
        }
      } catch (error) {
        console.error("Failed to fetch performance data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPerformance();
  }, []);

  const formatCurrency = (value) => value.toFixed(2);
  const formatPercent = (value) => (value > 0 ? value.toFixed(2) : value.toFixed(2));
  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" /> Portfolio Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading performance data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!metrics) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" /> Portfolio Performance
        </CardTitle>
        <CardDescription>30-day portfolio value and performance metrics</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">Total Return</p>
            <p className={`text-lg font-bold ${metrics.totalReturn > 0 ? "text-green-600" : "text-red-600"}`}>
              {formatPercent(metrics.totalReturnPercent)}%
            </p>
          </div>
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">Win Rate</p>
            <p className="text-lg font-bold">{metrics.winRate.toFixed(1)}%</p>
          </div>
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">Max Drawdown</p>
            <p className="text-lg font-bold text-red-600">-{metrics.maxDrawdown.toFixed(2)}%</p>
          </div>
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">Total Trades</p>
            <p className="text-lg font-bold">{metrics.totalTrades}</p>
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="date" tickFormatter={formatDate} axisLine={false} tickLine={false} className="text-xs" />
              <YAxis tickFormatter={formatCurrency} axisLine={false} tickLine={false} className="text-xs" />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                labelFormatter={(date) =>
                  new Date(date).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })
                }
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="portfolioValue"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "hsl(var(--primary))" }}
                name="Portfolio Value"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
