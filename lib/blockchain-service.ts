import { smartContractManager } from "./smart-contracts"

export interface BlockchainTransaction {
  id: string
  type: "batch_creation" | "quality_test" | "final_product" | "transfer"
  status: "pending" | "committed" | "failed"
  txId?: string
  timestamp: string
  data: any
  error?: string
}

export class BlockchainService {
  private transactions: Map<string, BlockchainTransaction> = new Map()

  async submitWithTracking(
    type: BlockchainTransaction["type"],
    data: any,
    submitFn: () => Promise<string>,
  ): Promise<BlockchainTransaction> {
    const transaction: BlockchainTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      status: "pending",
      timestamp: new Date().toISOString(),
      data,
    }

    this.transactions.set(transaction.id, transaction)

    try {
      const txId = await submitFn()
      transaction.txId = txId
      transaction.status = "committed"
      this.transactions.set(transaction.id, transaction)
      return transaction
    } catch (error) {
      transaction.status = "failed"
      transaction.error = error instanceof Error ? error.message : "Unknown error"
      this.transactions.set(transaction.id, transaction)
      throw error
    }
  }

  async createBatch(batchData: any): Promise<BlockchainTransaction> {
    return this.submitWithTracking("batch_creation", batchData, async () => {
      return await smartContractManager.createBatchOnChain(batchData)
    })
  }

  async recordQualityTest(testData: any): Promise<BlockchainTransaction> {
    return this.submitWithTracking("quality_test", testData, async () => {
      return await smartContractManager.recordQualityTest(testData)
    })
  }

  async createFinalProduct(productData: any): Promise<BlockchainTransaction> {
    return this.submitWithTracking("final_product", productData, async () => {
      return await smartContractManager.createFinalProduct(productData)
    })
  }

  getTransaction(id: string): BlockchainTransaction | undefined {
    return this.transactions.get(id)
  }

  getTransactionHistory(type?: BlockchainTransaction["type"]): BlockchainTransaction[] {
    const transactions = Array.from(this.transactions.values())
    return type ? transactions.filter((tx) => tx.type === type) : transactions
  }

  async verifyProvenance(qrCode: string): Promise<any> {
    try {
      const provenance = await smartContractManager.getProvenance(qrCode)
      return {
        verified: true,
        data: provenance,
        timestamp: new Date().toISOString(),
      }
    } catch (error) {
      return {
        verified: false,
        error: error instanceof Error ? error.message : "Verification failed",
        timestamp: new Date().toISOString(),
      }
    }
  }
}

export const blockchainService = new BlockchainService()
