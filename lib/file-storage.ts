import crypto from "crypto"

export function generateFileHash(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex")
}

export function validateFile(
  file: File,
  options: {
    maxSize?: number // in bytes
    allowedTypes?: string[]
    allowedExtensions?: string[]
  } = {},
): { valid: boolean; error?: string } {
  const {
    maxSize = 10 * 1024 * 1024, // 10MB default
    allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    allowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
  } = options

  // Check file size
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size exceeds ${Math.round(maxSize / (1024 * 1024))}MB limit`,
    }
  }

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed`,
    }
  }

  // Check file extension
  const extension = "." + file.name.split(".").pop()?.toLowerCase()
  if (!allowedExtensions.includes(extension)) {
    return {
      valid: false,
      error: `File extension ${extension} is not allowed`,
    }
  }

  return { valid: true }
}

export interface UploadProgress {
  loaded: number
  total: number
  percentage: number
}

export async function uploadFile(
  file: File,
  path: string,
  onProgress?: (progress: UploadProgress) => void,
): Promise<{ url: string; hash: string }> {
  // Validate file first
  const validation = validateFile(file)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  // Convert File to Buffer for hash calculation
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const hash = generateFileHash(buffer)

  // Simulate upload progress
  if (onProgress) {
    const steps = 10
    for (let i = 0; i <= steps; i++) {
      await new Promise((resolve) => setTimeout(resolve, 100))
      onProgress({
        loaded: (file.size * i) / steps,
        total: file.size,
        percentage: (i / steps) * 100,
      })
    }
  }

  // In a real implementation, this would upload to Firebase Storage or AWS S3
  // For now, we'll simulate the upload with a more realistic URL structure
  const timestamp = Date.now()
  const sanitizedPath = path.replace(/[^a-zA-Z0-9.-]/g, "_")
  const url = `https://storage.ayura-traceability.com/${sanitizedPath}?hash=${hash}&t=${timestamp}`

  return { url, hash }
}

export async function uploadMultipleFiles(
  files: File[],
  basePath: string,
  onProgress?: (fileIndex: number, progress: UploadProgress) => void,
): Promise<Array<{ url: string; hash: string; filename: string }>> {
  const results = []

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const filePath = `${basePath}/${Date.now()}_${file.name}`

    const result = await uploadFile(file, filePath, (progress) => {
      onProgress?.(i, progress)
    })

    results.push({
      ...result,
      filename: file.name,
    })
  }

  return results
}

export async function generateQRCode(data: string, filename: string): Promise<string> {
  // In a real implementation, this would use the 'qrcode' library to generate QR codes
  // and upload to cloud storage. For now, we'll create a more realistic simulation

  try {
    // Simulate QR generation time
    await new Promise((resolve) => setTimeout(resolve, 500))

    const timestamp = Date.now()
    const qrUrl = `https://storage.ayura-traceability.com/qr/${filename}_${timestamp}.png`

    return qrUrl
  } catch (error) {
    console.error("QR generation failed:", error)
    throw new Error("Failed to generate QR code")
  }
}

export function getFileTypeIcon(filename: string): string {
  const extension = filename.split(".").pop()?.toLowerCase()

  switch (extension) {
    case "pdf":
      return "📄"
    case "jpg":
    case "jpeg":
    case "png":
    case "webp":
      return "🖼️"
    case "doc":
    case "docx":
      return "📝"
    default:
      return "📎"
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"

  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}
