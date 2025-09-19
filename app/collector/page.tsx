"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { StatusBadge } from "@/components/status-badge"
import { QRScannerModal } from "@/components/qr-scanner-modal"
import { QRCodeDisplay } from "@/components/qr-code-display"
import { DataTable } from "@/components/data-table"
import { BatchCreateModal } from "@/components/batch-create-modal"
import { useCollections } from "@/hooks/use-collections"
import { useBatches } from "@/hooks/use-batches"
import { useAuth } from "@/hooks/use-auth"
import { Scan, Search, Download, User, Leaf, Calendar, MapPin, Plus, Package } from "lucide-react"
import type { CollectionEvent } from "@/lib/types"

// Mock data for demonstration
const mockFarmerData = {
  id: "FRM001",
  name: "Rajesh Kumar",
  herbType: "Ashwagandha",
  collectionDate: "2024-01-15",
  location: "Kerala, India",
  photo: "/farmer-portrait.png",
}

const mockCollections = [
  {
    id: "COL001",
    farmerId: "FRM001",
    farmerName: "Rajesh Kumar",
    herbType: "Ashwagandha",
    status: "pending" as const,
    collectionDate: "2024-01-15",
    bagId: null,
  },
  {
    id: "COL002",
    farmerId: "FRM002",
    farmerName: "Priya Sharma",
    herbType: "Turmeric",
    status: "approved" as const,
    collectionDate: "2024-01-14",
    bagId: "BAG001",
  },
  {
    id: "COL003",
    farmerId: "FRM003",
    farmerName: "Amit Patel",
    herbType: "Neem",
    status: "rejected" as const,
    collectionDate: "2024-01-13",
    bagId: null,
  },
]

export default function CollectorDashboard() {
  const [activeTab, setActiveTab] = useState("scan")
  const [farmerId, setFarmerId] = useState("")
  const [farmerData, setFarmerData] = useState<typeof mockFarmerData | null>(null)
  const [showQRScanner, setShowQRScanner] = useState(false)
  const [showQRCode, setShowQRCode] = useState<string | null>(null)
  const [selectedCollections, setSelectedCollections] = useState<CollectionEvent[]>([])
  const [showBatchModal, setShowBatchModal] = useState(false)

  const { user } = useAuth()
  const {
    collections: pendingCollections,
    loading: collectionsLoading,
    refetch: refetchCollections,
  } = useCollections("SUBMITTED")
  const { collections: approvedCollections, loading: approvedLoading } = useCollections("APPROVED")
  const { createBatch, loading: batchLoading } = useBatches()

  const sidebarItems = [
    {
      label: "Scan/Enter Farmer QR",
      href: "/collector",
      icon: Scan,
      active: activeTab === "scan",
    },
    {
      label: "Pending Approvals",
      href: "/collector/pending",
      icon: Search,
      active: activeTab === "pending",
    },
    {
      label: "Approved Collections",
      href: "/collector/approved",
      icon: Download,
      active: activeTab === "approved",
    },
    {
      label: "Create Batches",
      href: "/collector/batches",
      icon: Package,
      active: activeTab === "batches",
    },
  ]

  const handleScanFarmer = () => {
    if (farmerId) {
      // Simulate fetching farmer data
      setFarmerData(mockFarmerData)
    }
  }

  const handleQRScan = (result: string) => {
    setFarmerId(result)
    setFarmerData(mockFarmerData)
  }

  const handleApprove = (collectionId: string) => {
    const bagId = `BAG${Date.now()}`
    setFarmerData((prev) => {
      if (!prev) return null
      return { ...prev, bagId }
    })
    setShowQRCode(bagId)
  }

  const handleReject = (collectionId: string) => {
    // Handle rejection logic here
  }

  const downloadQR = (bagId: string) => {
    setShowQRCode(bagId)
  }

  const handleCreateBatch = async (batchData: any) => {
    try {
      const response = await createBatch(batchData)
      if (response.success) {
        setSelectedCollections([])
        refetchCollections()
        // Show success message or QR code
        if (response.data?.qrUrl) {
          setShowQRCode(response.data.batchId)
        }
      }
    } catch (error) {
      console.error("Failed to create batch:", error)
    }
  }

  const collectionColumns = [
    {
      key: "_id",
      label: "Collection ID",
      render: (item: CollectionEvent) => <span className="font-mono text-sm">{item._id}</span>,
    },
    {
      key: "farmerId",
      label: "Farmer",
      render: (item: CollectionEvent) => (
        <div>
          <div className="font-medium">{item.farmerId}</div>
          <div className="text-sm text-muted-foreground">ID: {item.farmerId}</div>
        </div>
      ),
    },
    {
      key: "species",
      label: "Herb Type",
      render: (item: CollectionEvent) => (
        <div className="flex items-center gap-2">
          <Leaf className="h-4 w-4 text-green-600" />
          <span>{item.species}</span>
        </div>
      ),
    },
    {
      key: "timestamp",
      label: "Collection Date",
      render: (item: CollectionEvent) => (
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-blue-600" />
          <span>{new Date(item.timestamp).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      key: "gps",
      label: "Location",
      render: (item: CollectionEvent) => (
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-red-600" />
          <span>
            {item.gps.lat.toFixed(2)}, {item.gps.lon.toFixed(2)}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item: CollectionEvent) => <StatusBadge status={item.status.toLowerCase()} />,
    },
  ]

  return (
    <DashboardLayout userRole="collector" sidebarItems={sidebarItems}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Collector Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome {user?.name} - Manage herb collections and create batches
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-border">
          <Button
            variant={activeTab === "scan" ? "default" : "ghost"}
            onClick={() => setActiveTab("scan")}
            className="rounded-b-none"
          >
            <Scan className="h-4 w-4 mr-2" />
            Scan Farmer QR
          </Button>
          <Button
            variant={activeTab === "pending" ? "default" : "ghost"}
            onClick={() => setActiveTab("pending")}
            className="rounded-b-none"
          >
            <Search className="h-4 w-4 mr-2" />
            Pending ({pendingCollections.length})
          </Button>
          <Button
            variant={activeTab === "approved" ? "default" : "ghost"}
            onClick={() => setActiveTab("approved")}
            className="rounded-b-none"
          >
            <Download className="h-4 w-4 mr-2" />
            Approved ({approvedCollections.length})
          </Button>
          <Button
            variant={activeTab === "batches" ? "default" : "ghost"}
            onClick={() => setActiveTab("batches")}
            className="rounded-b-none"
          >
            <Package className="h-4 w-4 mr-2" />
            Create Batches
          </Button>
        </div>

        {/* Scan/Enter Farmer QR Tab */}
        {activeTab === "scan" && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scan className="h-5 w-5" />
                  Farmer ID Input
                </CardTitle>
                <CardDescription>Enter Farmer Unique ID or scan QR code</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="farmerId">Farmer Unique ID</Label>
                  <div className="flex gap-2">
                    <Input
                      id="farmerId"
                      placeholder="Enter Farmer ID (e.g., FRM001)"
                      value={farmerId}
                      onChange={(e) => setFarmerId(e.target.value)}
                    />
                    <Button onClick={handleScanFarmer} disabled={!farmerId}>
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

            {farmerData && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Farmer Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={farmerData.photo || "/placeholder.svg"}
                      alt="Farmer"
                      className="h-16 w-16 rounded-full object-cover border-2 border-primary/20"
                    />
                    <div>
                      <h3 className="font-semibold">{farmerData.name}</h3>
                      <p className="text-sm text-muted-foreground">ID: {farmerData.id}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Leaf className="h-4 w-4 text-primary" />
                      <span>{farmerData.herbType}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-primary" />
                      <span>{farmerData.collectionDate}</span>
                    </div>
                    <div className="flex items-center gap-2 col-span-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{farmerData.location}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button className="flex-1" onClick={() => handleApprove("COL001")}>
                      Approve
                    </Button>
                    <Button variant="destructive" className="flex-1" onClick={() => handleReject("COL001")}>
                      Deny
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Pending Approvals Tab */}
        {activeTab === "pending" && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Pending Approvals</CardTitle>
                <CardDescription>Collections waiting for your approval</CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable
                  data={pendingCollections}
                  columns={collectionColumns}
                  loading={collectionsLoading}
                  searchable
                  searchPlaceholder="Search collections..."
                  actions={
                    <Button onClick={refetchCollections} variant="outline">
                      <Search className="h-4 w-4 mr-2" />
                      Refresh
                    </Button>
                  }
                />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Approved Collections Tab */}
        {activeTab === "approved" && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Approved Collections</CardTitle>
                <CardDescription>Successfully approved collections ready for batching</CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable
                  data={approvedCollections}
                  columns={collectionColumns}
                  loading={approvedLoading}
                  searchable
                  searchPlaceholder="Search approved collections..."
                />
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "batches" && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Create Batches</CardTitle>
                <CardDescription>Select approved collections to create batches for processing</CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable
                  data={approvedCollections}
                  columns={collectionColumns}
                  loading={approvedLoading}
                  selectable
                  selectedItems={selectedCollections}
                  onSelectionChange={setSelectedCollections}
                  searchable
                  searchPlaceholder="Search collections to batch..."
                  actions={
                    <Button onClick={() => setShowBatchModal(true)} disabled={selectedCollections.length === 0}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Batch ({selectedCollections.length})
                    </Button>
                  }
                />
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <QRScannerModal
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScan={handleQRScan}
        title="Scan Farmer QR Code"
        description="Position the farmer's QR code within the frame"
      />

      {showQRCode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="max-w-sm w-full">
            <QRCodeDisplay data={showQRCode} title="Bag QR Code" description="Download or share this QR code" />
            <Button onClick={() => setShowQRCode(null)} variant="outline" className="w-full mt-4">
              Close
            </Button>
          </div>
        </div>
      )}

      <BatchCreateModal
        open={showBatchModal}
        onOpenChange={setShowBatchModal}
        selectedCollections={selectedCollections}
        onCreateBatch={handleCreateBatch}
        loading={batchLoading}
      />
    </DashboardLayout>
  )
}
