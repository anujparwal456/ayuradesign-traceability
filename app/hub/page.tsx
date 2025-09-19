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
import { StatusBadge } from "@/components/ui/status-badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { QRCodeSVG } from "qrcode.react"
import { Package, Plus, Eye, MapPin, Calendar, Leaf, Camera, Download, Weight, User } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { getCollectionEvents, getBatches, type CollectionEvent, type Batch } from "@/lib/mock-data"
import { toast } from "sonner"
import Image from "next/image"


export default function HubDashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [selectedEvents, setSelectedEvents] = useState<string[]>([])
  const [collectionEvents, setCollectionEvents] = useState<CollectionEvent[]>([])
  const [batches, setBatches] = useState<Batch[]>([])
  const [batchForm, setBatchForm] = useState({
    weight: "",
    storageCondition: "",
    notes: "",
    photo: null as File | null,
  })
  const [showBatchModal, setShowBatchModal] = useState(false)
  const [generatedBatch, setGeneratedBatch] = useState<Batch | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("events")

  useEffect(() => {
    if (!user || user.role !== "HUB") {
      router.push("/login")
      return
    }
    
    // Load collection events and batches
    setCollectionEvents(getCollectionEvents("SUBMITTED"))
    setBatches(getBatches())
  }, [user, router])

  const handleLogout = () => {
    logout()
    toast.success("Logged out successfully")
    router.push("/")
  }

  const sidebarItems = [
    { 
      label: "Collection Events", 
      href: "#", 
      icon: Eye, 
      active: activeTab === "events",
      onClick: () => setActiveTab("events")
    },
    { 
      label: "Create Batch", 
      href: "#", 
      icon: Plus, 
      active: activeTab === "create",
      onClick: () => setActiveTab("create")
    },
    { 
      label: "My Batches", 
      href: "#", 
      icon: Package, 
      active: activeTab === "batches",
      onClick: () => setActiveTab("batches")
    },
  ]

  const handleEventSelection = (eventId: string, checked: boolean) => {
    if (checked) {
      setSelectedEvents([...selectedEvents, eventId])
    } else {
      setSelectedEvents(selectedEvents.filter((id) => id !== eventId))
    }
  }

  const handleCreateBatch = async () => {
    if (selectedEvents.length > 0 && batchForm.weight && batchForm.storageCondition) {
      setLoading(true)
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        const newBatch: Batch = {
          _id: `BATCH-${Date.now()}`,
          batchId: `BATCH-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
          hubId: user?.orgId || "HUB-KERALA-01",
          createdBy: user?._id || "HUB-001",
          collectionIds: selectedEvents,
          weightKg: parseFloat(batchForm.weight),
          storageCondition: batchForm.storageCondition,
          photos: ["/placeholder.jpg"],
          createdAt: new Date().toISOString(),
          timestamp: new Date().toISOString(),
          status: "ON_CHAIN",
          onChain: true,
          txId: `tx_batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          qrUrl: "/placeholder.svg",
          qrId: `QR-BATCH-${Date.now()}`,
          notes: batchForm.notes
        }
        
        setBatches([...batches, newBatch])
        setGeneratedBatch(newBatch)
        setShowBatchModal(false)
        
        // Reset form
        setBatchForm({ weight: "", storageCondition: "", notes: "", photo: null })
        setSelectedEvents([])
        
        toast.success("Batch created successfully! Payment triggered for farmers.")
      } catch (error) {
        toast.error("Failed to create batch. Please try again.")
      } finally {
        setLoading(false)
      }
    }
  }

  if (!user || user.role !== "HUB") {
    return null
  }

  return (
    <DashboardLayout userRole="hub" sidebarItems={sidebarItems} onLogout={handleLogout}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Hub Dashboard</h1>
            <p className="text-muted-foreground">Manage collection events and create batches</p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="events">Collection Events</TabsTrigger>
            <TabsTrigger value="create">Create Batch</TabsTrigger>
            <TabsTrigger value="batches">My Batches</TabsTrigger>
          </TabsList>

          <TabsContent value="events" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Submitted Collection Events
                </CardTitle>
                <CardDescription>View all collection events submitted by farmers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Farmer ID</TableHead>
                        <TableHead>Farmer Name</TableHead>
                        <TableHead>Herb Type</TableHead>
                        <TableHead>Photo</TableHead>
                        <TableHead>GPS Location</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Weight</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {collectionEvents.map((event) => (
                        <TableRow key={event._id}>
                          <TableCell className="font-medium">{event.farmerId}</TableCell>
                          <TableCell>{event.farmerName}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Leaf className="h-4 w-4 text-green-600" />
                              {event.herbType}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Image
                              src={event.photoUrl || "/placeholder.svg"}
                              alt={event.herbType}
                              width={48}
                              height={48}
                              className="rounded-lg object-cover"
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm">
                              <MapPin className="h-3 w-3" />
                              {event.location.address}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm">
                              <Calendar className="h-3 w-3" />
                              {new Date(event.timestamp).toLocaleDateString()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm">
                              <Weight className="h-3 w-3" />
                              {event.weightKg} kg
                            </div>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={event.status} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Create New Batch
                </CardTitle>
                <CardDescription>Select collection events and create a new batch for processing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Collection Events Selection */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Step 1: Select Collection Events</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">Select</TableHead>
                          <TableHead>Farmer ID</TableHead>
                          <TableHead>Farmer Name</TableHead>
                          <TableHead>Herb Type</TableHead>
                          <TableHead>Photo</TableHead>
                          <TableHead>GPS Location</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Weight</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {collectionEvents.map((event) => (
                          <TableRow key={event._id}>
                            <TableCell>
                              <Checkbox
                                checked={selectedEvents.includes(event._id)}
                                onCheckedChange={(checked) => handleEventSelection(event._id, checked as boolean)}
                              />
                            </TableCell>
                            <TableCell className="font-medium">{event.farmerId}</TableCell>
                            <TableCell>{event.farmerName}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Leaf className="h-4 w-4 text-green-600" />
                                {event.herbType}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Image
                                src={event.photoUrl || "/placeholder.svg"}
                                alt={event.herbType}
                                width={48}
                                height={48}
                                className="rounded-lg object-cover"
                              />
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm">
                                <MapPin className="h-3 w-3" />
                                {event.location.address}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm">
                                <Calendar className="h-3 w-3" />
                                {new Date(event.timestamp).toLocaleDateString()}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm">
                                <Weight className="h-3 w-3" />
                                {event.weightKg} kg
                              </div>
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={event.status} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Batch Creation Form */}
                  {selectedEvents.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Step 2: Create Batch</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="weight">Total Weight (kg)</Label>
                          <Input
                            id="weight"
                            type="number"
                            placeholder="Enter total weight"
                            value={batchForm.weight}
                            onChange={(e) => setBatchForm({ ...batchForm, weight: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="storage">Storage Condition</Label>
                          <Select
                            value={batchForm.storageCondition}
                            onValueChange={(value) => setBatchForm({ ...batchForm, storageCondition: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select storage condition" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cool-dry">Cool & Dry</SelectItem>
                              <SelectItem value="refrigerated">Refrigerated</SelectItem>
                              <SelectItem value="room-temp">Room Temperature</SelectItem>
                              <SelectItem value="controlled">Controlled Environment</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes">Notes (Optional)</Label>
                        <Textarea
                          id="notes"
                          placeholder="Additional notes about the batch"
                          value={batchForm.notes}
                          onChange={(e) => setBatchForm({ ...batchForm, notes: e.target.value })}
                        />
                      </div>
                      <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
                        <span className="text-sm font-medium">{selectedEvents.length} event(s) selected</span>
                        <Button 
                          onClick={handleCreateBatch} 
                          disabled={!batchForm.weight || !batchForm.storageCondition || loading}
                          className="bg-primary hover:bg-primary/90"
                        >
                          {loading ? "Creating Batch..." : "Create Batch"}
                          <Plus className="h-4 w-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {selectedEvents.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Select one or more collection events to create a batch</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="batches" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  My Batches
                </CardTitle>
                <CardDescription>View and manage your created batches</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {batches.concat(generatedBatch ? [generatedBatch] : []).map((batch) => (
                    <Card key={batch._id} className="border-l-4 border-l-green-500">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">Batch {batch.batchId || batch._id}</h3>
                              <StatusBadge status={batch.status} />
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                              <div>Weight: {batch.weightKg} kg</div>
                              <div>Collections: {batch.collectionIds.length}</div>
                              <div>Storage: {batch.storageCondition}</div>
                              <div>Created: {new Date(batch.createdAt).toLocaleDateString()}</div>
                              {batch.txId && <div className="col-span-2">Tx ID: {batch.txId.slice(0, 20)}...</div>}
                            </div>
                          </div>
                          <div className="flex flex-col items-center gap-2">
                            <QRCodeSVG value={batch.qrId || batch._id} size={80} />
                            <Button variant="outline" size="sm">
                              <Download className="h-4 w-4 mr-2" />
                              Download QR
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
