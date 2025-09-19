"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { QRScannerModal } from "@/components/qr-scanner-modal"
import { ProvenanceTimeline } from "@/components/provenance-timeline"
import { Scan, Search, AlertTriangle, CheckCircle } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import type { ProvenanceBundle } from "@/lib/types"

export default function ConsumerScanPage() {
  const [qrId, setQrId] = useState("")
  const [showQRScanner, setShowQRScanner] = useState(false)
  const [provenance, setProvenance] = useState<ProvenanceBundle | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedback, setFeedback] = useState({ reason: "", details: "", contact: "" })

  const handleScan = async (scannedId: string) => {
    setQrId(scannedId)
    await fetchProvenance(scannedId)
  }

  const fetchProvenance = async (id: string) => {
    if (!id) return

    setLoading(true)
    setError(null)

    try {
      const response = await apiClient.getProvenance(id)
      if (response.success && response.data) {
        setProvenance(response.data)
      } else {
        setError(response.error || "Product not found")
      }
    } catch (err) {
      setError("Failed to fetch product information")
      console.error("Fetch provenance error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitFeedback = async () => {
    if (!provenance || !feedback.reason) return

    try {
      // Submit feedback via API
      console.log("Submitting feedback:", feedback)
      setShowFeedback(false)
      setFeedback({ reason: "", details: "", contact: "" })
    } catch (error) {
      console.error("Failed to submit feedback:", error)
    }
  }

  const isProductSafe =
    provenance?.qualityTests.every((test) => test.status === "PASS") && provenance?.finalProduct.status === "SELLABLE"

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Product Verification</h1>
        <p className="text-muted-foreground">Scan or enter a product QR code to view its complete traceability</p>
      </div>

      {/* QR Input Section */}
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5" />
            Scan Product QR
          </CardTitle>
          <CardDescription>Scan the QR code on your product or enter the ID manually</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="qrId">Product QR ID</Label>
            <div className="flex gap-2">
              <Input
                id="qrId"
                placeholder="Enter QR ID (e.g., FB-001)"
                value={qrId}
                onChange={(e) => setQrId(e.target.value)}
              />
              <Button onClick={() => fetchProvenance(qrId)} disabled={!qrId || loading}>
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <Button className="w-full bg-transparent" variant="outline" onClick={() => setShowQRScanner(true)}>
            <Scan className="h-4 w-4 mr-2" />
            Scan QR Code
          </Button>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <Card className="max-w-2xl mx-auto">
          <CardContent className="py-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
            <p>Fetching product information...</p>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {error && (
        <Card className="max-w-2xl mx-auto border-destructive">
          <CardContent className="py-8 text-center">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h3 className="font-semibold text-destructive mb-2">Product Not Found</h3>
            <p className="text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Provenance Results */}
      {provenance && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Safety Status */}
          <Card
            className={`border-2 ${isProductSafe ? "border-green-500 bg-green-50" : "border-yellow-500 bg-yellow-50"}`}
          >
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                {isProductSafe ? (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                ) : (
                  <AlertTriangle className="h-6 w-6 text-yellow-600" />
                )}
                <div>
                  <h3 className="font-semibold">{isProductSafe ? "Product Verified Safe" : "Verification Pending"}</h3>
                  <p className="text-sm text-muted-foreground">
                    {isProductSafe
                      ? "All quality tests passed and product is certified for sale"
                      : "Some quality tests are pending or failed"}
                  </p>
                </div>
                <div className="ml-auto">
                  <Button variant="outline" size="sm" onClick={() => setShowFeedback(true)}>
                    Report Issue
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Provenance Timeline */}
          <ProvenanceTimeline provenance={provenance} />
        </div>
      )}

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScan={handleScan}
        title="Scan Product QR Code"
        description="Position the product QR code within the frame"
      />

      {/* Feedback Modal */}
      {showFeedback && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Report Issue</CardTitle>
              <CardDescription>Help us improve by reporting any issues with this product</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reason">Issue Type</Label>
                <select
                  id="reason"
                  className="w-full p-2 border rounded"
                  value={feedback.reason}
                  onChange={(e) => setFeedback((prev) => ({ ...prev, reason: e.target.value }))}
                >
                  <option value="">Select an issue</option>
                  <option value="quality">Quality Issue</option>
                  <option value="packaging">Packaging Problem</option>
                  <option value="authenticity">Authenticity Concern</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="details">Details</Label>
                <Textarea
                  id="details"
                  placeholder="Describe the issue..."
                  value={feedback.details}
                  onChange={(e) => setFeedback((prev) => ({ ...prev, details: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact">Contact (Optional)</Label>
                <Input
                  id="contact"
                  placeholder="Email or phone for follow-up"
                  value={feedback.contact}
                  onChange={(e) => setFeedback((prev) => ({ ...prev, contact: e.target.value }))}
                />
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowFeedback(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleSubmitFeedback} disabled={!feedback.reason} className="flex-1">
                  Submit
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
