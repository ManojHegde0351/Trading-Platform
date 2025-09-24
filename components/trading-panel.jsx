"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, TrendingDown, Calculator } from "lucide-react";
import { apiUrl } from '@/lib/apiClient'
import Spinner from './ui/spinner'

export function TradingPanel({ symbol, currentPrice, onBalanceUpdate, onTradeComplete }) {
  // navigation is delegated to parent via onTradeComplete callback
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [quantity, setQuantity] = useState("");

  const calculateTotal = (qty, price) => {
    const total = qty * price;
    const commission = total * 0.001; // 0.1% commission
    return { total, commission, totalWithCommission: total + commission };
  };

  const handleTrade = async (type) => {
    setIsLoading(true);
    setError("");
    setSuccess("");
    const qty = Number.parseFloat(quantity);
    if (!qty || qty <= 0) {
      setError("Please enter a valid quantity");
      setIsLoading(false);
      return;
    }

    try {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('global-loading-start'))
        window.dispatchEvent(new Event('global-loading-blocking-start'))
      }
      // Primary attempt (same-origin / Next API)
      let resp = await fetch(apiUrl(`/api/trading/${type}`), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol, quantity: qty, price: currentPrice }),
      });
      // If primary attempt failed (404 or other non-ok), try fallback host (Express)
      if (!resp.ok) {
        console.debug('Primary trading API returned', resp.status, 'retrying fallback...')
        const fallbackBase = process?.env?.NEXT_PUBLIC_API_BASE || 'http://localhost:4000'
        try {
          const fallbackUrl = `${fallbackBase.replace(/\/$/, '')}/api/trading/${type}`
          resp = await fetch(fallbackUrl, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ symbol, quantity: qty, price: currentPrice }),
          })
        } catch (fbErr) {
          console.error('Fallback trading API request failed', fbErr)
        }
      }

      const result = await resp.json();

      if (resp.ok && result.success) {
        setSuccess(result.message || "Trade completed");
        if (typeof onBalanceUpdate === "function") onBalanceUpdate(result.newBalance);
        setQuantity(""); // Reset form
        // Notify parent that trade completed so parent can decide navigation / tab switch
        if (typeof onTradeComplete === 'function') onTradeComplete(result)
      } else {
        setError(result.error || "Trade failed");
      }
    } catch (err) {
      console.error("handleTrade error:", err);
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('global-loading-blocking-stop'))
        window.dispatchEvent(new Event('global-loading-stop'))
      }
    }
  };

  if (!symbol) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Trading Panel</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Select a stock to start trading</p>
          <p>Click on a stock from the market overview to start trading</p>
        </CardContent>
      </Card>
    );
  }

  const qty = Number.parseFloat(quantity) || 0;
  const { total, commission, totalWithCommission } = calculateTotal(qty, currentPrice);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trade {symbol}</CardTitle>
        <CardDescription>Current Price: ${currentPrice.toFixed(2)}</CardDescription>
      </CardHeader>
      <CardContent>
        {(error || success) && <p className="mb-2 text-red-600">{error || success}</p>}
        <Label htmlFor="quantity">Quantity</Label>
        <Input
          id="quantity"
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          min="1"
          step="1"
          disabled={isLoading}
        />
        {qty > 0 && (
          <div className="my-4 p-4 border border-muted rounded">
            <h3 className="font-semibold mb-2">Order Summary</h3>
            <p>Shares: {qty}</p>
            <p>Price per share: ${currentPrice.toFixed(2)}</p>
            <p>Subtotal: ${total.toFixed(2)}</p>
            <p>Commission (0.1%): ${commission.toFixed(2)}</p>
            <p>Total: ${totalWithCommission.toFixed(2)}</p>
          </div>
        )}
        <Button
          onClick={() => handleTrade("buy")}
          className="w-full mb-2 flex items-center justify-center"
          disabled={isLoading || qty <= 0}
        >
          {isLoading ? <Spinner size={1.2} /> : `Buy ${qty} Shares`}
        </Button>
        <Button
          onClick={() => handleTrade("sell")}
          variant="outline"
          className="w-full"
          disabled={isLoading || qty <= 0}
        >
          {isLoading ? <Spinner size={1.2} /> : `Sell ${qty} Shares`}
        </Button>
      </CardContent>
    </Card>
  );
}
