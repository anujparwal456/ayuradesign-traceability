import { type NextRequest, NextResponse } from "next/server"
import { blockchainService } from "@/lib/blockchain-service"
import { verifyToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await verifyToken(token)
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { type, data } = await request.json()

    let transaction
    switch (type) {
      case "batch_creation":
        transaction = await blockchainService.createBatch(data)
        break
      case "quality_test":
        transaction = await blockchainService.recordQualityTest(data)
        break
      case "final_product":
        transaction = await blockchainService.createFinalProduct(data)
        break
      default:
        return NextResponse.json({ error: "Invalid transaction type" }, { status: 400 })
    }

    return NextResponse.json({ transaction })
  } catch (error) {
    console.error("Blockchain submission error:", error)
    return NextResponse.json({ error: "Failed to submit to blockchain" }, { status: 500 })
  }
}
