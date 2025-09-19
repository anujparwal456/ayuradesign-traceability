interface FabricRequest {
  channel: string
  chaincode: string
  fn: string
  args: any[]
}

interface FabricResponse {
  committed: boolean
  txId: string
  result?: any
  error?: string
}

class FabricGateway {
  private baseUrl: string

  constructor() {
    this.baseUrl = process.env.FABRIC_GATEWAY_URL || "http://localhost:3001"
  }

  async submitTransaction(request: FabricRequest): Promise<FabricResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/fabric/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error(`Fabric gateway error: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error("Fabric gateway error:", error)
      throw error
    }
  }

  async queryLedger(request: FabricRequest): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/fabric/query`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error(`Fabric query error: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error("Fabric query error:", error)
      throw error
    }
  }

  // Specific chaincode methods
  async createBatch(batchData: any): Promise<FabricResponse> {
    return this.submitTransaction({
      channel: "supplychainchannel",
      chaincode: "batch_cc",
      fn: "CreateBatch",
      args: [batchData],
    })
  }

  async createFinalProduct(productData: any): Promise<FabricResponse> {
    return this.submitTransaction({
      channel: "supplychainchannel",
      chaincode: "product_cc",
      fn: "CreateFinalProduct",
      args: [productData],
    })
  }

  async addQualityTest(testData: any): Promise<FabricResponse> {
    return this.submitTransaction({
      channel: "supplychainchannel",
      chaincode: "quality_cc",
      fn: "AddQualityTest",
      args: [testData],
    })
  }
}

export const fabricGateway = new FabricGateway()
