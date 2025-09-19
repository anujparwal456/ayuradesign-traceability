export interface User {
  _id: string
  name: string
  role: "HUB" | "MANUFACTURER" | "LAB" | "REGULATOR" | "CONSUMER"
  orgId: string
  contact: {
    phone: string
    email: string
  }
  createdAt: string
}

export interface CollectionEvent {
  _id: string
  ceId?: string // For spec compatibility
  farmerId: string
  farmerName?: string
  speciesPredicted: string
  speciesConfidence?: number
  herbType: string // For UI display
  location: {
    latitude: number
    longitude: number
    address?: string
  }
  gps: {
    lat: number
    lon: number
  }
  photoUrl: string
  photoHash?: string
  timestamp: string
  status: "SUBMITTED" | "APPROVED" | "REJECTED"
  onChain: boolean
  txId: string | null
  weightKg?: number
}

export interface Batch {
  _id: string
  batchId?: string // For spec compatibility
  hubId: string
  createdBy?: string
  collectionIds: string[]
  weightKg: number
  storageCondition: string
  photos: string[]
  createdAt: string
  timestamp?: string
  status: "CREATED" | "PENDING_CHAIN" | "ON_CHAIN" | "CHAIN_ERROR"
  onChain: boolean
  txId: string | null
  qrUrl: string
  qrId?: string
  notes?: string
}

export interface QualityTest {
  _id: string
  productId: string
  labId: string
  testType: "RAW" | "FINAL"
  moisturePercent: number
  pesticidePass: boolean
  dnaMatch: boolean
  reportUrl: string
  reportHash: string
  status: "PENDING" | "PASS" | "FAIL"
  createdAt: string
  onChain: boolean
  txId: string | null
}

export interface FinalProduct {
  _id: string
  finalBatchId?: string // For spec compatibility
  manufacturerId: string
  inputBatchIds: string[]
  formulation: string
  unitsProduced: number
  packagingDetails: string | {
    type: string
    unitsPerPack: number
  }
  status: "CREATED" | "PENDING_FINAL_TEST" | "SELLABLE" | "RECALLED"
  qrUrl: string
  qrId?: string
  createdAt: string
  timestamp?: string
  onChain: boolean
  txId: string | null
  notes?: string
}

export interface Payment {
  _id: string
  batchId: string
  farmerId: string
  hubId: string
  amount: number
  farmerShare: number // 70%
  hubShare: number // 30%
  status: "PENDING" | "COMPLETED" | "FAILED"
  txId: string | null
  createdAt: string
}

export interface Feedback {
  _id: string
  qrId: string
  reason: string
  details: string
  contact?: string
  status: "SUBMITTED" | "REVIEWED" | "RESOLVED"
  createdAt: string
}

export interface ProvenanceBundle {
  qrId: string
  finalProduct: FinalProduct
  batches: Batch[]
  collections: CollectionEvent[]
  qualityTests: QualityTest[]
  txIds: string[]
  fileUrls: string[]
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface CreateBatchRequest {
  hubId: string
  collectionIds: string[]
  weightKg: number
  storageCondition: "dry" | "refrigerated"
  notes?: string
  photos: string[]
}

export interface CreateFinalProductRequest {
  manufacturerId: string
  inputBatchIds: string[]
  formulation: string
  unitsProduced: number
  packagingDetails: {
    type: string
    unitsPerPack: number
  }
  notes?: string
}

export interface SubmitTestRequest {
  productId: string
  labId: string
  testType: "RAW" | "FINAL"
  moisturePercent: number
  pesticidePass: boolean
  dnaMatch: boolean
  reportFile: File
}
