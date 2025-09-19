"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { QrCode, Download, Copy, Check } from "lucide-react"

interface QRCodeDisplayProps {
  data: string
  title?: string
  description?: string
  size?: number
  className?: string
}

export function QRCodeDisplay({
  data,
  title = "QR Code",
  description,
  size = 200,
  className = "",
}: QRCodeDisplayProps) {
  const [copied, setCopied] = useState(false)

  // Generate QR code URL using a placeholder service
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}&bgcolor=ffffff&color=15803d`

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
    const link = document.createElement("a")
    link.href = qrCodeUrl
    link.download = `qr-code-${data}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Card className={className}>
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <QrCode className="h-5 w-5" />
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* QR Code Image */}
        <div className="flex justify-center">
          <div className="p-4 bg-white rounded-lg border-2 border-border">
            <img
              src={qrCodeUrl || "/placeholder.svg"}
              alt={`QR Code for ${data}`}
              className="block"
              width={size}
              height={size}
            />
          </div>
        </div>

        {/* Data Display */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">Data:</p>
          <p className="font-mono text-sm bg-muted px-3 py-2 rounded border break-all">{data}</p>
        </div>

        {/* Action Buttons */}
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
          <Button onClick={handleDownload} className="flex-1">
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
