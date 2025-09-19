"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { QrCode, Download, Copy, Check, Settings, RefreshCw } from "lucide-react"
import { generateQRCode } from "@/lib/file-storage"

interface QRCodeGeneratorProps {
  data: string
  title?: string
  description?: string
  onGenerated?: (qrUrl: string) => void
  className?: string
}

export function QRCodeGenerator({
  data,
  title = "QR Code Generator",
  description,
  onGenerated,
  className = "",
}: QRCodeGeneratorProps) {
  const [qrUrl, setQrUrl] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [settings, setSettings] = useState({
    size: 256,
    errorCorrection: "M",
    format: "PNG",
    backgroundColor: "#ffffff",
    foregroundColor: "#000000",
  })
  const [showSettings, setShowSettings] = useState(false)

  const generateQR = async () => {
    if (!data) return

    setLoading(true)
    try {
      // Create filename based on data and timestamp
      const filename = `qr_${data.replace(/[^a-zA-Z0-9]/g, "_")}_${Date.now()}`
      const url = await generateQRCode(data, filename)
      setQrUrl(url)
      onGenerated?.(url)
    } catch (error) {
      console.error("Failed to generate QR code:", error)
    } finally {
      setLoading(false)
    }
  }

  // Generate QR code when data changes
  useEffect(() => {
    if (data) {
      generateQR()
    }
  }, [data])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const handleDownload = () => {
    if (!qrUrl) return

    const link = document.createElement("a")
    link.href = qrUrl
    link.download = `qr-code-${data.replace(/[^a-zA-Z0-9]/g, "_")}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Generate QR code URL with current settings (for preview)
  const getQRCodeUrl = () => {
    if (qrUrl) return qrUrl

    // Fallback to external service for preview
    const params = new URLSearchParams({
      size: `${settings.size}x${settings.size}`,
      data: data,
      bgcolor: settings.backgroundColor.replace("#", ""),
      color: settings.foregroundColor.replace("#", ""),
      ecc: settings.errorCorrection,
      format: settings.format.toLowerCase(),
    })

    return `https://api.qrserver.com/v1/create-qr-code/?${params}`
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              {title}
            </CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowSettings(!showSettings)}>
              <Settings className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={generateQR} disabled={loading || !data}>
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Settings Panel */}
        {showSettings && (
          <Card className="border-dashed">
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="size">Size</Label>
                  <Select
                    value={settings.size.toString()}
                    onValueChange={(value) => setSettings((prev) => ({ ...prev, size: Number.parseInt(value) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="128">128x128</SelectItem>
                      <SelectItem value="256">256x256</SelectItem>
                      <SelectItem value="512">512x512</SelectItem>
                      <SelectItem value="1024">1024x1024</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="errorCorrection">Error Correction</Label>
                  <Select
                    value={settings.errorCorrection}
                    onValueChange={(value) => setSettings((prev) => ({ ...prev, errorCorrection: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L">Low (7%)</SelectItem>
                      <SelectItem value="M">Medium (15%)</SelectItem>
                      <SelectItem value="Q">Quartile (25%)</SelectItem>
                      <SelectItem value="H">High (30%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bgColor">Background</Label>
                  <Input
                    type="color"
                    value={settings.backgroundColor}
                    onChange={(e) => setSettings((prev) => ({ ...prev, backgroundColor: e.target.value }))}
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fgColor">Foreground</Label>
                  <Input
                    type="color"
                    value={settings.foregroundColor}
                    onChange={(e) => setSettings((prev) => ({ ...prev, foregroundColor: e.target.value }))}
                    className="h-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* QR Code Display */}
        <div className="flex justify-center">
          <div className="relative">
            {loading ? (
              <div className="flex items-center justify-center w-64 h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                <div className="text-center">
                  <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Generating QR Code...</p>
                </div>
              </div>
            ) : data ? (
              <div className="p-4 bg-white rounded-lg border-2 border-border shadow-sm">
                <img
                  src={getQRCodeUrl() || "/placeholder.svg"}
                  alt={`QR Code for ${data}`}
                  className="block"
                  width={settings.size}
                  height={settings.size}
                  onError={(e) => {
                    console.error("QR code image failed to load")
                    e.currentTarget.src = "/placeholder.svg"
                  }}
                />
              </div>
            ) : (
              <div className="flex items-center justify-center w-64 h-64 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                <div className="text-center">
                  <QrCode className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No data to encode</p>
                </div>
              </div>
            )}

            {qrUrl && <Badge className="absolute -top-2 -right-2 bg-green-500">Generated</Badge>}
          </div>
        </div>

        {/* Data Display */}
        {data && (
          <div className="space-y-2">
            <Label>Encoded Data:</Label>
            <div className="p-3 bg-muted rounded-lg border">
              <p className="font-mono text-sm break-all">{data}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {data && (
          <div className="flex gap-2">
            <Button onClick={handleCopy} variant="outline" className="flex-1 bg-transparent">
              {copied ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Data
                </>
              )}
            </Button>
            <Button onClick={handleDownload} className="flex-1" disabled={!qrUrl}>
              <Download className="h-4 w-4 mr-2" />
              Download QR
            </Button>
          </div>
        )}

        {/* QR Code Info */}
        <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
          <div>
            <span className="font-medium">Size:</span> {settings.size}x{settings.size}
          </div>
          <div>
            <span className="font-medium">Error Correction:</span> {settings.errorCorrection}
          </div>
          <div>
            <span className="font-medium">Format:</span> {settings.format}
          </div>
          <div>
            <span className="font-medium">Data Length:</span> {data?.length || 0} chars
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
