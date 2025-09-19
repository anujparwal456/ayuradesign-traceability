"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AyuraLogo } from "@/components/ayura-logo"
import { ArrowLeft, QrCode } from "lucide-react"
import Link from "next/link"

export default function ConsumerPortal() {
  const router = useRouter()

  // Redirect to home page after a brief moment
  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/#verify")
    }, 2000)
    
    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <AyuraLogo />
            <Link href="/login">
              <Button variant="outline">Professional Login</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          <Card className="border-border/50 shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <QrCode className="h-6 w-6" />
                Product Verification
              </CardTitle>
              <CardDescription>Redirecting to our main verification page...</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center space-y-4">
                <p className="text-lg text-muted-foreground">
                  Our product verification feature is now integrated into the main page for easier access.
                </p>
                <div className="animate-pulse mb-4">
                  <div className="h-2 bg-primary/20 rounded-full">
                    <div className="h-2 bg-primary rounded-full w-1/2"></div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Redirecting in 2 seconds...</p>
                </div>
                <div className="flex justify-center gap-4">
                  <Link href="/#verify">
                    <Button>
                      <QrCode className="h-4 w-4 mr-2" />
                      Go to Product Verification
                    </Button>
                  </Link>
                  <Link href="/">
                    <Button variant="outline">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Home
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}