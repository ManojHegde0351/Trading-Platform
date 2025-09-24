"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, Calendar } from "lucide-react";
import { apiUrl } from '@/lib/apiClient'

export function StockChart({ symbol }) {
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState("30d");

  useEffect(() => {
    const fetchChartData = async () => {
      setIsLoading(true);
      try {
  const response = await fetch(apiUrl(`/api/market/chart/${symbol}?period=${period}`), { credentials: 'include' });
        const result = await response.json();
        if (result.success) setChartData(result.data);
      } catch (error) {
        console.error("Failed to fetch chart data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (symbol) fetchChartData();
  }, [symbol, period]);

  const formatDate = (timestamp) => new Date(timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const formatPrice = (value) => `$${value.toFixed(2)}`;

  if (!symbol) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Stock Chart</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="mb-2 text-muted-foreground">Select a stock to view its price chart</p>
            <p className="text-sm text-muted-foreground">Click on a stock from the market overview to view its chart</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{symbol} Price Chart</CardTitle>
        <CardDescription>Historical price data and trends</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          {["7d", "30d", "90d"].map((p) => (
            <Button key={p} size="sm" variant={period === p ? "default" : "outline"} onClick={() => setPeriod(p)}>
              {p}
            </Button>
          ))}
        </div>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading chart data...</p>
          </div>
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="timestamp" tickFormatter={formatDate} axisLine={false} tickLine={false} className="text-xs" />
                <YAxis domain={["auto", "auto"]} tickFormatter={formatPrice} axisLine={false} tickLine={false} className="text-xs" />
                <Tooltip
                  formatter={(value) => formatPrice(value)}
                  labelFormatter={formatDate}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Line type="monotone" dataKey="close" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
