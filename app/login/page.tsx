"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AyuraLogo } from "@/components/ayura-logo"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { toast } from 'sonner'

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("")
  const router = useRouter()
  const { login, loading } = useAuth()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !password || !role) {
      toast.error("Please fill in all fields")
      return
    }

    try {
      const success = await login(email, password, role.toUpperCase())
      
      if (success) {
        toast.success(`Welcome! Redirecting to ${role} dashboard...`)
        
        // Redirect to role-specific dashboard
        setTimeout(() => {
          switch (role) {
            case "hub":
              router.push("/hub")
              break
            case "manufacturer":
              router.push("/manufacturer")
              break
            case "lab":
              router.push("/lab")
              break
            case "regulator":
              router.push("/regulator")
              break
            case "consumer":
              router.push("/consumer")
              break
          }
        }, 1000)
      } else {
        toast.error("Invalid credentials")
      }
    } catch (error) {
      toast.error("Login failed. Please try again.")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Back to Home */}
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        {/* Header */}
        <div className="text-center space-y-4">
          <AyuraLogo className="justify-center" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Ayurvedic Herb Traceability System</h1>
            <p className="text-muted-foreground mt-2">Secure blockchain-based herb tracking</p>
          </div>
        </div>

        {/* Login Form */}
        <Card className="border-border/50 shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl text-center">Sign In</CardTitle>
            <CardDescription className="text-center">Enter your credentials to access your dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email / ID</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email or ID"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select value={role} onValueChange={setRole} required>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hub">Hub</SelectItem>
                    <SelectItem value="manufacturer">Manufacturer</SelectItem>
                    <SelectItem value="lab">Lab</SelectItem>
                    <SelectItem value="regulator">Regulator</SelectItem>
                    <SelectItem value="consumer">Consumer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={!email || !password || !role || loading}
              >
                {loading ? "Signing in..." : "Login"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Demo Instructions */}
        <Card className="border-dashed border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <h3 className="font-semibold text-sm mb-2">Demo Credentials</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Email:</strong> demo@ayura.com</p>
              <p><strong>Password:</strong> demo123</p>
              <p><strong>Roles:</strong> Works with any role selection</p>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              Select your role above and use these credentials to explore the system.
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground">
          <p>Powered by blockchain technology</p>
          <p className="mt-1">© 2024 Ayura Design. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
