import { type NextRequest, NextResponse } from "next/server"
import { authenticateRequest } from "@/lib/auth"
import { uploadFile, validateFile } from "@/lib/file-storage"
import type { ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    // Authenticate request
    const payload = await authenticateRequest(request)

    const formData = await request.formData()
    const file = formData.get("file") as File
    const path = formData.get("path") as string

    if (!file) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "No file provided",
        },
        { status: 400 },
      )
    }

    if (!path) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "No file path provided",
        },
        { status: 400 },
      )
    }

    // Validate file
    const validation = validateFile(file)
    if (!validation.valid) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: validation.error,
        },
        { status: 400 },
      )
    }

    // Upload file
    const result = await uploadFile(file, path)

    return NextResponse.json<ApiResponse<{ url: string; hash: string; filename: string }>>({
      success: true,
      data: {
        url: result.url,
        hash: result.hash,
        filename: file.name,
      },
    })
  } catch (error) {
    console.error("File upload error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "File upload failed",
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json<ApiResponse>(
    {
      success: false,
      error: "Method not allowed",
    },
    { status: 405 },
  )
}
