"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Download, ImageIcon } from "lucide-react"

interface ImagePreviewProps {
  image: File | null
  processedImage?: string
  isProcessing?: boolean
  processingProgress?: number
}

export function ImagePreview({ processedImage, isProcessing, processingProgress }: ImagePreviewProps) {
  const handleDownload = () => {
    if (!processedImage) return

    const link = document.createElement("a")
    link.href = processedImage
    link.download = `gemini-generated-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (!processedImage && !isProcessing) {
    return (
      <Card className="p-8 h-64 flex items-center justify-center border-slate-800 bg-slate-900/50">
        <div className="text-center text-slate-400">
          <div className="w-16 h-16 mx-auto mb-4 rounded-lg bg-slate-800 flex items-center justify-center">
            <ImageIcon className="w-8 h-8 text-slate-500" />
          </div>
          <p className="font-medium text-slate-300 mb-1">No Output Yet</p>
          <p className="text-sm text-slate-500">Your generated image will appear here</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="border-slate-800 bg-slate-900/50">
      <div className="relative">
        {isProcessing && (
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
            <div className="text-center space-y-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="font-medium">Generating...</span>
              </div>

              {processingProgress > 0 && (
                <div className="space-y-2">
                  <div className="w-48 bg-slate-800 rounded-full h-2">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${processingProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400">{processingProgress}%</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-white">Generated Image</h3>
            {processedImage && !isProcessing && (
              <Button onClick={handleDownload} size="sm" className="gap-2 bg-emerald-600 hover:bg-emerald-700">
                <Download className="w-4 h-4" />
                Download
              </Button>
            )}
          </div>

          {processedImage && (
            <img
              src={processedImage || "/placeholder.svg"}
              alt="AI Generated Output"
              className="w-full h-auto max-h-96 object-contain rounded-lg border border-slate-700"
            />
          )}
        </div>
      </div>
    </Card>
  )
}
