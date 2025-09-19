"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, CheckCircle, XCircle, Clock } from "lucide-react"

interface BlockchainTransaction {
  id: string
  type: string
  status: "pending" | "committed" | "failed"
  txId?: string
  timestamp: string
  error?: string
}

interface BlockchainStatusProps {
  transactionId?: string
  showHistory?: boolean
}

export function BlockchainStatus({ transactionId, showHistory = false }: BlockchainStatusProps) {
  const [transaction, setTransaction] = useState<BlockchainTransaction | null>(null)
  const [history, setHistory] = useState<BlockchainTransaction[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (transactionId) {
      const pollStatus = async () => {
        try {
          const response = await fetch(`/api/blockchain/status/${transactionId}`)
          if (response.ok) {
            const data = await response.json()
            setTransaction(data.transaction)
          }
        } catch (error) {
          console.error("Failed to fetch transaction status:", error)
        }
      }

      pollStatus()
      const interval = setInterval(pollStatus, 2000) // Poll every 2 seconds
      return () => clearInterval(interval)
    }
  }, [transactionId])

  useEffect(() => {
    if (showHistory) {
      const loadHistory = async () => {
        setLoading(true)
        try {
          const response = await fetch("/api/blockchain/history")
          if (response.ok) {
            const data = await response.json()
            setHistory(data.transactions)
          }
        } catch (error) {
          console.error("Failed to load transaction history:", error)
        } finally {
          setLoading(false)
        }
      }

      loadHistory()
    }
  }, [showHistory])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Loader2 className="h-4 w-4 animate-spin" />
      case "committed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "secondary",
      committed: "default",
      failed: "destructive",
    } as const

    return <Badge variant={variants[status as keyof typeof variants] || "secondary"}>{status}</Badge>
  }

  return (
    <div className="space-y-4">
      {transaction && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(transaction.status)}
              Transaction Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Status:</span>
              {getStatusBadge(transaction.status)}
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Type:</span>
              <span className="text-sm font-medium">{transaction.type}</span>
            </div>
            {transaction.txId && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">TX ID:</span>
                <span className="text-sm font-mono">{transaction.txId.slice(0, 16)}...</span>
              </div>
            )}
            {transaction.error && <div className="text-sm text-red-500 mt-2">Error: {transaction.error}</div>}
          </CardContent>
        </Card>
      )}

      {showHistory && (
        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : history.length > 0 ? (
              <div className="space-y-2">
                {history.slice(0, 10).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(tx.status)}
                      <span className="text-sm">{tx.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(tx.status)}
                      <span className="text-xs text-muted-foreground">
                        {new Date(tx.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No transactions found</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
