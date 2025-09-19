"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { StatusBadge } from "@/components/ui/status-badge"
import { Badge } from "@/components/ui/badge"
import { Package, Scan, Plus, FileText, Calendar, QrCode, Trash2 } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { getAvailableBatches, mockFinalProducts, mockQualityTests, type Batch, type FinalProduct, type QualityTest } from "@/lib/mock-data"
import { toast } from "sonner"
import { QRCodeSVG } from "qrcode.react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

// Mock data for demonstration
const mockBagData = {
  bagId: "BAG002",
  herbType: "Brahmi",
  farmerName: "Suresh Reddy",
  testStatus: "approved",
  grade: "A",
  purity: "95%",
}

const mockProducts = [
  {
    id: "PROD001",
    name: "Brahmi Memory Booster",
    composition: [
      { herb: "Brahmi", quantity: "500g", bagId: "BAG002" },
      { herb: "Ashwagandha", quantity: "300g", bagId: "BAG004" },
    ],
    manufactureDate: "2024-01-16",
    expiryDate: "2026-01-16",
    status: "completed" as const,
    productQR: "PROD001_QR",
    qualityReport: "quality-report-001.pdf",
  },
  {
    id: "PROD002",
    name: "Turmeric Immunity Blend",
    composition: [
      { herb: "Turmeric", quantity: "400g", bagId: "BAG001" },
      { herb: "Ginger", quantity: "200g", bagId: "BAG005" },
    ],
    manufactureDate: "2024-01-15",
    expiryDate: "2025-01-15",
    status: "completed" as const,
    productQR: "PROD002_QR",
    qualityReport: "quality-report-002.pdf",
  },
]

export default function ManufacturerDashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("inputs")
  const [availableBatches, setAvailableBatches] = useState<Batch[]>([])
  const [selectedBatches, setSelectedBatches] = useState<Batch[]>([])
  const [finalProducts, setFinalProducts] = useState<FinalProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [showProductQR, setShowProductQR] = useState<FinalProduct | null>(null)

  // Product form state
  const [productName, setProductName] = useState("")
  const [formulation, setFormulation] = useState("")
  const [unitsProduced, setUnitsProduced] = useState("")
  const [packagingType, setPackagingType] = useState("")
  const [unitsPerPack, setUnitsPerPack] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (!user || user.role !== "MANUFACTURER") {
      router.push("/login")
      return
    }
    
    // Load available batches that have passed quality tests
    setAvailableBatches(getAvailableBatches())
    setFinalProducts(mockFinalProducts.filter(fp => fp.manufacturerId === user.orgId))
  }, [user, router])

  const handleLogout = () => {
    logout()
    toast.success("Logged out successfully")
    router.push("/")
  }

  const sidebarItems = [
    {
      label: "Batch Inputs",
      href: "#",
      icon: Scan,
      active: activeTab === "inputs",
      onClick: () => setActiveTab("inputs")
    },
    {
      label: "Product Assembly",
      href: "#",
      icon: Package,
      active: activeTab === "assembly",
      onClick: () => setActiveTab("assembly")
    },
    {
      label: "Final Products",
      href: "#",
      icon: QrCode,
      active: activeTab === "products",
      onClick: () => setActiveTab("products")
    },
  ]

  const handleSelectBatch = (batch: Batch) => {
    if (!selectedBatches.some(b => b._id === batch._id)) {
      setSelectedBatches([...selectedBatches, batch])
    }
  }

  const handleRemoveBatch = (batchId: string) => {
    setSelectedBatches(selectedBatches.filter(b => b._id !== batchId))
  }

  const handleCreateProduct = async () => {
    if (!productName || !formulation || !unitsProduced || selectedBatches.length === 0) {
      toast.error("Please fill in all required fields and select at least one batch")
      return
    }

    setLoading(true)
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const newProduct: FinalProduct = {
        _id: `FB-${Date.now()}`,
        finalBatchId: `FB-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        manufacturerId: user?.orgId || "MFG-AYURA-01",
        inputBatchIds: selectedBatches.map(b => b._id),
        formulation,
        unitsProduced: parseInt(unitsProduced),
        packagingDetails: {
          type: packagingType || "bottle",
          unitsPerPack: parseInt(unitsPerPack) || 60
        },
        status: "PENDING_FINAL_TEST",
        qrUrl: "/placeholder.svg",
        qrId: `QR-FB-${Date.now()}`,
        createdAt: new Date().toISOString(),
        timestamp: new Date().toISOString(),
        onChain: true,
        txId: `tx_final_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        notes
      }

      setFinalProducts([...finalProducts, newProduct])

      // Reset form
      setProductName("")
      setFormulation("")
      setUnitsProduced("")
      setPackagingType("")
      setUnitsPerPack("")
      setNotes("")
      setSelectedBatches([])

      toast.success("Final product created successfully! Ready for quality testing.")
      setActiveTab("products")
    } catch (error) {
      toast.error("Failed to create product. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleShowQR = (product: FinalProduct) => {
    setShowProductQR(product)
  }

  if (!user || user.role !== "MANUFACTURER") {
    return null
  }

  return (
    <DashboardLayout userRole="manufacturer" sidebarItems={sidebarItems} onLogout={handleLogout}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Manufacturer Dashboard</h1>
          <p className="text-muted-foreground mt-2">Create products from tested herb batches</p>
        </div>

        {/* Current Section Indicator */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Current Section:</span>
          <span className="font-medium text-foreground capitalize">
            {activeTab === "inputs" && "Available Batches"}
            {activeTab === "assembly" && "Product Assembly"}
            {activeTab === "products" && "Final Products"}
          </span>
        </div>

        {/* Available Batches Tab */}
        {activeTab === "inputs" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Available Batches
                </CardTitle>
                <CardDescription>Quality-tested batches ready for manufacturing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {availableBatches.map((batch) => (
                  <div key={batch._id} className="p-3 border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{batch.batchId || batch._id}</h4>
                        <StatusBadge status={batch.status} />
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleSelectBatch(batch)}
                        disabled={selectedBatches.some((b) => b._id === batch._id)}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Select
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <span>Weight: {batch.weightKg} kg</span>
                      <span>Hub: {batch.hubId}</span>
                      <span>Collections: {batch.collectionIds.length}</span>
                      <span>Created: {new Date(batch.createdAt).toLocaleDateString()}</span>
                    </div>
                    {batch.notes && (
                      <p className="text-sm text-muted-foreground mt-2">{batch.notes}</p>
                    )}
                  </div>
                ))}

                {availableBatches.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No quality-tested batches available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {selectedBatches.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Selected Batches
                  </CardTitle>
                  <CardDescription>Batches selected for final product creation</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedBatches.map((batch) => (
                    <div key={batch._id} className="p-3 border border-primary/20 bg-primary/5 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{batch.batchId || batch._id}</h4>
                          <StatusBadge status={batch.status} />
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRemoveBatch(batch._id)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Remove
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                        <span>Weight: {batch.weightKg} kg</span>
                        <span>Collections: {batch.collectionIds.length}</span>
                      </div>
                    </div>
                  ))}

                  <div className="pt-4 border-t">
                    <div className="flex justify-between text-sm font-medium">
                      <span>Total Weight:</span>
                      <span>{selectedBatches.reduce((sum, b) => sum + b.weightKg, 0)} kg</span>
                    </div>
                    <div className="flex justify-between text-sm font-medium">
                      <span>Total Batches:</span>
                      <span>{selectedBatches.length}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Product Assembly Tab */}
        {activeTab === "assembly" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Final Product Creation
                </CardTitle>
                <CardDescription>Create a final product from selected quality-tested batches</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="productName">Product Name</Label>
                    <Input
                      id="productName"
                      placeholder="e.g., Ashwagandha Memory Capsules"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="formulation">Formulation</Label>
                    <Input
                      id="formulation"
                      placeholder="e.g., Ashwagandha 500mg capsules"
                      value={formulation}
                      onChange={(e) => setFormulation(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unitsProduced">Units Produced</Label>
                    <Input
                      id="unitsProduced"
                      type="number"
                      placeholder="e.g., 1000"
                      value={unitsProduced}
                      onChange={(e) => setUnitsProduced(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="packagingType">Packaging Type</Label>
                    <Input
                      id="packagingType"
                      placeholder="e.g., bottle, blister pack"
                      value={packagingType}
                      onChange={(e) => setPackagingType(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unitsPerPack">Units per Pack</Label>
                    <Input
                      id="unitsPerPack"
                      type="number"
                      placeholder="e.g., 60"
                      value={unitsPerPack}
                      onChange={(e) => setUnitsPerPack(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Input
                    id="notes"
                    placeholder="Additional product information..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Selected Batches ({selectedBatches.length})</Label>
                    <Button variant="outline" size="sm" onClick={() => setActiveTab("inputs")}>
                      <Plus className="h-4 w-4 mr-2" />
                      Select Batches
                    </Button>
                  </div>

                  {selectedBatches.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8 border border-dashed border-border rounded-lg">
                      No batches selected. Go to Available Batches to select input batches.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {selectedBatches.map((batch) => (
                        <div key={batch._id} className="flex items-center gap-4 p-3 border border-border rounded-lg">
                          <div className="flex-1">
                            <p className="font-medium">{batch.batchId || batch._id}</p>
                            <p className="text-sm text-muted-foreground">
                              Weight: {batch.weightKg} kg • Collections: {batch.collectionIds.length}
                            </p>
                          </div>
                          <StatusBadge status={batch.status} />
                          <Button variant="outline" size="sm" onClick={() => handleRemoveBatch(batch._id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <div className="text-sm font-medium">Summary:</div>
                        <div className="text-sm text-muted-foreground">
                          Total Weight: {selectedBatches.reduce((sum, b) => sum + b.weightKg, 0)} kg • 
                          Total Batches: {selectedBatches.length}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  onClick={handleCreateProduct}
                  disabled={
                    !productName ||
                    !formulation ||
                    !unitsProduced ||
                    selectedBatches.length === 0 ||
                    loading
                  }
                  className="w-full"
                >
                  <Package className="h-4 w-4 mr-2" />
                  {loading ? "Creating Product..." : "Create Final Product"}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Final Products Tab */}
        {activeTab === "products" && (
          <Card>
            <CardHeader>
              <CardTitle>Final Products</CardTitle>
              <CardDescription>Created final products awaiting quality certification</CardDescription>
            </CardHeader>
            <CardContent>
              {finalProducts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No final products created yet</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {finalProducts.map((product) => (
                    <div key={product._id} className="p-4 border border-border rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <h4 className="text-lg font-semibold">{product.formulation}</h4>
                          <StatusBadge status={product.status} />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <FileText className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                          <Button size="sm" onClick={() => handleShowQR(product)}>
                            <QrCode className="h-4 w-4 mr-2" />
                            View QR
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-primary" />
                            <span className="text-muted-foreground">Final Batch ID:</span>
                            <span className="font-mono">{product.finalBatchId || product._id}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-primary" />
                            <span className="text-muted-foreground">Created:</span>
                            <span>{new Date(product.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">Units Produced:</span>
                            <span>{product.unitsProduced}</span>
                          </div>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <QrCode className="h-4 w-4 text-primary" />
                            <span className="text-muted-foreground">QR ID:</span>
                            <span className="font-mono">{product.qrId || product._id}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">Packaging:</span>
                            <span>
                              {typeof product.packagingDetails === 'string' 
                                ? product.packagingDetails 
                                : `${product.packagingDetails.type} (${product.packagingDetails.unitsPerPack} units)`
                              }
                            </span>
                          </div>
                          {product.txId && (
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">Tx ID:</span>
                              <span className="font-mono text-xs">{product.txId.slice(0, 20)}...</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h5 className="font-medium text-sm">Input Batches:</h5>
                        <div className="flex flex-wrap gap-2">
                          {product.inputBatchIds.map((batchId, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {batchId}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {product.notes && (
                        <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                          <h5 className="font-medium text-sm mb-1">Notes:</h5>
                          <p className="text-sm text-muted-foreground">{product.notes}</p>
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

      {/* QR Code Display Modal */}
      <Dialog open={!!showProductQR} onOpenChange={() => setShowProductQR(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Final Product QR Code</DialogTitle>
            <DialogDescription>
              QR code for {showProductQR?.formulation}
            </DialogDescription>
          </DialogHeader>
          
          {showProductQR && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <QRCodeSVG 
                  value={showProductQR.qrId || showProductQR._id} 
                  size={200}
                  level="M"
                  includeMargin
                />
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Final Batch ID:</span>
                  <span className="font-mono">{showProductQR.finalBatchId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">QR ID:</span>
                  <span className="font-mono">{showProductQR.qrId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <StatusBadge status={showProductQR.status} />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Units:</span>
                  <span>{showProductQR.unitsProduced}</span>
                </div>
              </div>
              
              <Button 
                onClick={() => setShowProductQR(null)} 
                className="w-full" 
                variant="outline"
              >
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
