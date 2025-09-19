"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { FileUploader } from "@/components/file-uploader"
import { QRCodeGenerator } from "@/components/qr-code-generator"
import { X, Package } from "lucide-react"
import type { CollectionEvent, CreateBatchRequest } from "@/lib/types"

interface BatchCreateModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedCollections: CollectionEvent[]
  onCreateBatch: (batchData: CreateBatchRequest) => Promise<void>
  loading?: boolean
}

export function BatchCreateModal({
  open,
  onOpenChange,
  selectedCollections,
  onCreateBatch,
  loading = false,
}: BatchCreateModalProps) {
  const [formData, setFormData] = useState({
    weightKg: 0,
    storageCondition: "dry" as "dry" | "refrigerated",
    notes: "",
    photos: [] as Array<{ url: string; hash: string; filename: string }>,
  })
  const [showQRPreview, setShowQRPreview] = useState(false)
  const [generatedBatchId, setGeneratedBatchId] = useState("")

  const totalWeight = selectedCollections.reduce((sum, collection) => sum + 5, 0) // Assuming 5kg per collection

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Generate batch ID
    const batchId = `BATCH-${Date.now()}`
    setGeneratedBatchId(batchId)

    const batchData: CreateBatchRequest = {
      hubId: "HUB-01", // This should come from auth context
      collectionIds: selectedCollections.map((c) => c._id),
      weightKg: formData.weightKg || totalWeight,
      storageCondition: formData.storageCondition,
      notes: formData.notes,
      photos: formData.photos.map((p) => p.url),
    }

    try {
      await onCreateBatch(batchData)
      setShowQRPreview(true)
    } catch (error) {
      console.error("Failed to create batch:", error)
    }
  }

  const handleFilesUploaded = (files: Array<{ url: string; hash: string; filename: string }>) => {
    setFormData((prev) => ({
      ...prev,
      photos: [...prev.photos, ...files],
    }))
  }

  const removePhoto = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }))
  }

  const handleClose = () => {
    onOpenChange(false)
    setShowQRPreview(false)
    setGeneratedBatchId("")
    // Reset form
    setFormData({
      weightKg: 0,
      storageCondition: "dry",
      notes: "",
      photos: [],
    })
  }

  if (showQRPreview && generatedBatchId) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Batch Created Successfully
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-center">
              <Badge className="mb-4">Batch ID: {generatedBatchId}</Badge>
              <p className="text-sm text-muted-foreground">
                Your batch has been created and recorded on the blockchain.
              </p>
            </div>

            <QRCodeGenerator
              data={generatedBatchId}
              title="Batch QR Code"
              description="Download or share this QR code for traceability"
            />
          </div>

          <DialogFooter>
            <Button onClick={handleClose} className="w-full">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Batch</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Selected Collections Summary */}
          <div className="space-y-2">
            <Label>Selected Collections ({selectedCollections.length})</Label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {selectedCollections.map((collection) => (
                <Badge key={collection._id} variant="secondary">
                  {collection._id} - {collection.species}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column - Basic Info */}
            <div className="space-y-4">
              {/* Weight */}
              <div className="space-y-2">
                <Label htmlFor="weight">Total Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  value={formData.weightKg || totalWeight}
                  onChange={(e) => setFormData((prev) => ({ ...prev, weightKg: Number.parseFloat(e.target.value) }))}
                  placeholder={`Estimated: ${totalWeight} kg`}
                />
              </div>

              {/* Storage Condition */}
              <div className="space-y-2">
                <Label>Storage Condition</Label>
                <Select
                  value={formData.storageCondition}
                  onValueChange={(value: "dry" | "refrigerated") =>
                    setFormData((prev) => ({ ...prev, storageCondition: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dry">Dry Storage</SelectItem>
                    <SelectItem value="refrigerated">Refrigerated</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes about this batch..."
                  rows={4}
                />
              </div>
            </div>

            {/* Right Column - File Upload */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Batch Photos</Label>
                <FileUploader
                  onFilesUploaded={handleFilesUploaded}
                  maxFiles={5}
                  allowedTypes={["image/jpeg", "image/png", "image/webp"]}
                  allowedExtensions={[".jpg", ".jpeg", ".png", ".webp"]}
                  basePath={`batches/${Date.now()}`}
                  className="h-full"
                />
              </div>

              {/* Uploaded Photos Preview */}
              {formData.photos.length > 0 && (
                <div className="space-y-2">
                  <Label>Uploaded Photos ({formData.photos.length})</Label>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                    {formData.photos.map((photo, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square bg-muted rounded border overflow-hidden">
                          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground p-2">
                            📷 {photo.filename}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute -top-2 -right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removePhoto(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        <div className="absolute bottom-1 left-1 right-1">
                          <Badge variant="secondary" className="text-xs truncate">
                            {photo.hash.substring(0, 8)}...
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || selectedCollections.length === 0}>
              {loading ? "Creating..." : "Create Batch"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
