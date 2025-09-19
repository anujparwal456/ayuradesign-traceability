"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Upload, X, File, ImageIcon, AlertCircle, CheckCircle } from "lucide-react"
import { uploadMultipleFiles, validateFile, formatFileSize, getFileTypeIcon } from "@/lib/file-storage"

interface FileUploadItem {
  file: File
  id: string
  status: "pending" | "uploading" | "completed" | "error"
  progress: number
  url?: string
  hash?: string
  error?: string
}

interface FileUploaderProps {
  onFilesUploaded: (files: Array<{ url: string; hash: string; filename: string }>) => void
  maxFiles?: number
  maxSize?: number
  allowedTypes?: string[]
  allowedExtensions?: string[]
  basePath: string
  className?: string
}

export function FileUploader({
  onFilesUploaded,
  maxFiles = 5,
  maxSize = 10 * 1024 * 1024, // 10MB
  allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  allowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
  basePath,
  className = "",
}: FileUploaderProps) {
  const [files, setFiles] = useState<FileUploadItem[]>([])
  const [isDragOver, setIsDragOver] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const addFiles = useCallback(
    (newFiles: File[]) => {
      const validFiles: FileUploadItem[] = []

      for (const file of newFiles) {
        if (files.length + validFiles.length >= maxFiles) {
          break
        }

        const validation = validateFile(file, { maxSize, allowedTypes, allowedExtensions })

        validFiles.push({
          file,
          id: `${Date.now()}_${Math.random()}`,
          status: validation.valid ? "pending" : "error",
          progress: 0,
          error: validation.error,
        })
      }

      setFiles((prev) => [...prev, ...validFiles])
    },
    [files.length, maxFiles, maxSize, allowedTypes, allowedExtensions],
  )

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    addFiles(selectedFiles)
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    addFiles(droppedFiles)
  }

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const uploadFiles = async () => {
    const pendingFiles = files.filter((f) => f.status === "pending")
    if (pendingFiles.length === 0) return

    setIsUploading(true)

    try {
      // Update status to uploading
      setFiles((prev) => prev.map((f) => (f.status === "pending" ? { ...f, status: "uploading" as const } : f)))

      const fileArray = pendingFiles.map((f) => f.file)

      const results = await uploadMultipleFiles(fileArray, basePath, (fileIndex, progress) => {
        const fileId = pendingFiles[fileIndex].id
        setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, progress: progress.percentage } : f)))
      })

      // Update completed files
      setFiles((prev) =>
        prev.map((f) => {
          const resultIndex = pendingFiles.findIndex((pf) => pf.id === f.id)
          if (resultIndex !== -1) {
            const result = results[resultIndex]
            return {
              ...f,
              status: "completed" as const,
              progress: 100,
              url: result.url,
              hash: result.hash,
            }
          }
          return f
        }),
      )

      // Notify parent component
      onFilesUploaded(results)
    } catch (error) {
      console.error("Upload failed:", error)
      setFiles((prev) =>
        prev.map((f) =>
          f.status === "uploading"
            ? {
                ...f,
                status: "error" as const,
                error: "Upload failed",
              }
            : f,
        ),
      )
    } finally {
      setIsUploading(false)
    }
  }

  const clearCompleted = () => {
    setFiles((prev) => prev.filter((f) => f.status !== "completed"))
  }

  const hasValidFiles = files.some((f) => f.status === "pending")
  const hasCompletedFiles = files.some((f) => f.status === "completed")

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Drop Zone */}
      <Card
        className={`border-2 border-dashed transition-colors ${
          isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-muted-foreground/50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="py-8 text-center">
          <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <div className="space-y-2">
            <p className="text-lg font-medium">Drop files here or click to browse</p>
            <p className="text-sm text-muted-foreground">
              Max {maxFiles} files, up to {formatFileSize(maxSize)} each
            </p>
            <p className="text-xs text-muted-foreground">Supported: {allowedExtensions.join(", ")}</p>
          </div>
          <Button
            variant="outline"
            className="mt-4 bg-transparent"
            onClick={() => fileInputRef.current?.click()}
            disabled={files.length >= maxFiles}
          >
            <Upload className="h-4 w-4 mr-2" />
            Select Files
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={allowedTypes.join(",")}
            onChange={handleFileSelect}
            className="hidden"
          />
        </CardContent>
      </Card>

      {/* File List */}
      {files.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">
                Files ({files.length}/{maxFiles})
              </h3>
              <div className="flex gap-2">
                {hasCompletedFiles && (
                  <Button variant="outline" size="sm" onClick={clearCompleted}>
                    Clear Completed
                  </Button>
                )}
                {hasValidFiles && (
                  <Button size="sm" onClick={uploadFiles} disabled={isUploading}>
                    {isUploading ? "Uploading..." : "Upload All"}
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {files.map((fileItem) => (
                <div key={fileItem.id} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="flex-shrink-0">
                    {fileItem.file.type.startsWith("image/") ? (
                      <ImageIcon className="h-8 w-8 text-blue-500" />
                    ) : (
                      <File className="h-8 w-8 text-gray-500" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium truncate">
                        {getFileTypeIcon(fileItem.file.name)} {fileItem.file.name}
                      </p>
                      <Badge
                        variant={
                          fileItem.status === "completed"
                            ? "default"
                            : fileItem.status === "error"
                              ? "destructive"
                              : fileItem.status === "uploading"
                                ? "secondary"
                                : "outline"
                        }
                      >
                        {fileItem.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-muted-foreground">{formatFileSize(fileItem.file.size)}</p>

                    {fileItem.status === "uploading" && <Progress value={fileItem.progress} className="mt-2 h-1" />}

                    {fileItem.error && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {fileItem.error}
                      </p>
                    )}

                    {fileItem.status === "completed" && fileItem.hash && (
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        Hash: {fileItem.hash.substring(0, 16)}...
                      </p>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(fileItem.id)}
                    disabled={fileItem.status === "uploading"}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
