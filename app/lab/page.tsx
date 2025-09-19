"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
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
import { FlaskConical, FileText, History, Upload, Eye, CheckCircle, XCircle, Clock } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { StatusBadge } from "@/components/ui/status-badge"
import { getBatches, mockFinalProducts, mockQualityTests, type Batch, type FinalProduct, type QualityTest } from "@/lib/mock-data"
import { toast } from "sonner"

// Mock data for pending tests
const mockPendingTests = [
  {
    id: "B001",
    herbType: "Ashwagandha",
    weight: "50 kg",
    submittedBy: "Hub-001",
    submittedDate: "2024-01-16",
    status: "pending",
    priority: "high",
  },
  {
    id: "P001",
    productName: "Ashwagandha Capsules",
    manufacturer: "Ayura Pharma",
    submittedDate: "2024-01-15",
    status: "pending",
    priority: "medium",
  },
]

const mockTestReports = [
  {
    id: "TR001",
    batchId: "B002",
    herbType: "Turmeric",
    testDate: "2024-01-14",
    moisture: "8.5%",
    purity: "Pass",
    adulteration: "None Detected",
    grade: "A",
    status: "completed",
    result: "pass",
  },
]

export default function LabDashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [batches, setBatches] = useState<Batch[]>([])
  const [finalProducts, setFinalProducts] = useState<FinalProduct[]>([])
  const [qualityTests, setQualityTests] = useState<QualityTest[]>([])
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [testForm, setTestForm] = useState({
    moisture: "",
    purity: "",
    adulteration: "",
    grade: "",
    notes: "",
    reportFile: null as File | null,
  })
  const [showTestModal, setShowTestModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("pending")

  useEffect(() => {
    if (!user || user.role !== "LAB") {
      router.push("/login")
      return
    }
    
    // Load data
    setBatches(getBatches().filter(b => b.status === "ON_CHAIN"))
    setFinalProducts(mockFinalProducts.filter(fp => fp.status === "PENDING_FINAL_TEST"))
    setQualityTests(mockQualityTests)
  }, [user, router])

  const handleLogout = () => {
    logout()
    toast.success("Logged out successfully")
    router.push("/")
  }

  const sidebarItems = [
    { 
      label: "Pending Tests", 
      href: "#", 
      icon: FlaskConical, 
      active: activeTab === "pending",
      onClick: () => setActiveTab("pending")
    },
    { 
      label: "Reports", 
      href: "#", 
      icon: FileText, 
      active: activeTab === "reports",
      onClick: () => setActiveTab("reports")
    },
    { 
      label: "History", 
      href: "#", 
      icon: History, 
      active: activeTab === "history",
      onClick: () => setActiveTab("history")
    },
  ]

  const handleSubmitReport = async () => {
    if (!selectedItem || !testForm.moisture || !testForm.purity || !testForm.grade) {
      toast.error("Please fill in all required fields")
      return
    }

    setLoading(true)
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const testResult = testForm.purity === "Pass" && testForm.grade !== "F"
      
      const newTest: QualityTest = {
        _id: `TEST-${Date.now()}`,
        productId: selectedItem._id,
        labId: user?._id || "LAB-001",
        testType: "finalBatchId" in selectedItem ? "FINAL" : "RAW",
        moisturePercent: parseFloat(testForm.moisture),
        pesticidePass: testForm.purity === "Pass",
        dnaMatch: testForm.adulteration === "None Detected",
        reportUrl: `/test-report-${Date.now()}.pdf`,
        reportHash: `sha256:test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        status: testResult ? "PASS" : "FAIL",
        createdAt: new Date().toISOString(),
        onChain: true,
        txId: `tx_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      }
      
      setQualityTests([...qualityTests, newTest])
      
      // Update product status if it's a final product
      if ("finalBatchId" in selectedItem) {
        setFinalProducts(prev => prev.map(fp => 
          fp._id === selectedItem._id 
            ? { ...fp, status: testResult ? "SELLABLE" : "RECALLED" }
            : fp
        ))
      }
      
      setShowTestModal(false)
      setSelectedItem(null)
      setTestForm({
        moisture: "",
        purity: "",
        adulteration: "",
        grade: "",
        notes: "",
        reportFile: null,
      })
      
      toast.success(`Quality test completed - ${testResult ? "PASSED" : "FAILED"}`)
    } catch (error) {
      toast.error("Failed to submit test results")
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string, result?: string) => {
    if (status === "pending") {
      return (
        <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      )
    }
    if (result === "pass") {
      return (
        <Badge className="bg-green-500">
          <CheckCircle className="h-3 w-3 mr-1" />
          Pass
        </Badge>
      )
    }
    if (result === "fail") {
      return (
        <Badge variant="destructive">
          <XCircle className="h-3 w-3 mr-1" />
          Fail
        </Badge>
      )
    }
    return <Badge variant="outline">{status}</Badge>
  }

  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: "bg-red-500",
      medium: "bg-yellow-500",
      low: "bg-blue-500",
    }
    return <Badge className={colors[priority as keyof typeof colors]}>{priority}</Badge>
  }

  if (!user || user.role !== "LAB") {
    return null
  }

  return (
    <DashboardLayout userRole="lab" sidebarItems={sidebarItems} onLogout={handleLogout}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Lab Dashboard</h1>
            <p className="text-muted-foreground">Quality testing and verification</p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending">Pending Tests</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FlaskConical className="h-5 w-5" />
                  Pending Tests
                </CardTitle>
                <CardDescription>Select batches or products for quality testing</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Submitted By</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...batches, ...finalProducts].map((item) => {
                      const isAlreadyTested = qualityTests.some(test => test.productId === item._id)
                      if (isAlreadyTested) return null
                      
                      return (
                      <TableRow key={item._id}>
                        <TableCell className="font-medium">{item.batchId || item.finalBatchId || item._id}</TableCell>
                        <TableCell>
                          {"formulation" in item ? item.formulation : `${item.weightKg} kg batch`}
                          {"weightKg" in item && <div className="text-sm text-muted-foreground">{item.weightKg} kg</div>}
                        </TableCell>
                        <TableCell>{item.hubId || item.manufacturerId}</TableCell>
                        <TableCell>{new Date(item.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell><Badge className="bg-blue-500">medium</Badge></TableCell>
                        <TableCell><StatusBadge status={item.status} /></TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setSelectedItem(item)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                            <Dialog open={showTestModal} onOpenChange={setShowTestModal}>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    setSelectedItem(item)
                                    setShowTestModal(true)
                                  }}
                                >
                                  <FlaskConical className="h-4 w-4 mr-2" />
                                  Test
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-md">
                                <DialogHeader>
                                  <DialogTitle>Upload Test Report</DialogTitle>
                                  <DialogDescription>
                                    Submit quality test results for {selectedItem?.id}
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="moisture">Moisture %</Label>
                                    <Input
                                      id="moisture"
                                      type="number"
                                      step="0.1"
                                      placeholder="e.g., 8.5"
                                      value={testForm.moisture}
                                      onChange={(e) => setTestForm({ ...testForm, moisture: e.target.value })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="purity">Purity</Label>
                                    <Select
                                      value={testForm.purity}
                                      onValueChange={(value) => setTestForm({ ...testForm, purity: value })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select purity result" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Pass">Pass</SelectItem>
                                        <SelectItem value="Fail">Fail</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="adulteration">Adulteration Check</Label>
                                    <Select
                                      value={testForm.adulteration}
                                      onValueChange={(value) => setTestForm({ ...testForm, adulteration: value })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select adulteration result" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="None Detected">None Detected</SelectItem>
                                        <SelectItem value="Detected">Detected</SelectItem>
                                        <SelectItem value="Inconclusive">Inconclusive</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="grade">Grade</Label>
                                    <Select
                                      value={testForm.grade}
                                      onValueChange={(value) => setTestForm({ ...testForm, grade: value })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select grade" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="A">A (Excellent)</SelectItem>
                                        <SelectItem value="B">B (Good)</SelectItem>
                                        <SelectItem value="C">C (Fair)</SelectItem>
                                        <SelectItem value="F">F (Fail)</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="notes">Notes (Optional)</Label>
                                    <Textarea
                                      id="notes"
                                      placeholder="Additional test observations"
                                      value={testForm.notes}
                                      onChange={(e) => setTestForm({ ...testForm, notes: e.target.value })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="report">Upload Report File</Label>
                                    <Button variant="outline" className="w-full bg-transparent">
                                      <Upload className="h-4 w-4 mr-2" />
                                      Choose File
                                    </Button>
                                  </div>
                                  <Button onClick={handleSubmitReport} className="w-full" disabled={loading}>
                                    {loading ? "Submitting..." : "Submit Report"}
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </TableCell>
                      </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Test Reports
                </CardTitle>
                <CardDescription>View completed test reports and results</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {qualityTests.map((test) => (
                    <Card key={test._id} className={`border-l-4 ${test.status === 'PASS' ? 'border-l-green-500' : 'border-l-red-500'}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">Test {test._id}</h3>
                            <StatusBadge status={test.status} />
                          </div>
                          <div className="text-sm text-muted-foreground">{new Date(test.createdAt).toLocaleDateString()}</div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="font-medium">Product ID</div>
                            <div className="text-muted-foreground">{test.productId}</div>
                          </div>
                          <div>
                            <div className="font-medium">Test Type</div>
                            <div className="text-muted-foreground">{test.testType}</div>
                          </div>
                          <div>
                            <div className="font-medium">Moisture</div>
                            <div className="text-muted-foreground">{test.moisturePercent}%</div>
                          </div>
                          <div>
                            <div className="font-medium">Pesticide</div>
                            <div className={`text-muted-foreground ${test.pesticidePass ? 'text-green-600' : 'text-red-600'}`}>
                              {test.pesticidePass ? 'Pass' : 'Fail'}
                            </div>
                          </div>
                          <div>
                            <div className="font-medium">DNA Match</div>
                            <div className={`text-muted-foreground ${test.dnaMatch ? 'text-green-600' : 'text-red-600'}`}>
                              {test.dnaMatch ? 'Pass' : 'Fail'}
                            </div>
                          </div>
                          <div>
                            <div className="font-medium">Tx ID</div>
                            <div className="text-muted-foreground">{test.txId?.slice(0, 20)}...</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Test History
                </CardTitle>
                <CardDescription>Complete history of all tests performed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Test history will appear here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
