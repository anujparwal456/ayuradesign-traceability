import type { ApiResponse } from "./types"

class ApiClient {
  private baseUrl: string
  private token: string | null = null

  constructor(baseUrl = "/api") {
    this.baseUrl = baseUrl

    // Get token from localStorage if available
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  setToken(token: string) {
    this.token = token
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token)
    }
  }

  clearToken() {
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token")
    }
  }

  private async request<T = any>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      // Check if response is ok (status 200-299)
      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`

        try {
          const contentType = response.headers.get("content-type")
          if (contentType && contentType.includes("application/json")) {
            const errorData = await response.json()
            errorMessage = errorData.message || errorData.error || errorMessage
          } else {
            const textError = await response.text()
            errorMessage = textError || errorMessage
          }
        } catch {
          // If we can't parse the error, use the default message
        }

        return {
          success: false,
          error: errorMessage,
        }
      }

      // Check if response has content
      const contentLength = response.headers.get("content-length")
      if (contentLength === "0") {
        return { success: true, data: null as T }
      }

      // Check content type before parsing JSON
      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const textData = await response.text()
        return {
          success: false,
          error: `Expected JSON response but got ${contentType}. Response: ${textData.substring(0, 100)}...`,
        }
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error("[v0] API request failed:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Network error occurred",
      }
    }
  }

  async uploadFile(file: File, path: string): Promise<ApiResponse<{ url: string; hash: string; filename: string }>> {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("path", path)

    const headers: HeadersInit = {}
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(`${this.baseUrl}/upload`, {
        method: "POST",
        headers,
        body: formData,
      })

      if (!response.ok) {
        let errorMessage = `Upload failed: HTTP ${response.status}`
        try {
          const contentType = response.headers.get("content-type")
          if (contentType && contentType.includes("application/json")) {
            const errorData = await response.json()
            errorMessage = errorData.message || errorData.error || errorMessage
          } else {
            const textError = await response.text()
            errorMessage = textError || errorMessage
          }
        } catch {
          // Use default error message
        }

        return {
          success: false,
          error: errorMessage,
        }
      }

      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const textData = await response.text()
        return {
          success: false,
          error: `Expected JSON response but got ${contentType}. Response: ${textData.substring(0, 100)}...`,
        }
      }

      return await response.json()
    } catch (error) {
      console.error("[v0] File upload failed:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Upload failed",
      }
    }
  }

  async generateQR(data: string, filename: string): Promise<ApiResponse<{ qrUrl: string }>> {
    return this.request("/qr/generate", {
      method: "POST",
      body: JSON.stringify({ data, filename }),
    })
  }

  // Auth methods
  async login(email: string, password: string, role: string) {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, role }),
    })
  }

  async getMe() {
    return this.request("/auth/me")
  }

  // Hub methods
  async getCollections(params?: { status?: string; limit?: number; offset?: number }) {
    const searchParams = new URLSearchParams()
    if (params?.status) searchParams.set("status", params.status)
    if (params?.limit) searchParams.set("limit", params.limit.toString())
    if (params?.offset) searchParams.set("offset", params.offset.toString())

    return this.request(`/hub/collections?${searchParams}`)
  }

  async createBatch(data: any) {
    return this.request("/hub/create-batch", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // Manufacturer methods
  async getAvailableBatches(params?: { status?: string; limit?: number; offset?: number }) {
    const searchParams = new URLSearchParams()
    if (params?.status) searchParams.set("status", params.status)
    if (params?.limit) searchParams.set("limit", params.limit.toString())
    if (params?.offset) searchParams.set("offset", params.offset.toString())

    return this.request(`/manufacturer/available-batches?${searchParams}`)
  }

  async createFinalProduct(data: any) {
    return this.request("/manufacturer/create-final", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // Lab methods
  async uploadTest(formData: FormData) {
    return this.request("/lab/upload-test", {
      method: "POST",
      body: formData,
      headers: {}, // Remove Content-Type to let browser set it for FormData
    })
  }

  // Consumer methods
  async getProvenance(qrId: string) {
    return this.request(`/consumer/provenance/${qrId}`)
  }
}

export const apiClient = new ApiClient()
