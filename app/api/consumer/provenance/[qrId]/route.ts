import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import type { ProvenanceBundle, ApiResponse } from "@/lib/types"

export async function GET(request: NextRequest, { params }: { params: { qrId: string } }) {
  try {
    const { qrId } = params

    if (!qrId) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "QR ID is required",
        },
        { status: 400 },
      )
    }

    const db = await getDatabase()
    const provenanceData = await db.getProvenanceData(qrId)

    if (!provenanceData) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Product not found",
        },
        { status: 404 },
      )
    }

    return NextResponse.json<ApiResponse<ProvenanceBundle>>({
      success: true,
      data: provenanceData,
    })
  } catch (error) {
    console.error("Get provenance error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
