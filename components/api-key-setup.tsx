"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Key, Eye, EyeOff, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface ApiKeySetupProps {
  onApiKeySet: (apiKey: string) => void
}

export function ApiKeySetup({ onApiKeySet }: ApiKeySetupProps) {
  const [apiKey, setApiKey] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [isStored, setIsStored] = useState(false)

  useEffect(() => {
    const storedKey = localStorage.getItem("gemini-api-key")
    if (storedKey) {
      setApiKey(storedKey)
      setIsStored(true)
      onApiKeySet(storedKey)
    }
  }, [onApiKeySet])

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem("gemini-api-key", apiKey.trim())
      setIsStored(true)
      onApiKeySet(apiKey.trim())
    }
  }

  const handleClear = () => {
    localStorage.removeItem("gemini-api-key")
    setApiKey("")
    setIsStored(false)
    onApiKeySet("")
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Key className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Gemini API Key</h3>
        </div>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Your API key is stored locally in your browser and never sent to our servers. Get your free API key from{" "}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Google AI Studio
            </a>
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <div className="relative">
            <Input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Gemini API key"
              className="pr-10"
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

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={!apiKey.trim()} className="flex-1">
              {isStored ? "Update Key" : "Save Key"}
            </Button>

            {isStored && (
              <Button onClick={handleClear} variant="outline">
                Clear
              </Button>
            )}
          </div>
        </div>

        {isStored && <p className="text-sm text-primary font-medium">✓ API key configured and ready to use</p>}
      </div>
    </Card>
  )
}
