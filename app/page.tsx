"use client"

import { useState, useEffect } from "react"
import { ImageUpload } from "@/components/image-upload"
import { ImagePreview } from "@/components/image-preview"
import { PromptInput } from "@/components/prompt-input"
import { ApiKeyModal } from "@/components/api-key-modal"
import { Settings, Sparkles, AlertTriangle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function ImageEditor() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [processedImage, setProcessedImage] = useState<string>("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [apiKey, setApiKey] = useState("")
  const [showApiModal, setShowApiModal] = useState(false)
  const [processingProgress, setProcessingProgress] = useState(0)
  const [isConnected, setIsConnected] = useState(true)
  const [lastError, setLastError] = useState<string>("")

  useEffect(() => {
    const savedApiKey = localStorage.getItem("gemini-api-key")
    if (savedApiKey) {
      setApiKey(savedApiKey)
    } else {
      setShowApiModal(true)
    }

    const checkConnection = () => {
      setIsConnected(navigator.onLine)
    }

    window.addEventListener("online", checkConnection)
    window.addEventListener("offline", checkConnection)

    return () => {
      window.removeEventListener("online", checkConnection)
      window.removeEventListener("offline", checkConnection)
    }
  }, [])

  const handleApiKeySet = (key: string) => {
    setApiKey(key)
    setShowApiModal(false)
    setLastError("")
  }

  const validateInputs = () => {
    if (!isConnected) {
      toast({
        title: "No Internet Connection",
        description: "Please check your internet connection and try again",
        variant: "destructive",
      })
      return false
    }

    if (!selectedImage) {
      toast({
        title: "No Image Selected",
        description: "Please upload an image first",
        variant: "destructive",
      })
      return false
    }

    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your Gemini API key",
        variant: "destructive",
      })
      setShowApiModal(true)
      return false
    }

    if (selectedImage.size > 20 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select an image smaller than 20MB",
        variant: "destructive",
      })
      return false
    }

    return true
  }

  const processImageWithGemini = async (prompt: string) => {
    if (!validateInputs()) return

    setIsProcessing(true)
    setProcessingProgress(0)
    setLastError("")

    const progressInterval = setInterval(() => {
      setProcessingProgress((prev) => {
        if (prev < 30) return prev + 5
        if (prev < 60) return prev + 3
        if (prev < 85) return prev + 2
        return Math.min(prev + 1, 90)
      })
    }, 300)

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const result = reader.result as string
          resolve(result.split(",")[1])
        }
        reader.onerror = () => reject(new Error("Failed to read image file"))
        reader.readAsDataURL(selectedImage!)
      })

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: prompt,
                  },
                  {
                    inlineData: {
                      mimeType: selectedImage!.type,
                      data: base64,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              responseModalities: ["IMAGE", "TEXT"],
              temperature: 0.7,
            },
          }),
        },
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        let errorMessage = "Unknown error occurred"

        if (response.status === 401) {
          errorMessage = "Invalid API key. Please check your Gemini API key."
        } else if (response.status === 403) {
          errorMessage = "API access denied. Please verify your API key permissions."
        } else if (response.status === 429) {
          errorMessage = "Rate limit exceeded. Please wait a moment and try again."
        } else if (response.status >= 500) {
          errorMessage = "Server error. Please try again in a few moments."
        } else if (errorData.error?.message) {
          errorMessage = errorData.error.message
        }

        throw new Error(errorMessage)
      }

      const data = await response.json()
      const candidate = data.candidates?.[0]
      if (!candidate?.content?.parts) {
        throw new Error("No content received from API")
      }

      let hasProcessedContent = false

      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          const imageBlob = new Blob([Uint8Array.from(atob(part.inlineData.data), (c) => c.charCodeAt(0))], {
            type: part.inlineData.mimeType,
          })
          const imageUrl = URL.createObjectURL(imageBlob)
          setProcessedImage(imageUrl)
          hasProcessedContent = true

          toast({
            title: "Success!",
            description: "Your AI-edited image is ready for download",
          })
        } else if (part.text) {
          hasProcessedContent = true
          toast({
            title: "AI Analysis Complete",
            description: part.text.substring(0, 100) + (part.text.length > 100 ? "..." : ""),
          })
        }
      }

      if (!hasProcessedContent) {
        throw new Error("No usable content received from API")
      }

      setProcessingProgress(100)
    } catch (error) {
      console.error("Error processing image:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to process image"
      setLastError(errorMessage)

      toast({
        title: "Processing Failed",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      clearInterval(progressInterval)
      setIsProcessing(false)
      setTimeout(() => setProcessingProgress(0), 1500)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <ApiKeyModal isOpen={showApiModal} onApiKeySet={handleApiKeySet} />

      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-white">AI Image Editor</h1>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-400">Powered by Gemini 2.5 Flash</span>
                  {apiKey && (
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400 text-xs">Connected</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isConnected && (
                <div className="flex items-center gap-1 text-amber-400 text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="hidden sm:inline">Offline</span>
                </div>
              )}

              <Button
                onClick={() => setShowApiModal(true)}
                variant="outline"
                size="sm"
                className="gap-2 border-slate-700 hover:border-slate-600"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">API Settings</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {lastError && (
        <div className="container mx-auto px-4 sm:px-6 pt-4">
          <Alert variant="destructive" className="border-red-800 bg-red-950/50">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{lastError}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLastError("")}
                className="h-auto p-1 text-red-400 hover:text-red-300"
              >
                ×
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      )}

      <main className="container mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-medium text-white mb-2">Input</h2>
              <p className="text-sm text-slate-400">Upload your image to get started</p>
            </div>

            <ImageUpload onImageSelect={setSelectedImage} selectedImage={selectedImage} />

            {selectedImage && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">Prompt</h3>
                  <p className="text-sm text-slate-400 mb-4">Describe how you want to transform your image</p>
                </div>
                <PromptInput
                  onGenerate={processImageWithGemini}
                  isProcessing={isProcessing}
                  disabled={!selectedImage || !apiKey || !isConnected}
                  processingProgress={processingProgress}
                />
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-medium text-white mb-2">Output</h2>
              <p className="text-sm text-slate-400">Your AI-generated image will appear here</p>
            </div>

            <ImagePreview
              image={selectedImage}
              processedImage={processedImage}
              isProcessing={isProcessing}
              processingProgress={processingProgress}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 bg-slate-950/50 mt-16">
        <div className="container mx-auto px-4 sm:px-6 py-6">
          <div className="text-center text-sm text-slate-400">
            <p>Your images and API key are stored locally and never sent to our servers.</p>
            <p className="mt-1">
              Need help? Get your API key from{" "}
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline"
              >
                Google AI Studio
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
