import { type NextRequest, NextResponse } from "next/server"
import { blockchainService } from "@/lib/blockchain-service"

export async function GET(request: NextRequest, { params }: { params: { qrCode: string } }) {
  try {
    const { qrCode } = params

    if (!qrCode) {
      return NextResponse.json({ error: "QR code is required" }, { status: 400 })
    }

    const verification = await blockchainService.verifyProvenance(qrCode)

    return NextResponse.json({ verification })
  } catch (error) {
    console.error("Blockchain verification error:", error)
    return NextResponse.json({ error: "Failed to verify provenance" }, { status: 500 })
  }
}
