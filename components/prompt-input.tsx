"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Sparkles, Send, Lightbulb } from "lucide-react"

interface PromptInputProps {
  onGenerate: (prompt: string) => void
  isProcessing: boolean
  disabled: boolean
  processingProgress?: number
}

export function PromptInput({ onGenerate, isProcessing, disabled, processingProgress = 0 }: PromptInputProps) {
  const [prompt, setPrompt] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)

  const suggestedPrompts = [
    "Convert to a vintage sepia photograph",
    "Add a dramatic sunset background",
    "Make it look like a watercolor painting",
    "Apply a cyberpunk neon aesthetic",
    "Transform into a minimalist line art",
    "Add magical sparkles and glowing effects",
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (prompt.trim() && !disabled) {
      onGenerate(prompt.trim())
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setPrompt(suggestion)
    setShowSuggestions(false)
  }

  return (
    <Card className="p-6 bg-card/50 backdrop-blur-sm border-border/50">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-semibold">AI Prompt</h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowSuggestions(!showSuggestions)}
              className="text-xs"
            >
              <Lightbulb className="w-3 h-3 mr-1" />
              Ideas
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">Describe how you want to edit or transform your image</p>
        </div>

        {showSuggestions && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Try these prompts:</p>
            <div className="grid grid-cols-1 gap-2">
              {suggestedPrompts.map((suggestion, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="text-left text-xs p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors border border-transparent hover:border-border"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Make this image look like a vintage photograph, add a sunset background, convert to black and white with high contrast..."
          className="min-h-24 resize-none bg-background/50"
          disabled={disabled}
        />

        <div className="space-y-2">
          <Button
            type="submit"
            disabled={!prompt.trim() || disabled || isProcessing}
            className="w-full bg-gradient-to-r from-emerald-500 to-indigo-500 hover:from-emerald-600 hover:to-indigo-600"
            size="lg"
          >
            {isProcessing ? (
              <>
                <div className="w-4 h-4 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Generate
              </>
            )}
          </Button>

          {isProcessing && processingProgress > 0 && (
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-gradient-to-r from-emerald-500 to-indigo-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${processingProgress}%` }}
              />
            </div>
          )}
        </div>
      </form>
    </Card>
  )
}
