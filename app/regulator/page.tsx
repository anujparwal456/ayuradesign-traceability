"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { AlertTriangle, CheckCircle, FileText, Clock, User, Package, FlaskConical } from "lucide-react"
import { mockCollectionEvents, mockBatches, mockQualityTests, mockFinalProducts, type CollectionEvent, type Batch, type QualityTest, type FinalProduct } from "@/lib/mock-data"
import { toast } from "sonner"

// Mock feedback data for complaints
const mockFeedback = [
  {
    id: "FBK-001",
    qrId: "FB-001",
    reason: "quality",
    details: "Product seems to have unusual color and taste",
    contact: "+91-9876543210",
    status: "SUBMITTED",
    timestamp: "2024-03-21T10:30:00Z",
    productName: "Ashwagandha + Turmeric Capsules"
  }
]

// Generate audit logs from mock data
const generateAuditLogs = () => {
  const logs: any[] = []
  
  // Collection events
  mockCollectionEvents.forEach((ce) => {
    logs.push({
      id: `AL-CE-${ce._id}`,
      timestamp: ce.timestamp,
      event: "Collection Submitted",
      actor: ce.farmerName || ce.farmerId,
      actorType: "Farmer",
      details: `${ce.herbType} collection submitted, ${ce.weightKg}kg, confidence: ${Math.round((ce.speciesConfidence || 0) * 100)}%`,
      ceId: ce._id,
      status: ce.onChain ? "completed" : "pending",
      txId: ce.txId
    })
  })
  
  // Batch events
  mockBatches.forEach((batch) => {
    logs.push({
      id: `AL-BATCH-${batch._id}`,
      timestamp: batch.createdAt,
      event: "Batch Created",
      actor: batch.hubId,
      actorType: "Hub",
      details: `Batch created from ${batch.collectionIds.length} collections, weight: ${batch.weightKg}kg`,
      batchId: batch._id,
      status: batch.onChain ? "completed" : "pending",
      txId: batch.txId
    })
  })
  
  // Quality tests
  mockQualityTests.forEach((test) => {
    logs.push({
      id: `AL-TEST-${test._id}`,
      timestamp: test.createdAt,
      event: `${test.testType} Test Completed`,
      actor: test.labId,
      actorType: "Lab",
      details: `${test.testType} quality test: ${test.status}, moisture: ${test.moisturePercent}%`,
      productId: test.productId,
      status: "completed",
      txId: test.txId
    })
  })
  
  // Final products
  mockFinalProducts.forEach((product) => {
    logs.push({
      id: `AL-PRODUCT-${product._id}`,
      timestamp: product.createdAt,
      event: "Final Product Created",
      actor: product.manufacturerId,
      actorType: "Manufacturer",
      details: `Final product created: ${product.formulation}, ${product.unitsProduced} units`,
      productId: product._id,
      status: product.status === "SELLABLE" ? "completed" : "pending",
      txId: product.txId
    })
  })
  
  // Sort by timestamp (newest first)
  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

const mockApprovals = [
  {
    id: "AP001",
    type: "Product Registration",
    productId: "P001",
    productName: "Ashwagandha Capsules",
    manufacturer: "Ayura Pharma",
    submittedDate: "2024-01-15",
    status: "pending",
    priority: "high",
  },
  {
    id: "AP002",
    type: "Facility Certification",
    facilityId: "F001",
    facilityName: "Ayura Processing Hub",
    submittedDate: "2024-01-14",
    status: "pending",
    priority: "medium",
  },
]

export default function RegulatorDashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [auditLogs, setAuditLogs] = useState<any[]>([])
  const [recallForm, setRecallForm] = useState({
    reason: "",
    scope: "",
    productId: "",
    description: "",
  })
  const [showRecallModal, setShowRecallModal] = useState(false)
  const [activeRecalls, setActiveRecalls] = useState<any[]>([])
  const [feedback, setFeedback] = useState(mockFeedback)
  const [activeTab, setActiveTab] = useState("audit")
  
  useEffect(() => {
    if (!user || user.role !== "REGULATOR") {
      router.push("/login")
      return
    }
    
    // Generate audit logs from mock data
    setAuditLogs(generateAuditLogs())
  }, [user, router])

  const sidebarItems = [
    { 
      label: "Audit Logs", 
      href: "#", 
      icon: FileText, 
      active: activeTab === "audit",
      onClick: () => setActiveTab("audit")
    },
    { 
      label: "Recall Requests", 
      href: "#", 
      icon: AlertTriangle, 
      active: activeTab === "recalls",
      onClick: () => setActiveTab("recalls")
    },
    { 
      label: "Consumer Feedback", 
      href: "#", 
      icon: AlertTriangle, 
      active: activeTab === "feedback",
      onClick: () => setActiveTab("feedback")
    },
    { 
      label: "Approvals", 
      href: "#", 
      icon: CheckCircle, 
      active: activeTab === "approvals",
      onClick: () => setActiveTab("approvals")
    },
  ]

  const handleIssueRecall = () => {
    if (recallForm.reason && recallForm.scope && recallForm.productId) {
      const newRecall = {
        id: `REC-${Date.now()}`,
        productId: recallForm.productId,
        reason: recallForm.reason,
        scope: recallForm.scope,
        description: recallForm.description,
        issuedBy: user?._id || "REGULATOR-001",
        timestamp: new Date().toISOString(),
        status: "ACTIVE"
      }
      
      setActiveRecalls([...activeRecalls, newRecall])
      toast.success(`Recall issued successfully for ${recallForm.productId}`)
      setShowRecallModal(false)
      
      // Reset form
      setRecallForm({
        reason: "",
        scope: "",
        productId: "",
        description: "",
      })
    } else {
      toast.error("Please fill in all required fields")
    }
  }

  const getEventIcon = (event: string) => {
    switch (event) {
      case "Batch Created":
        return <Package className="h-4 w-4 text-blue-500" />
      case "Test Report Submitted":
        return <FlaskConical className="h-4 w-4 text-green-500" />
      case "Product Finalized":
        return <CheckCircle className="h-4 w-4 text-purple-500" />
      default:
        return <FileText className="h-4 w-4 text-gray-500" />
    }
  }

  const getActorIcon = (actorType: string) => {
    switch (actorType) {
      case "Hub":
        return <Package className="h-3 w-3" />
      case "Lab":
        return <FlaskConical className="h-3 w-3" />
      case "Manufacturer":
        return <User className="h-3 w-3" />
      case "Farmer":
        return <User className="h-3 w-3 text-green-600" />
      default:
        return <User className="h-3 w-3" />
    }
  }
  
  const handleResolveFeedback = (feedbackId: string) => {
    setFeedback(feedback.map(f => 
      f.id === feedbackId 
        ? { ...f, status: "RESOLVED" }
        : f
    ))
    toast.success("Feedback marked as resolved")
  }
  
  if (!user || user.role !== "REGULATOR") {
    return null
  }

  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: "bg-red-500",
      medium: "bg-yellow-500",
      low: "bg-blue-500",
    }
    return <Badge className={colors[priority as keyof typeof colors]}>{priority}</Badge>
  }

  return (
    <DashboardLayout userRole="regulator" sidebarItems={sidebarItems} onLogout={() => { logout(); router.push("/") }}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Regulator Dashboard</h1>
            <p className="text-muted-foreground">Monitor compliance and manage regulatory oversight</p>
          </div>
          <Dialog open={showRecallModal} onOpenChange={setShowRecallModal}>
            <DialogTrigger asChild>
              <Button variant="destructive">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Issue Recall
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Issue Product Recall</DialogTitle>
                <DialogDescription>Issue a recall request for a specific product or batch</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="productId">Product/Batch ID</Label>
                  <Input
                    id="productId"
                    placeholder="Enter product or batch ID"
                    value={recallForm.productId}
                    onChange={(e) => setRecallForm({ ...recallForm, productId: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason">Reason</Label>
                  <Select
                    value={recallForm.reason}
                    onValueChange={(value) => setRecallForm({ ...recallForm, reason: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select recall reason" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="contamination">Contamination</SelectItem>
                      <SelectItem value="adulteration">Adulteration</SelectItem>
                      <SelectItem value="quality-issues">Quality Issues</SelectItem>
                      <SelectItem value="safety-concerns">Safety Concerns</SelectItem>
                      <SelectItem value="regulatory-violation">Regulatory Violation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scope">Scope</Label>
                  <Select
                    value={recallForm.scope}
                    onValueChange={(value) => setRecallForm({ ...recallForm, scope: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select recall scope" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single-batch">Single Batch</SelectItem>
                      <SelectItem value="product-line">Product Line</SelectItem>
                      <SelectItem value="manufacturer">All Products from Manufacturer</SelectItem>
                      <SelectItem value="facility">All Products from Facility</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Detailed description of the recall reason"
                    value={recallForm.description}
                    onChange={(e) => setRecallForm({ ...recallForm, description: e.target.value })}
                  />
                </div>
                <Button onClick={handleIssueRecall} className="w-full" variant="destructive">
                  Issue Recall
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="audit">Audit Logs</TabsTrigger>
            <TabsTrigger value="recalls">Recall Requests</TabsTrigger>
            <TabsTrigger value="feedback">Consumer Feedback</TabsTrigger>
            <TabsTrigger value="approvals">Approvals</TabsTrigger>
          </TabsList>

          <TabsContent value="audit" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  System Audit Logs
                </CardTitle>
                <CardDescription>Timeline of all events in the traceability system</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {auditLogs.map((log) => (
                    <Card key={log.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            {getEventIcon(log.event)}
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">{log.event}</h4>
                                <Badge variant="outline" className="text-xs">
                                  {getActorIcon(log.actorType)}
                                  <span className="ml-1">{log.actorType}</span>
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{log.details}</p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span>Actor: {log.actor}</span>
                                {log.batchId && <span>Batch: {log.batchId}</span>}
                                {log.productId && <span>Product: {log.productId}</span>}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-muted-foreground">{log.timestamp}</div>
                            <Badge variant="outline" className="mt-1">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              {log.status}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recalls" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Recall Requests
                </CardTitle>
                <CardDescription>Manage product and batch recall requests</CardDescription>
              </CardHeader>
              <CardContent>
                {activeRecalls.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No active recall requests</p>
                    <p className="text-sm">Recall requests will appear here when issued</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeRecalls.map((recall) => (
                      <Card key={recall.id} className="border-l-4 border-l-red-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">Recall #{recall.id}</h4>
                                <Badge variant="destructive">{recall.status}</Badge>
                              </div>
                              <p className="text-sm"><strong>Product/Batch:</strong> {recall.productId}</p>
                              <p className="text-sm"><strong>Reason:</strong> {recall.reason}</p>
                              <p className="text-sm"><strong>Scope:</strong> {recall.scope}</p>
                              {recall.description && (
                                <p className="text-sm text-muted-foreground">{recall.description}</p>
                              )}
                            </div>
                            <div className="text-right text-sm text-muted-foreground">
                              {new Date(recall.timestamp).toLocaleString()}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="feedback" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Consumer Feedback & Complaints
                </CardTitle>
                <CardDescription>Review and respond to consumer reports</CardDescription>
              </CardHeader>
              <CardContent>
                {feedback.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No consumer feedback received</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {feedback.map((report) => (
                      <Card key={report.id} className="border-l-4 border-l-orange-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">Feedback #{report.id}</h4>
                                <Badge variant={report.status === "RESOLVED" ? "default" : "secondary"}>
                                  {report.status}
                                </Badge>
                              </div>
                              <p className="text-sm"><strong>Product:</strong> {report.productName}</p>
                              <p className="text-sm"><strong>QR ID:</strong> {report.qrId}</p>
                              <p className="text-sm"><strong>Issue Type:</strong> {report.reason}</p>
                              <p className="text-sm text-muted-foreground">{report.details}</p>
                              {report.contact && (
                                <p className="text-sm"><strong>Contact:</strong> {report.contact}</p>
                              )}
                            </div>
                            <div className="text-right space-y-2">
                              <div className="text-sm text-muted-foreground">
                                {new Date(report.timestamp).toLocaleString()}
                              </div>
                              {report.status !== "RESOLVED" && (
                                <Button
                                  size="sm"
                                  onClick={() => handleResolveFeedback(report.id)}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Mark Resolved
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="approvals" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Pending Approvals
                </CardTitle>
                <CardDescription>Review and approve regulatory submissions</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Details</TableHead>
                      <TableHead>Submitted Date</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockApprovals.map((approval) => (
                      <TableRow key={approval.id}>
                        <TableCell className="font-medium">{approval.id}</TableCell>
                        <TableCell>{approval.type}</TableCell>
                        <TableCell>
                          {approval.productName || approval.facilityName}
                          <div className="text-sm text-muted-foreground">
                            {approval.manufacturer || approval.facilityId}
                          </div>
                        </TableCell>
                        <TableCell>{approval.submittedDate}</TableCell>
                        <TableCell>{getPriorityBadge(approval.priority)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              Review
                            </Button>
                            <Button size="sm" className="bg-green-600 hover:bg-green-700">
                              Approve
                            </Button>
                            <Button variant="destructive" size="sm">
                              Reject
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
