"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Plus, Minus, Settings, TrendingUp, TrendingDown } from "lucide-react";
import { apiUrl } from '@/lib/apiClient'

export function UserManagement() {
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [balanceAction, setBalanceAction] = useState("add");
  const [balanceAmount, setBalanceAmount] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(apiUrl('/api/admin/users'), { credentials: 'include' });
        const result = await response.json().catch(() => null);
        if (response.ok && result) {
          // Some servers return wrapped { success, users, summary }
          const payload = result.users ? result : { users: result }
          setUsers((payload.users || []).map((u) => ({
            // normalize to expected shape
            id: u.id || (u._id ? u._id.toString() : undefined),
            name: u.name || "Unknown",
            email: u.email || "",
            balance: Number(u.balance) || 0,
            totalTrades: Number(u.totalTrades) || 0,
            winRate: Number(u.winRate) || 0,
            totalProfit: Number(u.totalProfit) || 0,
            status: u.status || "active",
            createdAt: u.createdAt || new Date().toISOString(),
            lastActive: u.lastActive || new Date().toISOString(),
          })));
          setSummary(payload.summary || null);
        } else {
          console.error('Failed fetching admin users', result)
        }
      } catch (error) {
        console.error("Failed to fetch users:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleBalanceUpdate = async () => {
    if (!selectedUser || !balanceAmount) return;

    setIsUpdating(true);
    try {
      // Try the user-specific endpoint first
      let response = await fetch(apiUrl(`/api/admin/user/${selectedUser.id}/balance`), {
        method: "POST",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: balanceAction,
          amount: Number.parseFloat(balanceAmount),
        }),
      });

      // If not found, try the legacy reset-balance endpoint
      if (response.status === 404) {
        response = await fetch(apiUrl(`/api/admin/reset-balance`), {
          method: "POST",
          credentials: 'include',
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: selectedUser.id, balance: Number.parseFloat(balanceAmount) }),
        });
      }

      const result = await response.json().catch(() => null);

      if (response.ok) {
        // Update local state
        const updatedUsers = users.map((user) => {
          if (user.id === selectedUser.id) {
            const amount = Number.parseFloat(balanceAmount);
            const newBalance = balanceAction === "add" ? user.balance + amount : user.balance - amount;
            return { ...user, balance: Math.max(0, newBalance) };
          }
          return user;
        });
        setUsers(updatedUsers);
        setBalanceAmount("");
        alert(result?.message || "Balance updated")
      } else {
        alert(result?.error || "Failed to update balance");
      }
    } catch (error) {
      alert("Network error. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const formatCurrency = (value) => `$${value.toLocaleString()}`;
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            User Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading users...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      {summary && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalUsers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{summary.activeUsers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Suspended</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{summary.suspendedUsers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(summary.totalBalance)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Trades</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalTrades}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            All Users
          </CardTitle>
          <CardDescription>Manage user accounts and balances</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 border border-border/50 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{user.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {formatDate(user.createdAt)} • Last active {formatDate(user.lastActive)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(user.balance)}</p>
                    <p className="text-sm text-muted-foreground">
                      {user.totalTrades} trades • {user.winRate}% win rate
                    </p>
                    <p className={`text-sm ${user.totalProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {user.totalProfit >= 0 ? "+" : ""}
                      {formatCurrency(user.totalProfit)} P&L
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant={user.status === "active" ? "default" : "destructive"}>{user.status}</Badge>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setSelectedUser(user)}>
                          <Settings className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Manage User: {user.name}</DialogTitle>
                          <DialogDescription>Update user balance and account settings</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Current Balance</Label>
                              <p className="text-2xl font-bold">{formatCurrency(user.balance)}</p>
                            </div>
                            <div>
                              <Label>Total Trades</Label>
                              <p className="text-2xl font-bold">{user.totalTrades}</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label>Balance Action</Label>
                            <Select
                              value={balanceAction}
                              onValueChange={(value) => setBalanceAction(value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="add">Add Funds</SelectItem>
                                <SelectItem value="deduct">Deduct Funds</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label>Amount</Label>
                            <Input
                              type="number"
                              placeholder="Enter amount"
                              value={balanceAmount}
                              onChange={(e) => setBalanceAmount(e.target.value)}
                              min="0"
                              step="0.01"
                            />
                          </div>

                          <Button
                            onClick={handleBalanceUpdate}
                            disabled={isUpdating || !balanceAmount}
                            className="w-full"
                          >
                            {isUpdating ? "Updating..." : balanceAction === "add" ? "Add Funds" : "Deduct Funds"}
                            {balanceAction === "add" ? (
                              <Plus className="h-4 w-4 ml-2" />
                            ) : (
                              <Minus className="h-4 w-4 ml-2" />
                            )}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
