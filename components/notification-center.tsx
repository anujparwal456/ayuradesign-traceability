"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bell, X, CheckCircle, AlertCircle, Info, Wifi, WifiOff } from "lucide-react"
import { useNotifications } from "@/hooks/use-notifications"

interface NotificationCenterProps {
  className?: string
  userId?: string
  token?: string
}

export function NotificationCenter({ className = "", userId, token }: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { notifications, isConnected, markAsRead, removeNotification, clearAll, unreadCount } = useNotifications(
    userId,
    token,
  )

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "batch_created":
      case "product_manufactured":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "blockchain_confirmed":
        return <CheckCircle className="h-4 w-4 text-blue-500" />
      case "system_alert":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case "test_completed":
        return <Info className="h-4 w-4 text-blue-500" />
      default:
        return <Info className="h-4 w-4 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 border-red-200"
      case "high":
        return "bg-orange-100 border-orange-200"
      case "medium":
        return "bg-yellow-100 border-yellow-200"
      default:
        return "bg-gray-50 border-gray-200"
    }
  }

  return (
    <div className={`relative ${className}`}>
      <Button variant="outline" size="sm" onClick={() => setIsOpen(!isOpen)} className="relative">
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs">
            {unreadCount > 99 ? "99+" : unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <Card className="absolute right-0 top-full mt-2 w-80 z-50 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm">Notifications ({notifications.length})</CardTitle>
                {isConnected ? (
                  <Wifi className="h-3 w-3 text-green-500" title="Connected" />
                ) : (
                  <WifiOff className="h-3 w-3 text-red-500" title="Disconnected" />
                )}
              </div>
              <div className="flex gap-1">
                {notifications.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearAll} className="text-xs h-6 px-2">
                    Clear all
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="h-6 w-6 p-0">
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <ScrollArea className="h-80">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  {isConnected ? "No notifications" : "Connecting..."}
                </div>
              ) : (
                <div className="space-y-1">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-3 border-b border-border hover:bg-muted/50 cursor-pointer ${
                        !("read" in notification) || !notification.read ? getPriorityColor(notification.priority) : ""
                      }`}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">{getNotificationIcon(notification.type)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-medium truncate">{notification.title}</p>
                            {notification.priority === "critical" && (
                              <Badge variant="destructive" className="text-xs">
                                Critical
                              </Badge>
                            )}
                            {notification.priority === "high" && (
                              <Badge variant="secondary" className="text-xs">
                                High
                              </Badge>
                            )}
                            {!("read" in notification) || !notification.read ? (
                              <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                            ) : null}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(notification.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            removeNotification(notification.id)
                          }}
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
