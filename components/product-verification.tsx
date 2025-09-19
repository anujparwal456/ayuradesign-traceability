"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  QrCode,
  Camera,
  Search,
  CheckCircle,
  AlertTriangle,
  User,
  Package,
  FlaskConical,
  Building,
  MapPin,
  Calendar,
  MessageSquare,
  ArrowRight,
  Shield,
} from "lucide-react"
import { getProvenanceData, type ProvenanceBundle } from "@/lib/mock-data"
import { toast } from "sonner"

// Sample QR codes for demo
const SAMPLE_QR_CODES = [
  { id: "FB-001", label: "Final Product 1", description: "Ashwagandha + Turmeric Capsules" },
  { id: "QR-FB-002", label: "Final Product 2", description: "Pure Ashwagandha Powder" },
  { id: "BATCH-001", label: "Raw Batch 1", description: "Ashwagandha + Turmeric Batch" }
]

interface ProductVerificationProps {
  className?: string
  compact?: boolean
}

export function ProductVerification({ className = "", compact = false }: ProductVerificationProps) {
  const [qrInput, setQrInput] = useState("")
  const [showScanner, setShowScanner] = useState(false)
  const [provenanceData, setProvenanceData] = useState<ProvenanceBundle | null>(null)
  const [feedbackForm, setFeedbackForm] = useState({
    reason: "",
    description: "",
  })
  const [showFeedbackModal, setShowFeedbackModal] = useState(false)

  const handleQrSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (qrInput) {
      const data = getProvenanceData(qrInput)
      if (data) {
        setProvenanceData(data)
        toast.success("Product verified successfully!")
      } else {
        toast.error("Product not found. Please check the QR code and try again.")
      }
    }
  }

  const handleFeedbackSubmit = () => {
    if (feedbackForm.reason) {
      toast.success("Feedback submitted successfully. Thank you for helping us maintain quality!")
      setShowFeedbackModal(false)
      setFeedbackForm({ reason: "", description: "" })
    } else {
      toast.error("Please select an issue type")
    }
  }

  const getStageIcon = (actorType: string) => {
    switch (actorType) {
      case "farmer":
        return <User className="h-5 w-5 text-green-600" />
      case "hub":
        return <Package className="h-5 w-5 text-blue-600" />
      case "lab":
        return <FlaskConical className="h-5 w-5 text-purple-600" />
      case "manufacturer":
        return <Building className="h-5 w-5 text-orange-600" />
      default:
        return <User className="h-5 w-5 text-gray-600" />
    }
  }

  const getSafetyBadge = (status: string) => {
    if (status === "verified") {
      return (
        <Badge className="bg-green-500">
          <Shield className="h-3 w-3 mr-1" />
          Verified Safe
        </Badge>
      )
    }
    return (
      <Badge variant="destructive">
        <AlertTriangle className="h-3 w-3 mr-1" />
        Safety Alert
      </Badge>
    )
  }

  if (provenanceData) {
    return (
      <div className={`space-y-6 ${className}`}>
        {/* Product Header */}
        <Card className="border-border/50 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h1 className={`${compact ? 'text-2xl' : 'text-3xl'} font-bold text-foreground`}>
                  {provenanceData.finalProduct ? 
                    provenanceData.finalProduct.formulation : 
                    `Raw Material Batch: ${provenanceData.batches[0]?.batchId || provenanceData.qrId}`
                  }
                </h1>
                <div className="flex items-center gap-4 text-muted-foreground">
                  {provenanceData.finalProduct ? (
                    <>
                      <span>Product ID: {provenanceData.finalProduct._id}</span>
                      <span>QR ID: {provenanceData.qrId}</span>
                      <span>Units: {provenanceData.finalProduct.unitsProduced}</span>
                    </>
                  ) : (
                    <>
                      <span>Batch ID: {provenanceData.batches[0]?._id}</span>
                      <span>QR ID: {provenanceData.qrId}</span>
                      <span>Weight: {provenanceData.batches[0]?.weightKg}kg</span>
                      <span>Status: Raw Material</span>
                    </>
                  )}
                </div>
              </div>
              <div className="text-right space-y-2">
                {getSafetyBadge("verified")}
                <Dialog open={showFeedbackModal} onOpenChange={setShowFeedbackModal}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="block bg-transparent">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Report Issue
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Report Product Issue</DialogTitle>
                      <DialogDescription>Help us maintain quality by reporting any concerns</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="reason">Issue Type</Label>
                        <Select
                          value={feedbackForm.reason}
                          onValueChange={(value) => setFeedbackForm({ ...feedbackForm, reason: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select issue type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="fake">Suspected Fake Product</SelectItem>
                            <SelectItem value="quality">Quality Issues</SelectItem>
                            <SelectItem value="packaging">Packaging Problems</SelectItem>
                            <SelectItem value="side-effects">Side Effects</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          placeholder="Please describe the issue in detail"
                          value={feedbackForm.description}
                          onChange={(e) => setFeedbackForm({ ...feedbackForm, description: e.target.value })}
                        />
                      </div>
                      <Button onClick={handleFeedbackSubmit} className="w-full">
                        Submit Report
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Provenance Timeline */}
        <Card className="border-border/50 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              Complete Provenance Timeline
            </CardTitle>
            <CardDescription>Track your product's journey from farm to your hands</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Collection Events */}
              {provenanceData.collections.map((collection, index) => (
                <div key={`collection-${index}`} className="relative">
                  <div className="absolute left-6 top-12 w-0.5 h-16 bg-border" />
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-card border-2 border-border flex items-center justify-center">
                      {getStageIcon("farmer")}
                    </div>
                    <Card className="flex-1">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-lg">Collection Event</h3>
                          <Badge variant="outline">farmer</Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <User className="h-4 w-4" />
                            {collection.farmerName || collection.farmerId}
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            {collection.location.address}
                            <span className="text-xs">({collection.gps.lat}, {collection.gps.lon})</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            {new Date(collection.timestamp).toLocaleString()}
                          </div>
                        </div>
                        <p className="mt-3 text-foreground">
                          {collection.herbType} herbs collected, {collection.weightKg}kg.
                          AI prediction: {collection.speciesPredicted} ({Math.round((collection.speciesConfidence || 0) * 100)}% confidence).
                        </p>
                        <div className="mt-3">
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary" className="text-xs">
                              Photo Hash: {collection.photoHash?.slice(0, 12)}...
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              Tx: {collection.txId?.slice(0, 12)}...
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              ))}
              
              {/* Batch Events */}
              {provenanceData.batches.map((batch, index) => (
                <div key={`batch-${index}`} className="relative">
                  <div className="absolute left-6 top-12 w-0.5 h-16 bg-border" />
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-card border-2 border-border flex items-center justify-center">
                      {getStageIcon("hub")}
                    </div>
                    <Card className="flex-1">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-lg">Batch Creation</h3>
                          <Badge variant="outline">hub</Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Package className="h-4 w-4" />
                            Hub: {batch.hubId}
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            {new Date(batch.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <p className="mt-3 text-foreground">
                          Batch {batch.batchId || batch._id} created from {batch.collectionIds.length} collection events. 
                          Total weight: {batch.weightKg}kg. Storage: {batch.storageCondition}.
                        </p>
                        {batch.notes && (
                          <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                            <p className="text-sm">{batch.notes}</p>
                          </div>
                        )}
                        <div className="mt-3">
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary" className="text-xs">
                              QR: {batch.qrId}
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              Tx: {batch.txId?.slice(0, 12)}...
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              ))}
              
              {/* Quality Tests */}
              {provenanceData.qualityTests.map((test, index) => (
                <div key={`test-${index}`} className="relative">
                  <div className="absolute left-6 top-12 w-0.5 h-16 bg-border" />
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-card border-2 border-border flex items-center justify-center">
                      {getStageIcon("lab")}
                    </div>
                    <Card className="flex-1">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-lg">{test.testType} Quality Test</h3>
                          <Badge variant="outline">lab</Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <FlaskConical className="h-4 w-4" />
                            Lab: {test.labId}
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            {new Date(test.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <p className="mt-3 text-foreground">
                          {test.testType === "RAW" ? "Raw material" : "Final product"} quality test completed - Result: {test.status}
                        </p>
                        <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                          <h4 className="font-medium mb-2">Test Results:</h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>Moisture: {test.moisturePercent}%</div>
                            <div>Pesticide: {test.pesticidePass ? "Pass" : "Fail"}</div>
                            <div>DNA Match: {test.dnaMatch ? "Pass" : "Fail"}</div>
                            <div>Overall: {test.status}</div>
                          </div>
                        </div>
                        <div className="mt-3">
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary" className="text-xs">
                              Report: {test.reportHash.slice(0, 12)}...
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              Tx: {test.txId?.slice(0, 12)}...
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              ))}
              
              {/* Final Product - only show if exists */}
              {provenanceData.finalProduct && (
                <div className="relative">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-card border-2 border-border flex items-center justify-center">
                      {getStageIcon("manufacturer")}
                    </div>
                    <Card className="flex-1">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-lg">Final Product Manufacturing</h3>
                          <Badge variant="outline">manufacturer</Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Building className="h-4 w-4" />
                            Manufacturer: {provenanceData.finalProduct.manufacturerId}
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            {new Date(provenanceData.finalProduct.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <p className="mt-3 text-foreground">
                          Final product manufactured: {provenanceData.finalProduct.formulation}. 
                          Units produced: {provenanceData.finalProduct.unitsProduced}. 
                          Status: {provenanceData.finalProduct.status}.
                        </p>
                        <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                          <h4 className="font-medium mb-2">Product Details:</h4>
                          <div className="text-sm space-y-1">
                            <div>Packaging: {typeof provenanceData.finalProduct.packagingDetails === 'string' 
                              ? provenanceData.finalProduct.packagingDetails 
                              : `${provenanceData.finalProduct.packagingDetails.type} (${provenanceData.finalProduct.packagingDetails.unitsPerPack} units)`}
                            </div>
                            <div>Input Batches: {provenanceData.finalProduct.inputBatchIds.join(", ")}</div>
                          </div>
                        </div>
                        {provenanceData.finalProduct.notes && (
                          <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                            <h4 className="font-medium mb-2">Notes:</h4>
                            <p className="text-sm">{provenanceData.finalProduct.notes}</p>
                          </div>
                        )}
                        <div className="mt-3">
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary" className="text-xs">
                              QR: {provenanceData.finalProduct.qrId}
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              Tx: {provenanceData.finalProduct.txId?.slice(0, 12)}...
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <Button variant="outline" onClick={() => setProvenanceData(null)}>
            Verify Another Product
          </Button>
          <Button>
            <ArrowRight className="h-4 w-4 mr-2" />
            Share Verification
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <Card className="border-border/50 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <QrCode className="h-6 w-6" />
            Product Verification
          </CardTitle>
          <CardDescription>Ensure authenticity and quality of your Ayurvedic products</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* QR Scanner Button */}
          <Dialog open={showScanner} onOpenChange={setShowScanner}>
            <DialogTrigger asChild>
              <Button className={`w-full ${compact ? 'h-12' : 'h-16'} text-lg`}>
                <Camera className="h-6 w-6 mr-3" />
                Scan QR Code with Camera
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>QR Code Scanner</DialogTitle>
                <DialogDescription>Position the QR code within the camera frame</DialogDescription>
              </DialogHeader>
              <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center space-y-2">
                  <Camera className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Camera preview would appear here</p>
                  <Button
                    onClick={() => {
                      setShowScanner(false)
                      const data = getProvenanceData("FB-001")
                      if (data) {
                        setProvenanceData(data)
                        toast.success("Product scanned successfully!")
                      }
                    }}
                  >
                    Simulate Scan Success
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          {/* Sample QR Codes */}
          <div className="bg-muted/30 p-4 rounded-lg">
            <h4 className="font-medium mb-3">Available Sample QR Codes for Testing:</h4>
            <div className="grid gap-3">
              {SAMPLE_QR_CODES.map((code) => (
                <div key={code.id} className="flex items-center justify-between p-3 bg-background rounded-lg border">
                  <div className="space-y-1">
                    <div className="font-medium text-sm">{code.label}</div>
                    <div className="text-xs text-muted-foreground">{code.description}</div>
                    <div className="text-xs font-mono text-primary">{code.id}</div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQrInput(code.id)
                      const data = getProvenanceData(code.id)
                      if (data) {
                        setProvenanceData(data)
                        toast.success("Sample product verified!")
                      }
                    }}
                    className="text-xs"
                  >
                    Try This QR
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Manual Entry */}
          <form onSubmit={handleQrSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="qr-input">Enter QR Code Manually</Label>
              <Input
                id="qr-input"
                placeholder="Enter QR code or product ID"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                className="bg-background"
              />
            </div>
            <Button type="submit" variant="outline" className="w-full bg-transparent">
              <Search className="h-4 w-4 mr-2" />
              Verify Product
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}