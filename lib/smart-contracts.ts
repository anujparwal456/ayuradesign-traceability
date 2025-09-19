export interface SmartContractConfig {
  channel: string
  chaincode: string
  version: string
}

export interface BatchContract {
  batchId: string
  collectionIds: string[]
  hubId: string
  createdAt: string
  status: "created" | "processing" | "tested" | "approved" | "rejected"
  geoLocation: {
    latitude: number
    longitude: number
  }
  metadata: Record<string, any>
}

export interface QualityTestContract {
  testId: string
  batchId: string
  labId: string
  testResults: {
    purity: number
    moisture: number
    contaminants: string[]
    passed: boolean
  }
  testDate: string
  certificateHash: string
}

export interface FinalProductContract {
  productId: string
  batchIds: string[]
  manufacturerId: string
  productName: string
  composition: Array<{
    herbName: string
    percentage: number
    batchId: string
  }>
  manufacturingDate: string
  expiryDate: string
  qrCode: string
}

export class SmartContractManager {
  private contracts: Map<string, SmartContractConfig> = new Map([
    ["batch", { channel: "supplychainchannel", chaincode: "batch_cc", version: "1.0" }],
    ["quality", { channel: "supplychainchannel", chaincode: "quality_cc", version: "1.0" }],
    ["product", { channel: "supplychainchannel", chaincode: "product_cc", version: "1.0" }],
    ["provenance", { channel: "supplychainchannel", chaincode: "provenance_cc", version: "1.0" }],
  ])

  getContract(name: string): SmartContractConfig | undefined {
    return this.contracts.get(name)
  }

  async createBatchOnChain(batchData: BatchContract): Promise<string> {
    const contract = this.getContract("batch")
    if (!contract) throw new Error("Batch contract not found")

    const { fabricGateway } = await import("./fabric-gateway")
    const response = await fabricGateway.submitTransaction({
      channel: contract.channel,
      chaincode: contract.chaincode,
      fn: "CreateBatch",
      args: [JSON.stringify(batchData)],
    })

    if (!response.committed) {
      throw new Error(`Failed to create batch on blockchain: ${response.error}`)
    }

    return response.txId
  }

  async recordQualityTest(testData: QualityTestContract): Promise<string> {
    const contract = this.getContract("quality")
    if (!contract) throw new Error("Quality contract not found")

    const { fabricGateway } = await import("./fabric-gateway")
    const response = await fabricGateway.submitTransaction({
      channel: contract.channel,
      chaincode: contract.chaincode,
      fn: "RecordQualityTest",
      args: [JSON.stringify(testData)],
    })

    if (!response.committed) {
      throw new Error(`Failed to record quality test: ${response.error}`)
    }

    return response.txId
  }

  async createFinalProduct(productData: FinalProductContract): Promise<string> {
    const contract = this.getContract("product")
    if (!contract) throw new Error("Product contract not found")

    const { fabricGateway } = await import("./fabric-gateway")
    const response = await fabricGateway.submitTransaction({
      channel: contract.channel,
      chaincode: contract.chaincode,
      fn: "CreateFinalProduct",
      args: [JSON.stringify(productData)],
    })

    if (!response.committed) {
      throw new Error(`Failed to create final product: ${response.error}`)
    }

    return response.txId
  }

  async getProvenance(qrCode: string): Promise<any> {
    const contract = this.getContract("provenance")
    if (!contract) throw new Error("Provenance contract not found")

    const { fabricGateway } = await import("./fabric-gateway")
    return await fabricGateway.queryLedger({
      channel: contract.channel,
      chaincode: contract.chaincode,
      fn: "GetProvenance",
      args: [qrCode],
    })
  }
}

export const smartContractManager = new SmartContractManager()
