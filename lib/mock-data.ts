import type { User, CollectionEvent, Batch, QualityTest, FinalProduct, ProvenanceBundle } from "@/lib/types"

// Mock Users for Web App (no farmers - they use mobile app)
export const mockUsers: User[] = [
  {
    _id: "HUB-001",
    name: "Priya Sharma",
    role: "HUB",
    orgId: "HUB-KERALA-01",
    contact: {
      email: "hub@ayuracollection.com",
      phone: "+91-9876543211",
    },
    createdAt: "2024-01-15T08:00:00Z",
  },
  {
    _id: "LAB-001",
    name: "Dr. Anand Krishnan",
    role: "LAB",
    orgId: "LAB-CERT-01",
    contact: {
      email: "lab@ayuratesting.com",
      phone: "+91-9876543212",
    },
    createdAt: "2024-01-15T08:00:00Z",
  },
  {
    _id: "MANUFACTURER-001",
    name: "Rajiv Menon",
    role: "MANUFACTURER",
    orgId: "MFG-AYURA-01",
    contact: {
      email: "manufacturer@ayuraherbs.com",
      phone: "+91-9876543213",
    },
    createdAt: "2024-01-15T08:00:00Z",
  },
  {
    _id: "REGULATOR-001",
    name: "Sanjay Kumar",
    role: "REGULATOR",
    orgId: "AYUSH-REG-01",
    contact: {
      email: "regulator@ayush.gov.in",
      phone: "+91-9876543214",
    },
    createdAt: "2024-01-15T08:00:00Z",
  },
  {
    _id: "CONSUMER-001",
    name: "Public Consumer",
    role: "CONSUMER",
    orgId: "PUBLIC",
    contact: {
      email: "consumer@example.com",
      phone: "+91-9876543215",
    },
    createdAt: "2024-01-15T08:00:00Z",
  },
]

// Mock Collection Events (submitted by farmers via mobile app)
export const mockCollectionEvents: CollectionEvent[] = [
  {
    _id: "CE-001",
    ceId: "CE-20250316-0001",
    farmerId: "FARMER-001",
    farmerName: "Ram Kumar",
    speciesPredicted: "Withania somnifera",
    speciesConfidence: 0.92,
    herbType: "Ashwagandha",
    location: {
      latitude: 10.8505,
      longitude: 76.2711,
      address: "Thrissur, Kerala, India",
    },
    gps: {
      lat: 10.8505,
      lon: 76.2711,
    },
    timestamp: "2024-03-15T06:30:00Z",
    weightKg: 25.5,
    photoUrl: "/ashwagandha-herbs.jpg",
    photoHash: "sha256:abc123def456",
    status: "SUBMITTED",
    onChain: true,
    txId: "tx_col_001_abc123",
  },
  {
    _id: "CE-002",
    ceId: "CE-20250316-0002", 
    farmerId: "FARMER-002",
    farmerName: "Sita Devi",
    speciesPredicted: "Curcuma longa",
    speciesConfidence: 0.88,
    herbType: "Turmeric",
    location: {
      latitude: 10.8605,
      longitude: 76.2811,
      address: "Palakkad, Kerala, India",
    },
    gps: {
      lat: 10.8605,
      lon: 76.2811,
    },
    timestamp: "2024-03-16T07:00:00Z",
    weightKg: 18.2,
    photoUrl: "/turmeric-roots.jpg",
    photoHash: "sha256:def456ghi789",
    status: "SUBMITTED",
    onChain: true,
    txId: "tx_col_002_def456",
  },
  {
    _id: "CE-003",
    ceId: "CE-20250316-0003",
    farmerId: "FARMER-001",
    farmerName: "Ram Kumar",
    speciesPredicted: "Withania somnifera",
    speciesConfidence: 0.95,
    herbType: "Ashwagandha",
    location: {
      latitude: 10.8505,
      longitude: 76.2711,
      address: "Thrissur, Kerala, India",
    },
    gps: {
      lat: 10.8505,
      lon: 76.2711,
    },
    timestamp: "2024-03-17T06:00:00Z",
    weightKg: 22.0,
    photoUrl: "/ashwagandha-herbs.jpg",
    photoHash: "sha256:jkl012mno345",
    status: "SUBMITTED",
    onChain: true,
    txId: "tx_col_003_jkl012",
  },
  {
    _id: "CE-004",
    ceId: "CE-20250318-0004",
    farmerId: "FARMER-003",
    farmerName: "Anita Sharma",
    speciesPredicted: "Ocimum tenuiflorum",
    speciesConfidence: 0.89,
    herbType: "Tulsi",
    location: {
      latitude: 26.9124,
      longitude: 75.7873,
      address: "Jaipur, Rajasthan, India",
    },
    gps: {
      lat: 26.9124,
      lon: 75.7873,
    },
    timestamp: "2024-03-18T05:45:00Z",
    weightKg: 15.8,
    photoUrl: "/placeholder.jpg",
    photoHash: "sha256:tulsi789abc",
    status: "SUBMITTED",
    onChain: true,
    txId: "tx_col_004_tulsi789",
  },
  {
    _id: "CE-005",
    ceId: "CE-20250318-0005",
    farmerId: "FARMER-004",
    farmerName: "Mohan Patel",
    speciesPredicted: "Azadirachta indica",
    speciesConfidence: 0.94,
    herbType: "Neem",
    location: {
      latitude: 23.0225,
      longitude: 72.5714,
      address: "Ahmedabad, Gujarat, India",
    },
    gps: {
      lat: 23.0225,
      lon: 72.5714,
    },
    timestamp: "2024-03-18T06:30:00Z",
    weightKg: 30.2,
    photoUrl: "/placeholder.jpg",
    photoHash: "sha256:neem456def",
    status: "SUBMITTED",
    onChain: true,
    txId: "tx_col_005_neem456",
  },
]

// Mock Batches
export const mockBatches: Batch[] = [
  {
    _id: "BATCH-001",
    batchId: "BATCH-20250317-001",
    hubId: "HUB-KERALA-01",
    createdBy: "HUB-001",
    collectionIds: ["CE-001", "CE-002"],
    weightKg: 43.7,
    storageCondition: "Cool, dry place at 15-20°C",
    photos: ["/placeholder.jpg"],
    createdAt: "2024-03-17T10:00:00Z",
    timestamp: "2024-03-17T10:00:00Z",
    status: "ON_CHAIN",
    onChain: true,
    txId: "tx_batch_001_ghi789",
    qrUrl: "/placeholder.svg",
    qrId: "QR-BATCH-001",
    notes: "High quality Ashwagandha and Turmeric batch, properly dried and stored",
  },
  {
    _id: "BATCH-002",
    batchId: "BATCH-20250318-002",
    hubId: "HUB-KERALA-01",
    createdBy: "HUB-001",
    collectionIds: ["CE-003"],
    weightKg: 22.0,
    storageCondition: "Cool, dry place at 15-20°C",
    photos: ["/placeholder.jpg"],
    createdAt: "2024-03-18T09:30:00Z",
    timestamp: "2024-03-18T09:30:00Z",
    status: "ON_CHAIN",
    onChain: true,
    txId: "tx_batch_002_pqr567",
    qrUrl: "/placeholder.svg",
    qrId: "QR-BATCH-002",
    notes: "Premium Ashwagandha batch from single farmer",
  },
  {
    _id: "BATCH-003",
    batchId: "BATCH-20250319-003",
    hubId: "HUB-RAJASTHAN-01",
    createdBy: "HUB-002",
    collectionIds: ["CE-004"],
    weightKg: 15.8,
    storageCondition: "Cool, dry place at 15-20°C",
    photos: ["/placeholder.jpg"],
    createdAt: "2024-03-19T08:15:00Z",
    timestamp: "2024-03-19T08:15:00Z",
    status: "ON_CHAIN",
    onChain: true,
    txId: "tx_batch_003_tulsi123",
    qrUrl: "/placeholder.svg",
    qrId: "QR-BATCH-003",
    notes: "Pure Tulsi batch from Rajasthan region",
  },
  {
    _id: "BATCH-004",
    batchId: "BATCH-20250319-004",
    hubId: "HUB-GUJARAT-01",
    createdBy: "HUB-003",
    collectionIds: ["CE-005"],
    weightKg: 30.2,
    storageCondition: "Cool, dry place at 15-20°C",
    photos: ["/placeholder.jpg"],
    createdAt: "2024-03-19T11:00:00Z",
    timestamp: "2024-03-19T11:00:00Z",
    status: "PENDING_CHAIN",
    onChain: false,
    txId: null,
    qrUrl: "/placeholder.svg",
    qrId: "QR-BATCH-004",
    notes: "Fresh Neem batch awaiting blockchain confirmation",
  },
]

// Mock Quality Tests
export const mockQualityTests: QualityTest[] = [
  {
    _id: "TEST-001",
    productId: "BATCH-001",
    labId: "LAB-CERT-01",
    testType: "RAW",
    moisturePercent: 8.5,
    pesticidePass: true,
    dnaMatch: true,
    reportUrl: "/placeholder-m3wls.png",
    reportHash: "hash_test_001_jkl012",
    status: "PASS",
    createdAt: "2024-03-18T14:30:00Z",
    onChain: true,
    txId: "tx_test_001_mno345",
  },
  {
    _id: "TEST-002",
    productId: "FB-001",
    labId: "LAB-CERT-01",
    testType: "FINAL",
    moisturePercent: 6.2,
    pesticidePass: true,
    dnaMatch: true,
    reportUrl: "/placeholder-mf6an.png",
    reportHash: "hash_test_002_pqr678",
    status: "PASS",
    createdAt: "2024-03-20T16:00:00Z",
    onChain: true,
    txId: "tx_test_002_stu901",
  },
  {
    _id: "TEST-003",
    productId: "BATCH-002",
    labId: "LAB-CERT-01",
    testType: "RAW",
    moisturePercent: 7.8,
    pesticidePass: true,
    dnaMatch: true,
    reportUrl: "/placeholder.png",
    reportHash: "hash_test_003_ashwa567",
    status: "PASS",
    createdAt: "2024-03-19T10:15:00Z",
    onChain: true,
    txId: "tx_test_003_ashwa567",
  },
  {
    _id: "TEST-004",
    productId: "BATCH-003",
    labId: "LAB-CERT-02",
    testType: "RAW",
    moisturePercent: 9.1,
    pesticidePass: true,
    dnaMatch: true,
    reportUrl: "/placeholder.png",
    reportHash: "hash_test_004_tulsi890",
    status: "PASS",
    createdAt: "2024-03-20T09:45:00Z",
    onChain: true,
    txId: "tx_test_004_tulsi890",
  },
  {
    _id: "TEST-005",
    productId: "BATCH-004",
    labId: "LAB-CERT-02",
    testType: "RAW",
    moisturePercent: 11.2,
    pesticidePass: false,
    dnaMatch: true,
    reportUrl: "/placeholder.png",
    reportHash: "hash_test_005_neem123",
    status: "FAIL",
    createdAt: "2024-03-20T13:30:00Z",
    onChain: true,
    txId: "tx_test_005_neem123",
  },
]

// Mock Final Products
export const mockFinalProducts: FinalProduct[] = [
  {
    _id: "FB-001",
    finalBatchId: "FB-20250319-001",
    manufacturerId: "MFG-AYURA-01",
    inputBatchIds: ["BATCH-001"],
    formulation: "Ashwagandha + Turmeric Capsules (500mg each)",
    unitsProduced: 1000,
    packagingDetails: {
      type: "bottle",
      unitsPerPack: 60
    },
    status: "SELLABLE",
    qrUrl: "/placeholder-01uwu.png",
    qrId: "QR-FB-001",
    createdAt: "2024-03-19T12:00:00Z",
    timestamp: "2024-03-19T12:00:00Z",
    onChain: true,
    txId: "tx_final_001_vwx234",
    notes: "Premium quality Ayurvedic supplement",
  },
  {
    _id: "FB-002",
    finalBatchId: "FB-20250320-002",
    manufacturerId: "MFG-AYURA-01",
    inputBatchIds: ["BATCH-002"],
    formulation: "Pure Ashwagandha Root Powder (250mg capsules)",
    unitsProduced: 2000,
    packagingDetails: {
      type: "bottle",
      unitsPerPack: 90
    },
    status: "PENDING_FINAL_TEST",
    qrUrl: "/placeholder.svg",
    qrId: "QR-FB-002",
    createdAt: "2024-03-20T14:30:00Z",
    timestamp: "2024-03-20T14:30:00Z",
    onChain: true,
    txId: "tx_final_002_ashwa789",
    notes: "Single-origin Ashwagandha from Kerala farmer Ram Kumar",
  },
  {
    _id: "FB-003",
    finalBatchId: "FB-20250321-003",
    manufacturerId: "MFG-HERBAL-02",
    inputBatchIds: ["BATCH-003"],
    formulation: "Tulsi Immunity Tea (50 tea bags)",
    unitsProduced: 500,
    packagingDetails: {
      type: "box",
      unitsPerPack: 50
    },
    status: "CREATED",
    qrUrl: "/placeholder.svg",
    qrId: "QR-FB-003",
    createdAt: "2024-03-21T09:15:00Z",
    timestamp: "2024-03-21T09:15:00Z",
    onChain: false,
    txId: null,
    notes: "Organic Tulsi tea from Rajasthan, awaiting blockchain confirmation",
  },
]

// Mock Provenance Bundle
export const mockProvenanceBundle: ProvenanceBundle = {
  qrId: "FB-001",
  finalProduct: mockFinalProducts[0],
  batches: mockBatches,
  collections: mockCollectionEvents,
  qualityTests: mockQualityTests,
  txIds: [
    "tx_col_001_abc123",
    "tx_col_002_def456",
    "tx_batch_001_ghi789",
    "tx_test_001_mno345",
    "tx_test_002_stu901",
    "tx_final_001_vwx234",
  ],
  fileUrls: [
    "/placeholder-tbkct.png",
    "/placeholder-dy16a.png",
    "/placeholder-2osps.png",
    "/placeholder-m3wls.png",
  ],
}

// Helper functions to simulate database operations
export function findUser(email: string, role: string): User | null {
  // For demo credentials, return the first user of the specified role
  if (email === 'demo@ayura.com') {
    return mockUsers.find((user) => user.role === role.toUpperCase()) || null
  }
  
  // For other emails, find exact match
  return mockUsers.find((user) => user.contact.email === email && user.role === role.toUpperCase()) || null
}

export function findUserById(id: string): User | null {
  return mockUsers.find((user) => user._id === id) || null
}

export function getCollectionEvents(status?: string): CollectionEvent[] {
  if (status) {
    return mockCollectionEvents.filter((event) => event.status === status)
  }
  return mockCollectionEvents
}

export function getBatches(status?: string): Batch[] {
  if (status) {
    return mockBatches.filter((batch) => batch.status === status)
  }
  return mockBatches
}

export function getAvailableBatches(): Batch[] {
  // Return batches that have passed quality tests
  const passedTestBatchIds = mockQualityTests
    .filter((test) => test.testType === "RAW" && test.status === "PASS")
    .map((test) => test.productId)

  return mockBatches.filter((batch) => passedTestBatchIds.includes(batch._id) && batch.status === "ON_CHAIN")
}

export function getProvenanceData(qrId: string): ProvenanceBundle | null {
  // Handle different QR ID formats
  let targetQrId = qrId
  if (qrId === "FB-001" || qrId === "QR-FB-001") {
    targetQrId = "FB-001"
  } else if (qrId === "BATCH-001" || qrId === "QR-BATCH-001") {
    // For batch QR, create a simpler provenance showing batch and its collections
    const batch = mockBatches.find(b => b._id === "BATCH-001" || b.qrId === qrId)
    if (batch) {
      const relatedCollections = mockCollectionEvents.filter(ce => batch.collectionIds.includes(ce._id))
      const relatedTests = mockQualityTests.filter(test => test.productId === "BATCH-001")
      
      return {
        qrId: qrId,
        finalProduct: null, // No final product for batch-level QR
        batches: [batch],
        collections: relatedCollections,
        qualityTests: relatedTests,
        txIds: [
          ...relatedCollections.map(c => c.txId).filter(Boolean),
          batch.txId,
          ...relatedTests.map(t => t.txId).filter(Boolean)
        ].filter(Boolean) as string[],
        fileUrls: [
          ...relatedCollections.map(c => c.photoUrl),
          ...relatedTests.map(t => t.reportUrl)
        ].filter(Boolean)
      }
    }
  }
  
  if (targetQrId === "FB-001") {
    // Enhanced provenance bundle with better filtering
    const finalProduct = mockFinalProducts[0]
    const relatedBatches = mockBatches.filter(batch => finalProduct.inputBatchIds.includes(batch._id))
    const relatedCollectionIds = relatedBatches.flatMap(batch => batch.collectionIds)
    const relatedCollections = mockCollectionEvents.filter(ce => relatedCollectionIds.includes(ce._id))
    const relatedTests = mockQualityTests.filter(test => 
      relatedBatches.some(batch => batch._id === test.productId) || test.productId === finalProduct._id
    )
    
    return {
      qrId: targetQrId,
      finalProduct: finalProduct,
      batches: relatedBatches,
      collections: relatedCollections,
      qualityTests: relatedTests,
      txIds: [
        ...relatedCollections.map(c => c.txId),
        ...relatedBatches.map(b => b.txId),
        ...relatedTests.map(t => t.txId),
        finalProduct.txId
      ].filter(Boolean) as string[],
      fileUrls: [
        ...relatedCollections.map(c => c.photoUrl),
        ...relatedBatches.flatMap(b => b.photos),
        ...relatedTests.map(t => t.reportUrl)
      ].filter(Boolean)
    }
  }
  
  // Add more sample QR codes for testing
  if (qrId === "FB-002" || qrId === "QR-FB-002") {
    const finalProduct = mockFinalProducts[1]
    const relatedBatches = mockBatches.filter(batch => finalProduct.inputBatchIds.includes(batch._id))
    const relatedCollectionIds = relatedBatches.flatMap(batch => batch.collectionIds)
    const relatedCollections = mockCollectionEvents.filter(ce => relatedCollectionIds.includes(ce._id))
    const relatedTests = mockQualityTests.filter(test => 
      relatedBatches.some(batch => batch._id === test.productId)
    )
    
    return {
      qrId: qrId,
      finalProduct: finalProduct,
      batches: relatedBatches,
      collections: relatedCollections,
      qualityTests: relatedTests,
      txIds: [
        ...relatedCollections.map(c => c.txId),
        ...relatedBatches.map(b => b.txId),
        ...relatedTests.map(t => t.txId),
        finalProduct.txId
      ].filter(Boolean) as string[],
      fileUrls: [
        ...relatedCollections.map(c => c.photoUrl),
        ...relatedBatches.flatMap(b => b.photos),
        ...relatedTests.map(t => t.reportUrl)
      ].filter(Boolean)
    }
  }
  
  return null
}
