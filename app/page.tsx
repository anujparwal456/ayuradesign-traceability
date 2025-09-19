"use client"

import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AyuraLogo } from "@/components/ayura-logo"
import { ProductVerification } from "@/components/product-verification"
import { ArrowRight, Shield, Users, Leaf, QrCode, Smartphone, Globe, CheckCircle, Star } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/10 to-background">
      {/* Navigation */}
      <nav className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <AyuraLogo />
            <div className="hidden md:flex items-center space-x-8">
              <Link href="#about" className="text-muted-foreground hover:text-primary transition-colors">
                About Us
              </Link>
              <Link href="#verify" className="text-muted-foreground hover:text-primary transition-colors">
                Verify Product
              </Link>
              <Link href="#features" className="text-muted-foreground hover:text-primary transition-colors">
                Explore Ayura
              </Link>
              <Link href="#impact" className="text-muted-foreground hover:text-primary transition-colors">
                Impact
              </Link>
              <Link href="#support" className="text-muted-foreground hover:text-primary transition-colors">
                Support
              </Link>
              <Link href="#help" className="text-muted-foreground hover:text-primary transition-colors">
                Help
              </Link>
            </div>
            <Link href="/login">
              <Button className="bg-primary hover:bg-primary/90">
                Sign In <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-bold text-balance leading-tight">
                  Empowering <span className="text-primary">Farmers</span> Through
                  <span className="text-accent"> Blockchain</span> Transparency
                </h1>
                <p className="text-xl text-muted-foreground text-pretty leading-relaxed">
                  Revolutionary AI-powered blockchain system ensuring fair payments for herb farmers, authentic
                  Ayurvedic products for consumers, and complete supply chain transparency.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/login">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-lg px-8">
                    Get Started <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Button variant="outline" size="lg" className="text-lg px-8 bg-transparent">
                  Watch Demo
                </Button>
              </div>

              <div className="flex items-center gap-8 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">10,000+</div>
                  <div className="text-sm text-muted-foreground">Farmers Empowered</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">₹18B</div>
                  <div className="text-sm text-muted-foreground">Market Potential</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">100%</div>
                  <div className="text-sm text-muted-foreground">Transparency</div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/herbal-products.png"
                  alt="Premium Ayurvedic herbal products with natural ingredients"
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-4 rounded-xl shadow-lg">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  <span className="font-semibold">100% Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-balance">About Ayura Design</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
              Solving the $18 billion Indian herbal market's biggest challenge: ensuring farmers get fair payments while
              consumers receive authentic, traceable Ayurvedic products.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-border/50 shadow-lg">
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle>For Farmers</CardTitle>
                <CardDescription>
                  Digital identity, fair trade payments with 70/30 smart contract rules, and AI-powered advisory for
                  better crop choices.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border/50 shadow-lg">
              <CardHeader>
                <Shield className="h-12 w-12 text-primary mb-4" />
                <CardTitle>For Consumers</CardTitle>
                <CardDescription>
                  Complete transparency through QR codes, blockchain verification, and AI chatbot explaining herb
                  provenance interactively.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-border/50 shadow-lg">
              <CardHeader>
                <Leaf className="h-12 w-12 text-primary mb-4" />
                <CardTitle>For Environment</CardTitle>
                <CardDescription>
                  Sustainable sourcing through geo-fencing, seasonal restrictions, and biodiversity conservation
                  measures.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* QR Verification Section */}
      <section id="verify" className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-balance">Verify Your Product</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
              Scan your product's QR code to view its complete journey from farm to you.
            </p>
          </div>
          <ProductVerification compact={true} />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-balance">Explore Ayura's Innovation</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
              AI-powered blockchain technology creating the world's most transparent Ayurvedic supply chain.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Smartphone className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Farmer Mobile App</h3>
                  <p className="text-muted-foreground">
                    Offline-first app with AI herb identification, GPS-tagging, and GenAI advisory for crop choice and
                    price trends.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Blockchain Security</h3>
                  <p className="text-muted-foreground">
                    Hyperledger Fabric ledger ensuring tamper-proof supply chain records with smart contract automation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <QrCode className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Consumer QR Codes</h3>
                  <p className="text-muted-foreground">
                    Blockchain-linked QR with GenAI chatbot that explains provenance interactively to consumers.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary/5 to-accent/5 p-8 rounded-2xl">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold">Smart Contract Benefits</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    <span>70/30 automatic payment distribution</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    <span>Quality verification automation</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    <span>Herb lifespan management</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    <span>Instant recall capabilities</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section id="impact" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-balance">Real Impact, Real Change</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
              Transforming lives across the Ayurvedic supply chain with measurable social, economic, and environmental
              benefits.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Social Impact</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Empowers smallholder farmers with digital identity</li>
                <li>• Builds consumer trust in Ayurveda</li>
                <li>• Preserves traditional knowledge</li>
              </ul>
            </div>

            <div className="text-center space-y-4">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <Globe className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Economic Impact</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Fair trade payment guarantees</li>
                <li>• Premium pricing for traceable herbs</li>
                <li>• Reduced fraud and adulteration losses</li>
              </ul>
            </div>

            <div className="text-center space-y-4">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <Leaf className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Environmental Impact</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Prevents over-harvesting via geo-fencing</li>
                <li>• Promotes sustainable sourcing</li>
                <li>• Supports biodiversity conservation</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Support & Help Section */}
      <section id="support" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div id="help" className="space-y-6">
              <h2 className="text-3xl font-bold">Need Help?</h2>
              <p className="text-muted-foreground text-lg">
                Our team is here to support farmers, testers, and manufacturers in their journey towards transparent,
                fair trade.
              </p>

              <div className="space-y-4">
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded">
                      <Smartphone className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Farmer Training</h4>
                      <p className="text-sm text-muted-foreground">Digital literacy programs and app usage training</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">Technical Support</h4>
                      <p className="text-sm text-muted-foreground">24/7 assistance for blockchain and QR issues</p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary/5 to-accent/5 p-8 rounded-2xl">
              <h3 className="text-2xl font-bold mb-6">Get Started Today</h3>
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Join thousands of farmers, testers, and manufacturers already using Ayura Design to create a more
                  transparent, fair Ayurvedic supply chain.
                </p>

                <div className="flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <span className="ml-2 text-muted-foreground">Trusted by 10,000+ users</span>
                </div>

                <Link href="/login">
                  <Button size="lg" className="w-full bg-primary hover:bg-primary/90">
                    Start Your Journey <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-muted/20 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <AyuraLogo />
              <p className="text-sm text-muted-foreground">
                Empowering farmers through blockchain transparency and AI innovation.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Product</h4>
              <div className="space-y-2 text-sm">
                <Link href="#features" className="block text-muted-foreground hover:text-primary">
                  Features
                </Link>
                <Link href="/login" className="block text-muted-foreground hover:text-primary">
                  Dashboard
                </Link>
                <Link href="#" className="block text-muted-foreground hover:text-primary">
                  Mobile App
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Company</h4>
              <div className="space-y-2 text-sm">
                <Link href="#about" className="block text-muted-foreground hover:text-primary">
                  About Us
                </Link>
                <Link href="#impact" className="block text-muted-foreground hover:text-primary">
                  Impact
                </Link>
                <Link href="#" className="block text-muted-foreground hover:text-primary">
                  Careers
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Support</h4>
              <div className="space-y-2 text-sm">
                <Link href="#help" className="block text-muted-foreground hover:text-primary">
                  Help Center
                </Link>
                <Link href="#support" className="block text-muted-foreground hover:text-primary">
                  Contact
                </Link>
                <Link href="#" className="block text-muted-foreground hover:text-primary">
                  Documentation
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t border-border/40 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-muted-foreground">
              © 2024 Ayura Design. All rights reserved. Powered by blockchain technology.
            </p>
            <p className="text-sm text-muted-foreground mt-4 md:mt-0">
              Smart India Hackathon 2025 - Problem Statement ID: 25027
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
