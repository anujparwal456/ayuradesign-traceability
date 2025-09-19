"use client"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api-client"
import type { CollectionEvent } from "@/lib/types"

export function useCollections(status?: string) {
  const [collections, setCollections] = useState<CollectionEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCollections = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getCollections({ status, limit: 100 })
      if (response.success && response.data) {
        setCollections(response.data)
        setError(null)
      } else {
        setError(response.error || "Failed to fetch collections")
      }
    } catch (err) {
      setError("Network error")
      console.error("Fetch collections error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCollections()
  }, [status])

  const refetch = () => {
    fetchCollections()
  }

  return { collections, loading, error, refetch }
}
