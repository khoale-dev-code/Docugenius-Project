// src/types/api.ts
export interface UploadResponse {
  success: boolean
  fileId: string
  filename: string
  size: number
  type: string
  message: string
}

export interface ProcessResponse {
  success: boolean
  content: string
  metadata: {
    pages?: number
    wordCount: number
    charCount: number
  }
  message: string
}

export interface SummaryResponse {
  success: boolean
  summary: string
  chunksCount: number
  message: string
}

export interface ChatResponse {
  success: boolean
  answer: string
  message: string
}

export interface ChatMessage {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
}