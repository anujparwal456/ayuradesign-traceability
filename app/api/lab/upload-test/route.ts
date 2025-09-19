import { type NextRequest, NextResponse } from "next/server"
import { getDatabase, COLLECTIONS } from "@/lib/db"
import { authenticateRequest, hasRole } from "@/lib/auth"
import { fabricGateway } from "@/lib/fabric-gateway"
import { uploadFile } from "@/lib/file-storage"
import type { QualityTest, ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const payload = await authenticateRequest(request)

    if (!hasRole(payload.role, ["LAB"])) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Insufficient permissions",
        },
        { status: 403 },
      )
    }

    const formData = await request.formData()
    const productId = formData.get("productId") as string
    const labId = formData.get("labId") as string
    const testType = formData.get("testType") as "RAW" | "FINAL"
    const moisturePercent = Number.parseFloat(formData.get("moisturePercent") as string)
    const pesticidePass = formData.get("pesticidePass") === "true"
    const dnaMatch = formData.get("dnaMatch") === "true"
    const reportFile = formData.get("reportFile") as File

    if (!productId || !labId || !testType || !reportFile) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Product ID, lab ID, test type, and report file are required",
        },
        { status: 400 },
      )
    }

    // Upload file and get hash
    const filePath = `reports/${testType}/${productId}_${Date.now()}.pdf`
    const { url: reportUrl, hash: reportHash } = await uploadFile(reportFile, filePath)

    // Determine test status based on results
    const status = pesticidePass && dnaMatch && moisturePercent < 12 ? "PASS" : "FAIL"

    const db = await getDatabase()
    const qualityTestsCollection = db.collection<QualityTest>(COLLECTIONS.QUALITY_TESTS)

    // Generate test ID
    const testId = `TEST-${Date.now()}`

    // Create quality test record
    const qualityTest: QualityTest = {
      _id: testId,
      productId,
      labId,
      testType,
      moisturePercent,
      pesticidePass,
      dnaMatch,
      reportUrl,
      reportHash,
      status,
      createdAt: new Date().toISOString(),
      onChain: false,
      txId: null,
    }

    await qualityTestsCollection.insertOne(qualityTest)

    try {
      // Submit to blockchain
      const fabricResponse = await fabricGateway.addQualityTest({
        testId,
        productId,
        labId,
        testType,
        moisturePercent,
        pesticidePass,
        dnaMatch,
        reportHash,
        status,
        timestamp: qualityTest.createdAt,
      })

      if (fabricResponse.committed) {
        // Update test with blockchain info
        await qualityTestsCollection.updateOne(
          { _id: testId },
          {
            $set: {
              onChain: true,
              txId: fabricResponse.txId,
            },
          },
        )

        // If final test passed, update final product status
        if (testType === "FINAL" && status === "PASS") {
          const finalProductsCollection = db.collection(COLLECTIONS.FINAL_PRODUCTS)
          await finalProductsCollection.updateOne({ _id: productId }, { $set: { status: "SELLABLE" } })
        }

        return NextResponse.json<ApiResponse<{ testId: string; txId: string }>>({
          success: true,
          data: {
            testId,
            txId: fabricResponse.txId,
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
    console.error("Upload test error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
