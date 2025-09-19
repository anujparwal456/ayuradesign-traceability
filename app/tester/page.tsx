"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { StatusBadge } from "@/components/status-badge"
import { QRScannerModal } from "@/components/qr-scanner-modal"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Flag as Flask, Search, CheckCircle, XCircle, FileText, Scan } from "lucide-react"

// Mock data for demonstration
const mockBatchData = {
  bagId: "BAG001",
  farmerId: "FRM002",
  farmerName: "Priya Sharma",
  herbType: "Turmeric",
  collectionDate: "2024-01-14",
  collectorId: "COL001",
}

const mockBatches = [
  {
    id: "BATCH001",
    bagId: "BAG001",
    farmerId: "FRM002",
    farmerName: "Priya Sharma",
    herbType: "Turmeric",
    status: "pending" as const,
    submittedDate: "2024-01-15",
  },
  {
    id: "BATCH002",
    bagId: "BAG002",
    farmerId: "FRM004",
    farmerName: "Suresh Reddy",
    herbType: "Brahmi",
    status: "approved" as const,
    submittedDate: "2024-01-14",
    testReport: {
      moisture: "12%",
      purity: "95%",
      adulteration: "None detected",
      grade: "A",
    },
  },
  {
    id: "BATCH003",
    bagId: "BAG003",
    farmerId: "FRM005",
    farmerName: "Meera Joshi",
    herbType: "Giloy",
    status: "rejected" as const,
    submittedDate: "2024-01-13",
    testReport: {
      moisture: "18%",
      purity: "78%",
      adulteration: "Foreign matter detected",
      grade: "C",
    },
  },
]

export default function TesterDashboard() {
  const [activeTab, setActiveTab] = useState("scan")
  const [bagId, setBagId] = useState("")
  const [batchData, setBatchData] = useState<typeof mockBatchData | null>(null)
  const [batches, setBatches] = useState(mockBatches)
  const [showQRScanner, setShowQRScanner] = useState(false)

  // Test report form state
  const [moisture, setMoisture] = useState("")
  const [purity, setPurity] = useState("")
  const [adulteration, setAdulteration] = useState("")
  const [grade, setGrade] = useState("")
  const [notes, setNotes] = useState("")

  const sidebarItems = [
    {
      label: "Scan Batch ID",
      href: "/tester",
      icon: Scan,
      active: activeTab === "scan",
    },
    {
      label: "Pending Batches",
      href: "/tester/pending",
      icon: Flask,
      active: activeTab === "pending",
    },
    {
      label: "Approved Reports",
      href: "/tester/approved",
      icon: CheckCircle,
      active: activeTab === "approved",
    },
    {
      label: "Rejected Batches",
      href: "/tester/rejected",
      icon: XCircle,
      active: activeTab === "rejected",
    },
  ]

  const handleScanBatch = () => {
    if (bagId) {
      // Simulate fetching batch data
      setBatchData(mockBatchData)
    }
  }

  const handleQRScan = (result: string) => {
    setBagId(result)
    setBatchData(mockBatchData)
  }

  const handleGenerateReport = () => {
    if (moisture && purity && adulteration && grade) {
      const reportStatus = grade === "A" || grade === "B" ? "approved" : "rejected"

      setBatches((prev) =>
        prev.map((batch) =>
          batch.bagId === bagId
            ? {
                ...batch,
                status: reportStatus as const,
                testReport: {
                  moisture: `${moisture}%`,
                  purity: `${purity}%`,
                  adulteration,
                  grade,
                },
              }
            : batch,
        ),
      )

      // Reset form
      setMoisture("")
      setPurity("")
      setAdulteration("")
      setGrade("")
      setNotes("")
      setBatchData(null)
      setBagId("")

      alert(`Test report generated and batch ${reportStatus}!`)
    }
  }

  const pendingBatches = batches.filter((batch) => batch.status === "pending")
  const approvedBatches = batches.filter((batch) => batch.status === "approved")
  const rejectedBatches = batches.filter((batch) => batch.status === "rejected")

  return (
    <DashboardLayout userRole="tester" sidebarItems={sidebarItems}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tester Dashboard</h1>
          <p className="text-muted-foreground mt-2">Test herb batches and generate quality reports</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-border">
          <Button
            variant={activeTab === "scan" ? "default" : "ghost"}
            onClick={() => setActiveTab("scan")}
            className="rounded-b-none"
          >
            <Scan className="h-4 w-4 mr-2" />
            Scan Batch
          </Button>
          <Button
            variant={activeTab === "pending" ? "default" : "ghost"}
            onClick={() => setActiveTab("pending")}
            className="rounded-b-none"
          >
            <Flask className="h-4 w-4 mr-2" />
            Pending ({pendingBatches.length})
          </Button>
          <Button
            variant={activeTab === "approved" ? "default" : "ghost"}
            onClick={() => setActiveTab("approved")}
            className="rounded-b-none"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Approved ({approvedBatches.length})
          </Button>
          <Button
            variant={activeTab === "rejected" ? "default" : "ghost"}
            onClick={() => setActiveTab("rejected")}
            className="rounded-b-none"
          >
            <XCircle className="h-4 w-4 mr-2" />
            Rejected ({rejectedBatches.length})
          </Button>
        </div>

        {/* Scan Batch Tab */}
        {activeTab === "scan" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scan className="h-5 w-5" />
                  Batch ID Input
                </CardTitle>
                <CardDescription>Enter Bag ID or scan QR code to test batch</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="bagId">Bag ID</Label>
                  <div className="flex gap-2">
                    <Input
                      id="bagId"
                      placeholder="Enter Bag ID (e.g., BAG001)"
                      value={bagId}
                      onChange={(e) => setBagId(e.target.value)}
                    />
                    <Button onClick={handleScanBatch} disabled={!bagId}>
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

            {batchData && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Flask className="h-5 w-5" />
                    Batch Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Bag ID:</span>
                      <p className="font-mono">{batchData.bagId}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Herb Type:</span>
                      <p className="font-medium">{batchData.herbType}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Farmer:</span>
                      <p>{batchData.farmerName}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Collection Date:</span>
                      <p>{batchData.collectionDate}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {batchData && (
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Test Report Form
                  </CardTitle>
                  <CardDescription>Enter test results for the batch</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="moisture">Moisture Content (%)</Label>
                      <Input
                        id="moisture"
                        type="number"
                        placeholder="e.g., 12"
                        value={moisture}
                        onChange={(e) => setMoisture(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="purity">Purity (%)</Label>
                      <Input
                        id="purity"
                        type="number"
                        placeholder="e.g., 95"
                        value={purity}
                        onChange={(e) => setPurity(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="adulteration">Adulteration Check</Label>
                      <Select value={adulteration} onValueChange={setAdulteration}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select result" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="None detected">None detected</SelectItem>
                          <SelectItem value="Minor impurities">Minor impurities</SelectItem>
                          <SelectItem value="Foreign matter detected">Foreign matter detected</SelectItem>
                          <SelectItem value="Chemical residues">Chemical residues</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="grade">Grade</Label>
                      <Select value={grade} onValueChange={setGrade}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select grade" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A">Grade A (Premium)</SelectItem>
                          <SelectItem value="B">Grade B (Good)</SelectItem>
                          <SelectItem value="C">Grade C (Fair)</SelectItem>
                          <SelectItem value="D">Grade D (Poor)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Additional Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      placeholder="Any additional observations or comments..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>

                  <Button
                    onClick={handleGenerateReport}
                    disabled={!moisture || !purity || !adulteration || !grade}
                    className="w-full"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Generate Report & Update Status
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Pending Batches Tab */}
        {activeTab === "pending" && (
          <Card>
            <CardHeader>
              <CardTitle>Pending Batches</CardTitle>
              <CardDescription>Batches waiting for quality testing</CardDescription>
            </CardHeader>
            <CardContent>
              {pendingBatches.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No pending batches for testing</p>
              ) : (
                <div className="space-y-4">
                  {pendingBatches.map((batch) => (
                    <div
                      key={batch.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{batch.herbType}</h4>
                          <StatusBadge status={batch.status} />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Farmer: {batch.farmerName} • Bag ID: {batch.bagId}
                        </p>
                        <p className="text-xs text-muted-foreground">Submitted: {batch.submittedDate}</p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setBagId(batch.bagId)
                          setBatchData(mockBatchData)
                          setActiveTab("scan")
                        }}
                      >
                        Test Now
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Approved Reports Tab */}
        {activeTab === "approved" && (
          <Card>
            <CardHeader>
              <CardTitle>Approved Test Reports</CardTitle>
              <CardDescription>Successfully tested and approved batches</CardDescription>
            </CardHeader>
            <CardContent>
              {approvedBatches.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No approved batches yet</p>
              ) : (
                <div className="space-y-4">
                  {approvedBatches.map((batch) => (
                    <div key={batch.id} className="p-4 border border-border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{batch.herbType}</h4>
                          <StatusBadge status={batch.status} />
                        </div>
                        <Button size="sm" variant="outline">
                          <FileText className="h-4 w-4 mr-2" />
                          View Report
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Farmer: {batch.farmerName} • Bag ID: {batch.bagId}
                      </p>
                      {batch.testReport && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm bg-muted/50 p-3 rounded">
                          <div>
                            <span className="text-muted-foreground">Moisture:</span>
                            <p className="font-medium">{batch.testReport.moisture}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Purity:</span>
                            <p className="font-medium">{batch.testReport.purity}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Adulteration:</span>
                            <p className="font-medium">{batch.testReport.adulteration}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Grade:</span>
                            <p className="font-medium">{batch.testReport.grade}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Rejected Batches Tab */}
        {activeTab === "rejected" && (
          <Card>
            <CardHeader>
              <CardTitle>Rejected Batches</CardTitle>
              <CardDescription>Batches that failed quality testing</CardDescription>
            </CardHeader>
            <CardContent>
              {rejectedBatches.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No rejected batches</p>
              ) : (
                <div className="space-y-4">
                  {rejectedBatches.map((batch) => (
                    <div key={batch.id} className="p-4 border border-destructive/20 bg-destructive/5 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{batch.herbType}</h4>
                          <StatusBadge status={batch.status} />
                        </div>
                        <Button size="sm" variant="outline">
                          <FileText className="h-4 w-4 mr-2" />
                          View Report
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Farmer: {batch.farmerName} • Bag ID: {batch.bagId}
                      </p>
                      {batch.testReport && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm bg-background/50 p-3 rounded">
                          <div>
                            <span className="text-muted-foreground">Moisture:</span>
                            <p className="font-medium text-destructive">{batch.testReport.moisture}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Purity:</span>
                            <p className="font-medium text-destructive">{batch.testReport.purity}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Adulteration:</span>
                            <p className="font-medium text-destructive">{batch.testReport.adulteration}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Grade:</span>
                            <p className="font-medium text-destructive">{batch.testReport.grade}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <QRScannerModal
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScan={handleQRScan}
        title="Scan Bag QR Code"
        description="Position the bag's QR code within the frame"
      />
    </DashboardLayout>
  )
}
