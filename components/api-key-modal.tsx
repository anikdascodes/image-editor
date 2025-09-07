"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Key, Eye, EyeOff, AlertCircle, ExternalLink, Shield } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface ApiKeyModalProps {
  isOpen: boolean
  onApiKeySet: (apiKey: string) => void
}

export function ApiKeyModal({ isOpen, onApiKeySet }: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [isValidating, setIsValidating] = useState(false)

  useEffect(() => {
    const storedKey = localStorage.getItem("gemini-api-key")
    if (storedKey) {
      setApiKey(storedKey)
    }
  }, [])

  const validateApiKey = (key: string) => {
    return key.trim().length > 20 && key.startsWith("AIza")
  }

  const handleSave = async () => {
    const trimmedKey = apiKey.trim()

    if (!trimmedKey) {
      return
    }

    if (!validateApiKey(trimmedKey)) {
      // Show warning but still allow saving for edge cases
      const proceed = confirm("The API key format doesn't look correct. Are you sure you want to continue?")
      if (!proceed) return
    }

    setIsValidating(true)

    try {
      const testResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${trimmedKey}`, {
        method: "GET",
      })

      if (testResponse.ok) {
        localStorage.setItem("gemini-api-key", trimmedKey)
        onApiKeySet(trimmedKey)
      } else if (testResponse.status === 401 || testResponse.status === 403) {
        alert("Invalid API key. Please check your key and try again.")
        return
      } else {
        // Save anyway if it's a different error (might be network issue)
        localStorage.setItem("gemini-api-key", trimmedKey)
        onApiKeySet(trimmedKey)
      }
    } catch (error) {
      // Save anyway if validation fails (might be network issue)
      localStorage.setItem("gemini-api-key", trimmedKey)
      onApiKeySet(trimmedKey)
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" hideClose>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="w-5 h-5 text-emerald-400" />
            Welcome to AI Image Editor
          </DialogTitle>
          <DialogDescription>Enter your Gemini API key to get started with AI-powered image editing</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Alert className="border-emerald-800 bg-emerald-950/50">
            <Shield className="h-4 w-4 text-emerald-400" />
            <AlertDescription className="text-emerald-100">
              <strong>Privacy First:</strong> Your API key is stored locally and never sent to our servers.
            </AlertDescription>
          </Alert>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Get your free API key from{" "}
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                Google AI Studio
                <ExternalLink className="w-3 h-3" />
              </a>
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <div className="relative">
              <Input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIza..."
                className="pr-10"
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1 h-8 w-8 p-0"
                onClick={() => setShowKey(!showKey)}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>

            <p className="text-xs text-slate-400">
              API keys typically start with "AIza" and are about 39 characters long
            </p>
          </div>

          <Button
            onClick={handleSave}
            disabled={!apiKey.trim() || isValidating}
            className="w-full bg-emerald-600 hover:bg-emerald-700"
          >
            {isValidating ? "Validating..." : "Start Editing"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
