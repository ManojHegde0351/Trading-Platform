"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { toast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"
import { apiUrl } from '@/lib/apiClient'

export default function AuthForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const router = useRouter()

  const handleSubmit = async (event, isLogin) => {
    event.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    const formData = new FormData(event.target)
    const email = formData.get("email")
    const password = formData.get("password")
    const name = isLogin ? undefined : formData.get("name")

    try {
      const endpoint = isLogin ? apiUrl('/api/auth/login') : apiUrl('/api/auth/signup')
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(isLogin ? { email, password } : { name, email, password }),
      })

      const data = await response.json()

      if (response.ok) {
        if (isLogin) {
          toast({ title: "Signed in", description: "Welcome back to TradePro!" })
          router.push("/dashboard")
        } else {
          setSuccess("")
          toast({ title: "Account created", description: "You can now sign in to your dashboard." })
        }
      } else {
        setError(data.error || "An error occurred")
        toast({ title: "Something went wrong", description: data.error || "Please try again.", })
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white">Get Started</CardTitle>
        <CardDescription className="text-slate-400">Sign in to your account or create a new one</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-700">
            <TabsTrigger value="login" className="data-[state=active]:bg-emerald-600">
              Sign In
            </TabsTrigger>
            <TabsTrigger value="signup" className="data-[state=active]:bg-emerald-600">
              Sign Up
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={(e) => handleSubmit(e, true)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-slate-300">
                  Email
                </Label>
                <Input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  className="bg-slate-700 border-slate-600 text-white"
                  placeholder="Enter your email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-slate-300">
                  Password
                </Label>
                <Input
                  id="login-password"
                  name="password"
                  type="password"
                  required
                  className="bg-slate-700 border-slate-600 text-white"
                  placeholder="Enter your password"
                />
              </div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signup-name" className="text-slate-300">
                  Name
                </Label>
                <Input
                  id="signup-name"
                  name="name"
                  type="text"
                  required
                  className="bg-slate-700 border-slate-600 text-white"
                  placeholder="Enter your name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email" className="text-slate-300">
                  Email
                </Label>
                <Input
                  id="signup-email"
                  name="email"
                  type="email"
                  required
                  className="bg-slate-700 border-slate-600 text-white"
                  placeholder="Enter your email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password" className="text-slate-300">
                  Password
                </Label>
                <Input
                  id="signup-password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  className="bg-slate-700 border-slate-600 text-white"
                  placeholder="Create a password"
                />
              </div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Account
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        {error && (
          <Alert className="mt-4 border-red-500 bg-red-500/10">
            <AlertDescription className="text-red-400">{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mt-4 border-emerald-500 bg-emerald-500/10">
            <AlertDescription className="text-emerald-400">{success}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
