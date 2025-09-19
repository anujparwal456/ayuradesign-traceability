import type { User, CollectionEvent, Batch, QualityTest, FinalProduct } from "@/lib/types"
import {
  mockUsers,
  mockCollectionEvents,
  mockBatches,
  mockQualityTests,
  mockFinalProducts,
  findUser,
  findUserById,
  getCollectionEvents,
  getAvailableBatches,
  getProvenanceData,
} from "./mock-data"

// Mock database interface to replace MongoDB
export class MockDatabase {
  // User operations
  async findUser(email: string, role: string): Promise<User | null> {
    return findUser(email, role)
  }

  async findUserById(id: string): Promise<User | null> {
    return findUserById(id)
  }

  async createUser(user: User): Promise<User> {
    mockUsers.push(user)
    return user
  }

  // Collection operations
  async getCollections(status?: string): Promise<CollectionEvent[]> {
    return getCollectionEvents(status)
  }

  async updateCollectionStatus(ids: string[], status: string): Promise<void> {
    mockCollectionEvents.forEach((event) => {
      if (ids.includes(event._id)) {
        event.status = status as any
      }
    })
  }

  // Batch operations
  async createBatch(batch: Batch): Promise<Batch> {
    mockBatches.push(batch)
    return batch
  }

  async updateBatch(id: string, updates: Partial<Batch>): Promise<void> {
    const batch = mockBatches.find((b) => b._id === id)
    if (batch) {
      Object.assign(batch, updates)
    }
  }

  async getAvailableBatches(): Promise<Batch[]> {
    return getAvailableBatches()
  }

  // Quality test operations
  async createQualityTest(test: QualityTest): Promise<QualityTest> {
    mockQualityTests.push(test)
    return test
  }

  async updateQualityTest(id: string, updates: Partial<QualityTest>): Promise<void> {
    const test = mockQualityTests.find((t) => t._id === id)
    if (test) {
      Object.assign(test, updates)
    }
  }

  // Final product operations
  async createFinalProduct(product: FinalProduct): Promise<FinalProduct> {
    mockFinalProducts.push(product)
    return product
  }

  async updateFinalProduct(id: string, updates: Partial<FinalProduct>): Promise<void> {
    const product = mockFinalProducts.find((p) => p._id === id)
    if (product) {
      Object.assign(product, updates)
    }
  }

  async getProvenanceData(qrId: string) {
    return getProvenanceData(qrId)
  }
}

// Create singleton instance
const mockDb = new MockDatabase()

// Export functions that match the original MongoDB interface
export async function connectToDatabase() {
  return { client: null, db: mockDb }
}

export async function getDatabase() {
  return mockDb
}

// Keep collection names for compatibility
export const COLLECTIONS = {
  USERS: "users",
  COLLECTION_EVENTS: "collection_events",
  BATCHES: "batches",
  QUALITY_TESTS: "quality_tests",
  FINAL_PRODUCTS: "final_products",
  PAYMENTS: "payments",
  FEEDBACK: "feedback",
} as const
