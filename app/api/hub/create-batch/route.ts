import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, COLLECTIONS } from "@/lib/db"
import { authenticateRequest, hasRole } from "@/lib/auth"
import { fabricGateway } from "@/lib/fabric-gateway"
import { generateQRCode } from "@/lib/file-storage"
import type { Batch, CreateBatchRequest, ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const payload = await authenticateRequest(request)

    if (!hasRole(payload.role, ["HUB"])) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Insufficient permissions",
        },
        { status: 403 },
      )
    }

    const body: CreateBatchRequest = await request.json()
    const { hubId, collectionIds, weightKg, storageCondition, notes, photos } = body

    if (!hubId || !collectionIds?.length || !weightKg) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Hub ID, collection IDs, and weight are required",
        },
        { status: 400 },
      )
    }

    const db = await getDatabase()
    const batchesCollection = db.collection<Batch>(COLLECTIONS.BATCHES)
    const collectionsCollection = db.collection(COLLECTIONS.COLLECTION_EVENTS)

    // Validate collection events exist and are available
    const collections = await collectionsCollection.find({ _id: { $in: collectionIds }, status: "SUBMITTED" }).toArray()

    if (collections.length !== collectionIds.length) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Some collection events are not available or already used",
        },
        { status: 400 },
      )
    }

    // Generate batch ID
    const batchId = `BATCH-${Date.now()}`

    // Create batch record with pending chain status
    const batch: Batch = {
      _id: batchId,
      hubId,
      collectionIds,
      weightKg,
      storageCondition,
      photos: photos || [],
      createdAt: new Date().toISOString(),
      status: "PENDING_CHAIN",
      onChain: false,
      txId: null,
      qrUrl: "",
      notes,
    }

    await batchesCollection.insertOne(batch)

    try {
      // Submit to blockchain
      const fabricResponse = await fabricGateway.createBatch({
        batchId,
        hubId,
        collectionIds,
        timestamp: batch.createdAt,
        weightKg,
        storageCondition,
        photoHashes: photos.map((url) => `hash_${url.split("/").pop()}`), // Simplified hash
      })

      if (fabricResponse.committed) {
        // Generate QR code
        const qrUrl = await generateQRCode(batchId, batchId)

        // Update batch with blockchain info
        await batchesCollection.updateOne(
          { _id: batchId },
          {
            $set: {
              status: "ON_CHAIN",
              onChain: true,
              txId: fabricResponse.txId,
              qrUrl,
            },
          },
        )

        // Update collection events status
        await collectionsCollection.updateMany({ _id: { $in: collectionIds } }, { $set: { status: "APPROVED" } })

        return NextResponse.json<ApiResponse<{ batchId: string; txId: string; qrUrl: string }>>({
          success: true,
          data: {
            batchId,
            txId: fabricResponse.txId,
            qrUrl,
          },
        })
      } else {
        throw new Error("Blockchain transaction failed")
      }
    } catch (blockchainError) {
      console.error("Blockchain error:", blockchainError)

      // Update batch status to error
      await batchesCollection.updateOne({ _id: batchId }, { $set: { status: "CHAIN_ERROR" } })

      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Failed to record on blockchain",
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Create batch error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
