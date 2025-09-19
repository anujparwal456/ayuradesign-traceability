"use client"

import { useState, useRef, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Camera, X, Scan, Flashlight, RotateCcw, Type } from "lucide-react"

interface QRScannerModalProps {
  isOpen: boolean
  onClose: () => void
  onScan: (result: string) => void
  title?: string
  description?: string
}

export function QRScannerModal({
  isOpen,
  onClose,
  onScan,
  title = "Scan QR Code",
  description = "Position the QR code within the frame to scan",
}: QRScannerModalProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [manualInput, setManualInput] = useState("")
  const [showManualInput, setShowManualInput] = useState(false)
  const [flashlightOn, setFlashlightOn] = useState(false)
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment")
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const startCamera = async () => {
    try {
      setError(null)
      setIsScanning(true)

      // Stop existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => {
          startQRDetection()
        }
      }

      // Enable flashlight if supported
      const track = stream.getVideoTracks()[0]
      if (track && "torch" in track.getCapabilities()) {
        await track.applyConstraints({
          advanced: [{ torch: flashlightOn } as any],
        })
      }
    } catch (err) {
      console.error("Camera error:", err)
      setError("Camera access denied or not available")
      setIsScanning(false)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current)
      scanIntervalRef.current = null
    }
    setIsScanning(false)
    setFlashlightOn(false)
  }

  const startQRDetection = () => {
    // Simulate QR code detection
    scanIntervalRef.current = setInterval(() => {
      if (Math.random() < 0.1) {
        // 10% chance per scan
        const mockQRCodes = ["FB-001", "FB-002", "BATCH-001", "BATCH-002", "FRM001", "HUB-01", "LAB-01", "MFG-01"]
        const randomCode = mockQRCodes[Math.floor(Math.random() * mockQRCodes.length)]
        handleScanResult(randomCode)
      }
    }, 1000)
  }

  const handleScanResult = (result: string) => {
    onScan(result)
    handleClose()
  }

  const toggleFlashlight = async () => {
    if (!streamRef.current) return

    const track = streamRef.current.getVideoTracks()[0]
    if (track && "torch" in track.getCapabilities()) {
      try {
        await track.applyConstraints({
          advanced: [{ torch: !flashlightOn } as any],
        })
        setFlashlightOn(!flashlightOn)
      } catch (err) {
        console.error("Flashlight error:", err)
      }
    }
  }

  const switchCamera = () => {
    const newFacingMode = facingMode === "environment" ? "user" : "environment"
    setFacingMode(newFacingMode)
    if (isScanning) {
      startCamera()
    }
  }

  const handleManualSubmit = () => {
    if (manualInput.trim()) {
      handleScanResult(manualInput.trim())
    }
  }

  const simulateScan = () => {
    const mockQRCodes = ["FB-001", "BATCH-001", "FRM001", "HUB-01"]
    const randomCode = mockQRCodes[Math.floor(Math.random() * mockQRCodes.length)]
    handleScanResult(randomCode)
  }

  const handleClose = () => {
    stopCamera()
    setShowManualInput(false)
    setManualInput("")
    onClose()
  }

  useEffect(() => {
    if (isOpen && !showManualInput) {
      startCamera()
    } else {
      stopCamera()
    }

    return () => stopCamera()
  }, [isOpen, facingMode, showManualInput])

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={!showManualInput ? "default" : "outline"}
              size="sm"
              onClick={() => setShowManualInput(false)}
              className="flex-1"
            >
              <Camera className="h-4 w-4 mr-2" />
              Camera
            </Button>
            <Button
              variant={showManualInput ? "default" : "outline"}
              size="sm"
              onClick={() => setShowManualInput(true)}
              className="flex-1"
            >
              <Type className="h-4 w-4 mr-2" />
              Manual
            </Button>
          </div>

          {/* Camera View */}
          {!showManualInput && (
            <div className="space-y-4">
              <div className="relative aspect-square bg-muted rounded-lg overflow-hidden">
                {isScanning ? (
                  <div className="relative w-full h-full">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />

                    {/* Scanning Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-48 h-48 border-2 border-primary rounded-lg relative">
                        {/* Corner markers */}
                        <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                        <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-primary rounded-br-lg" />

                        {/* Scanning Line Animation */}
                        <div className="absolute inset-x-0 top-0 h-0.5 bg-primary animate-pulse scanning-line" />
                      </div>
                    </div>

                    {/* Status Badge */}
                    <Badge className="absolute top-2 left-2 bg-green-500">Scanning...</Badge>

                    {/* Camera Controls */}
                    <div className="absolute bottom-2 right-2 flex gap-2">
                      <Button size="sm" variant="secondary" onClick={switchCamera}>
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant={flashlightOn ? "default" : "secondary"} onClick={toggleFlashlight}>
                        <Flashlight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : error ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-4">
                    <Camera className="h-12 w-12 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground mb-4">{error}</p>
                    <Button onClick={startCamera} variant="outline">
                      Try Again
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center p-4">
                    <Camera className="h-12 w-12 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Starting camera...</p>
                  </div>
                )}
              </div>

              {/* Demo Button */}
              <Button onClick={simulateScan} variant="outline" className="w-full bg-transparent">
                <Scan className="h-4 w-4 mr-2" />
                Simulate Scan (Demo)
              </Button>
            </div>
          )}

          {/* Manual Input */}
          {showManualInput && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="manual-input">Enter QR Code Data</Label>
                <Input
                  id="manual-input"
                  placeholder="e.g., FB-001, BATCH-001, FRM001"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleManualSubmit()}
                />
              </div>
              <Button onClick={handleManualSubmit} className="w-full" disabled={!manualInput.trim()}>
                Submit
              </Button>
            </div>
          )}

          {/* Close Button */}
          <Button variant="outline" onClick={handleClose} className="w-full bg-transparent">
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
        </div>

        {/* Hidden canvas for QR detection */}
        <canvas ref={canvasRef} className="hidden" />
      </DialogContent>

      <style jsx>{`
        .scanning-line {
          animation: scan 2s linear infinite;
        }
        
        @keyframes scan {
          0% { top: 0; }
          100% { top: calc(100% - 2px); }
        }
      `}</style>
    </Dialog>
  )
}
