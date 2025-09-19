import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, COLLECTIONS } from "@/lib/db"
import { authenticateRequest, hasRole } from "@/lib/auth"
import { fabricGateway } from "@/lib/fabric-gateway"
import { generateQRCode } from "@/lib/file-storage"
import type { FinalProduct, CreateFinalProductRequest, ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const payload = await authenticateRequest(request)

    if (!hasRole(payload.role, ["MANUFACTURER"])) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Insufficient permissions",
        },
        { status: 403 },
      )
    }

    const body: CreateFinalProductRequest = await request.json()
    const { manufacturerId, inputBatchIds, formulation, unitsProduced, packagingDetails, notes } = body

    if (!manufacturerId || !inputBatchIds?.length || !formulation || !unitsProduced) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Manufacturer ID, input batches, formulation, and units produced are required",
        },
        { status: 400 },
      )
    }

    const db = await getDatabase()
    const finalProductsCollection = db.collection<FinalProduct>(COLLECTIONS.FINAL_PRODUCTS)
    const batchesCollection = db.collection(COLLECTIONS.BATCHES)

    // Validate input batches exist and are available
    const batches = await batchesCollection.find({ _id: { $in: inputBatchIds }, status: "ON_CHAIN" }).toArray()

    if (batches.length !== inputBatchIds.length) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Some input batches are not available",
        },
        { status: 400 },
      )
    }

    // Generate final product ID
    const finalBatchId = `FB-${Date.now()}`

    // Create final product record
    const finalProduct: FinalProduct = {
      _id: finalBatchId,
      manufacturerId,
      inputBatchIds,
      formulation,
      unitsProduced,
      packagingDetails,
      status: "CREATED",
      qrUrl: "",
      createdAt: new Date().toISOString(),
      onChain: false,
      txId: null,
      notes,
    }

    await finalProductsCollection.insertOne(finalProduct)

    try {
      // Submit to blockchain
      const fabricResponse = await fabricGateway.createFinalProduct({
        finalBatchId,
        manufacturerId,
        inputBatchIds,
        formulation,
        unitsProduced,
        packagingDetails,
        timestamp: finalProduct.createdAt,
      })

      if (fabricResponse.committed) {
        // Generate QR code
        const qrUrl = await generateQRCode(finalBatchId, finalBatchId)

        // Update final product with blockchain info
        await finalProductsCollection.updateOne(
          { _id: finalBatchId },
          {
            $set: {
              status: "PENDING_FINAL_TEST",
              onChain: true,
              txId: fabricResponse.txId,
              qrUrl,
            },
          },
        )

        return NextResponse.json<ApiResponse<{ finalBatchId: string; txId: string; qrUrl: string }>>({
          success: true,
          data: {
            finalBatchId,
            txId: fabricResponse.txId,
            qrUrl,
          },
        })
      } else {
        throw new Error("Blockchain transaction failed")
      }
    } catch (blockchainError) {
      console.error("Blockchain error:", blockchainError)

      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Failed to record on blockchain",
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Create final product error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
