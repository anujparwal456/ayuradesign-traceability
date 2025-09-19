"use client"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api-client"
import type { Batch, CreateBatchRequest } from "@/lib/types"

export function useBatches() {
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchBatches = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getAvailableBatches({ limit: 100 })
      if (response.success && response.data) {
        setBatches(response.data)
        setError(null)
      } else {
        setError(response.error || "Failed to fetch batches")
      }
    } catch (err) {
      setError("Network error")
      console.error("Fetch batches error:", err)
    } finally {
      setLoading(false)
    }
  }

  const createBatch = async (batchData: CreateBatchRequest) => {
    try {
      const response = await apiClient.createBatch(batchData)
      if (response.success) {
        await fetchBatches() // Refresh the list
        return response
      }
      throw new Error(response.error || "Failed to create batch")
    } catch (err) {
      console.error("Create batch error:", err)
      throw err
    }
  }

  useEffect(() => {
    fetchBatches()
  }, [])

  const refetch = () => {
    fetchBatches()
  }

  return { batches, loading, error, refetch, createBatch }
}
