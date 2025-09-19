import { Leaf } from "lucide-react"

export function AyuraLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative">
        <Leaf className="h-8 w-8 text-primary" />
        <div className="absolute -top-1 -right-1 h-3 w-3 bg-accent rounded-full opacity-80" />
      </div>
      <div className="flex flex-col">
        <span className="text-xl font-bold text-primary">Ayura</span>
        <span className="text-xs text-muted-foreground -mt-1">Design</span>
      </div>
    </div>
  )
}
