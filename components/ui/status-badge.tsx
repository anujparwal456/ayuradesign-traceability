import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, AlertTriangle, XCircle, Package } from "lucide-react"

interface StatusBadgeProps {
  status: string
  variant?: "default" | "secondary" | "destructive" | "outline"
}

export function StatusBadge({ status, variant }: StatusBadgeProps) {
  const getStatusConfig = (status: string) => {
    switch (status.toUpperCase()) {
      case "SUBMITTED":
        return {
          icon: Clock,
          label: "Submitted",
          variant: "secondary" as const,
          className: "bg-blue-100 text-blue-800 hover:bg-blue-200"
        }
      case "APPROVED":
        return {
          icon: CheckCircle,
          label: "Approved",
          variant: "default" as const,
          className: "bg-green-100 text-green-800 hover:bg-green-200"
        }
      case "REJECTED":
        return {
          icon: XCircle,
          label: "Rejected",
          variant: "destructive" as const,
          className: "bg-red-100 text-red-800 hover:bg-red-200"
        }
      case "ON_CHAIN":
        return {
          icon: CheckCircle,
          label: "On Chain",
          variant: "default" as const,
          className: "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
        }
      case "PENDING_CHAIN":
        return {
          icon: Clock,
          label: "Pending Chain",
          variant: "secondary" as const,
          className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
        }
      case "CREATED":
        return {
          icon: Package,
          label: "Created",
          variant: "outline" as const,
          className: "bg-slate-100 text-slate-800 hover:bg-slate-200"
        }
      case "PASS":
        return {
          icon: CheckCircle,
          label: "Pass",
          variant: "default" as const,
          className: "bg-green-100 text-green-800 hover:bg-green-200"
        }
      case "FAIL":
        return {
          icon: XCircle,
          label: "Fail",
          variant: "destructive" as const,
          className: "bg-red-100 text-red-800 hover:bg-red-200"
        }
      case "PENDING":
        return {
          icon: Clock,
          label: "Pending",
          variant: "secondary" as const,
          className: "bg-orange-100 text-orange-800 hover:bg-orange-200"
        }
      case "SELLABLE":
        return {
          icon: CheckCircle,
          label: "Sellable",
          variant: "default" as const,
          className: "bg-green-100 text-green-800 hover:bg-green-200"
        }
      case "PENDING_FINAL_TEST":
        return {
          icon: Clock,
          label: "Pending Final Test",
          variant: "secondary" as const,
          className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
        }
      case "RECALLED":
        return {
          icon: AlertTriangle,
          label: "Recalled",
          variant: "destructive" as const,
          className: "bg-red-100 text-red-800 hover:bg-red-200"
        }
      default:
        return {
          icon: Clock,
          label: status,
          variant: "outline" as const,
          className: "bg-gray-100 text-gray-800 hover:bg-gray-200"
        }
    }
  }

  const config = getStatusConfig(status)
  const Icon = config.icon

  return (
    <Badge 
      variant={variant || config.variant} 
      className={`inline-flex items-center gap-1 ${config.className}`}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  )
}