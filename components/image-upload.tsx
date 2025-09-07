"use client"

import type React from "react"
import { useState, useRef, useCallback, useEffect } from "react"
import { Upload, ImageIcon, Clipboard, X, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface ImageUploadProps {
  onImageSelect: (file: File | null) => void
  selectedImage: File | null
}

export function ImageUpload({ onImageSelect, selectedImage }: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState<string>("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const pasteInputRef = useRef<HTMLInputElement>(null)

  const validateFile = (file: File): string | null => {
    const maxSize = 20 * 1024 * 1024 // 20MB
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"]

    if (!allowedTypes.includes(file.type)) {
      return "Please select a valid image file (JPEG, PNG, WebP, or GIF)"
    }

    if (file.size > maxSize) {
      return "File size must be less than 20MB"
    }

    return null
  }

  const processFile = useCallback(
    (file: File) => {
      const error = validateFile(file)
      if (error) {
        setUploadError(error)
        return
      }

      setUploadError("")
      setUploadProgress(0)

      const reader = new FileReader()

      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          setUploadProgress((e.loaded / e.total) * 100)
        }
      }

      reader.onload = () => {
        setImagePreview(reader.result as string)
        setUploadProgress(100)
        onImageSelect(file)
        setTimeout(() => setUploadProgress(0), 1000)
      }

      reader.onerror = () => {
        setUploadError("Failed to read file")
        setUploadProgress(0)
      }

      reader.readAsDataURL(file)
    },
    [onImageSelect],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)

      const files = Array.from(e.dataTransfer.files)
      const imageFile = files.find((file) => file.type.startsWith("image/"))

      if (imageFile) {
        processFile(imageFile)
      } else {
        setUploadError("Please drop an image file")
      }
    },
    [processFile],
  )

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        processFile(file)
      }
    },
    [processFile],
  )

  const handlePaste = useCallback(() => {
    if (pasteInputRef.current) {
      pasteInputRef.current.focus()
      pasteInputRef.current.value = ""
    }
  }, [])

  const handlePasteEvent = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault()
      const items = e.clipboardData?.items

      if (items) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i]
          if (item.type.startsWith("image/")) {
            const file = item.getAsFile()
            if (file) {
              processFile(file)
              return
            }
          }
        }
      }
      setUploadError("No image found in clipboard")
    },
    [processFile],
  )

  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (items) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i]
          if (item.type.startsWith("image/")) {
            const file = item.getAsFile()
            if (file) {
              processFile(file)
              return
            }
          }
        }
      }
    }

    document.addEventListener("paste", handleGlobalPaste)
    return () => document.removeEventListener("paste", handleGlobalPaste)
  }, [processFile])

  const handleClearImage = () => {
    onImageSelect(null)
    setImagePreview("")
    setUploadError("")
    setUploadProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <Card className="border-slate-800 bg-slate-900/50">
      <div
        className={`border-2 border-dashed rounded-lg p-6 sm:p-8 text-center transition-all duration-200 ${
          isDragOver
            ? "border-emerald-400 bg-emerald-500/10"
            : selectedImage
              ? "border-emerald-500/50 bg-emerald-500/5"
              : uploadError
                ? "border-red-500/50 bg-red-500/5"
                : "border-slate-700 hover:border-slate-600 hover:bg-slate-800/50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="space-y-4 sm:space-y-6">
          {imagePreview ? (
            <div className="relative inline-block">
              <img
                src={imagePreview || "/placeholder.svg"}
                alt="Selected"
                className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-lg border border-slate-700"
              />
              <Button
                onClick={handleClearImage}
                size="sm"
                variant="destructive"
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
              >
                <X className="w-3 h-3" />
              </Button>

              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                  <div className="text-white text-sm">{Math.round(uploadProgress)}%</div>
                </div>
              )}
            </div>
          ) : (
            <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto rounded-lg bg-slate-800 flex items-center justify-center">
              <ImageIcon className="w-6 h-6 sm:w-8 sm:h-8 text-slate-400" />
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-base sm:text-lg font-medium text-white">
              {selectedImage ? "Image Ready" : "Upload Image"}
            </h3>
            <p className="text-sm text-slate-400">
              {selectedImage
                ? "Your image is loaded and ready for AI processing"
                : "Drag and drop, upload, or paste your image"}
            </p>

            {!selectedImage && <p className="text-xs text-slate-500">Supports JPEG, PNG, WebP, GIF • Max 20MB</p>}
          </div>

          {uploadError && (
            <Alert variant="destructive" className="text-left">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{uploadError}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              size="sm"
              className="gap-2 border-slate-700 hover:border-slate-600"
            >
              <Upload className="w-4 h-4" />
              Browse Files
            </Button>

            <Button
              onClick={handlePaste}
              variant="outline"
              size="sm"
              className="gap-2 border-slate-700 hover:border-slate-600 bg-transparent"
            >
              <Clipboard className="w-4 h-4" />
              Paste Image
            </Button>
          </div>

          {selectedImage && (
            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 bg-slate-800/50 px-3 py-2 rounded-lg">
              <ImageIcon className="w-3 h-3" />
              <span className="truncate max-w-24 sm:max-w-32">{selectedImage.name}</span>
              <span>({(selectedImage.size / 1024 / 1024).toFixed(1)}MB)</span>
            </div>
          )}
        </div>
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
      <input
        ref={pasteInputRef}
        type="text"
        onPaste={handlePasteEvent}
        className="absolute opacity-0 pointer-events-none"
        style={{ left: "-9999px" }}
        placeholder="Paste here"
      />
    </Card>
  )
}
