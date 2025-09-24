"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, Plus, Minus, Wallet } from "lucide-react";
import { apiUrl } from '@/lib/apiClient'

export function WalletCard({ balance, onBalanceUpdate }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleTransaction = async (type, amount) => {
    setIsLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch(apiUrl(`/api/wallet/${type}`), {
        method: "POST",
        credentials: 'include',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      let result = null
      try { result = await response.json() } catch (e) { /* ignore json parse errors */ }

      if (response.ok) {
        setSuccess(result?.message || 'Success');
        if (typeof onBalanceUpdate === 'function') onBalanceUpdate(result?.newBalance ?? balance);
        return;
      }

      // If we got a 404 from the same-origin endpoint, try the Express fallback on localhost:4000
      if (response.status === 404) {
        try {
          const fallbackUrl = `${window.location.protocol}//${window.location.hostname}:4000/api/wallet/${type}`
          const fallbackResp = await fetch(fallbackUrl, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount }),
          })
          const fallbackResult = await fallbackResp.json().catch(() => null)
          if (fallbackResp.ok) {
            setSuccess(fallbackResult?.message || 'Success')
            if (typeof onBalanceUpdate === 'function') onBalanceUpdate(fallbackResult?.newBalance ?? balance)
            return
          }
          setError(fallbackResult?.error || 'Transaction failed')
          return
        } catch (err) {
          console.error('Fallback wallet transaction error', err)
        }
      }

      setError(result?.error || "Transaction failed");
    } catch (err) {
      console.error('wallet transaction error', err);
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e, type) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const amount = Number.parseFloat(formData.get("amount"));
    if (!amount || amount <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    await handleTransaction(type, amount);
    e.target.reset();
  };

  const safeBalance = Number(balance ?? 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Virtual Wallet
        </CardTitle>
        <CardDescription>Manage your virtual trading balance</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 text-2xl font-bold">${safeBalance.toLocaleString()}</div>
        <Tabs defaultValue="deposit" className="space-y-4">
          <TabsList>
            <TabsTrigger value="deposit">
              <Plus className="h-4 w-4 mr-2" />
              Deposit
            </TabsTrigger>
            <TabsTrigger value="withdraw">
              <Minus className="h-4 w-4 mr-2" />
              Withdraw
            </TabsTrigger>
          </TabsList>
          <TabsContent value="deposit">
            <form onSubmit={(e) => handleSubmit(e, "deposit")} className="space-y-4">
              <Label htmlFor="deposit-amount">Amount to Deposit</Label>
              <Input id="deposit-amount" name="amount" type="number" min="0" step="0.01" />
              <p className="text-sm text-muted-foreground">Maximum: $50,000 per transaction</p>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Processing..." : "Deposit Funds"}
              </Button>
            </form>
          </TabsContent>
          <TabsContent value="withdraw">
            <form onSubmit={(e) => handleSubmit(e, "withdraw")} className="space-y-4">
              <Label htmlFor="withdraw-amount">Amount to Withdraw</Label>
              <Input id="withdraw-amount" name="amount" type="number" min="0" step="0.01" />
              <p className="text-sm text-muted-foreground">Available: ${balance.toLocaleString()}</p>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Processing..." : "Withdraw Funds"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
        {(error || success) && (
          <p className={`mt-4 ${error ? "text-red-600" : "text-green-600"}`}>{error || success}</p>
        )}
      </CardContent>
    </Card>
  );
}
