// src/components/FileUploader.tsx
'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { Upload, FileText, X, Loader2, Bot, MessageSquare, Zap, Clock, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react'
import { Button } from './ui/Button'

interface UploadResponse {
  success: boolean
  fileId: string
  filename: string
  size: number
  type: string
  message: string
}

interface ProcessResponse {
  success: boolean
  content: string
  metadata: {
    pages?: number
    wordCount: number
    charCount: number
  }
  message: string
}

interface SummaryResponse {
  success: boolean
  summary: string
  chunksCount: number
  message: string
}

interface ChatResponse {
  success: boolean
  answer: string
  message: string
}

interface ChatMessage {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface HealthStatus {
  status: string
  responseTime: string
  performance: 'good' | 'slow' | 'very_slow'
  model: string
}

export const FileUploader = () => {
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processResult, setProcessResult] = useState<ProcessResponse | null>(null)
  const [summary, setSummary] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [userQuestion, setUserQuestion] = useState<string>('')
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null)
  const [isCheckingHealth, setIsCheckingHealth] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 🔧 HEALTH CHECK
  useEffect(() => {
    const checkHealth = async () => {
      try {
        setIsCheckingHealth(true)
        const response = await fetch('/api/health')
        const data: HealthStatus = await response.json()
        setHealthStatus(data)
      } catch (error) {
        console.error('Health check failed:', error)
        setHealthStatus({
          status: 'unknown',
          responseTime: 'N/A',
          performance: 'very_slow',
          model: 'unknown'
        })
      } finally {
        setIsCheckingHealth(false)
      }
    }

    checkHealth()
    const interval = setInterval(checkHealth, 120000)
    return () => clearInterval(interval)
  }, [])

  // 🔧 DRAG & DROP HANDLERS
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      handleFileChange(droppedFile)
    }
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      handleFileChange(selectedFile)
    }
  }

  const handleFileChange = useCallback((selectedFile: File) => {
    setError('')
    setProcessResult(null)
    setSummary('')
    setChatMessages([])
    
    const allowedTypes = [
      'application/pdf', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ]
    
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Chỉ chấp nhận file PDF, DOCX hoặc TXT')
      return
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File không được vượt quá 10MB')
      return
    }

    setFile(selectedFile)
  }, [])

  // 🤖 AI SUMMARIZATION
  const handleSummarize = async (content: string, filename: string): Promise<string | null> => {
    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content,
          filename
        }),
      })

      if (!response.ok) {
        throw new Error(`Summarization failed with status: ${response.status}`)
      }

      const result: SummaryResponse = await response.json()

      if (!result.success) {
        throw new Error(result.message || 'Summarization failed')
      }

      setSummary(result.summary)
      return result.summary

    } catch (error) {
      console.error('Summarization error:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown summarization error'
      setError('Lỗi khi tóm tắt văn bản: ' + errorMessage)
      return null
    }
  }

  // 💬 CHAT FUNCTIONALITY
  const handleSendMessage = async () => {
    if (!userQuestion.trim() || !processResult) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: userQuestion,
      timestamp: new Date()
    }

    setChatMessages(prev => [...prev, userMessage])
    setUserQuestion('')
    setIsChatLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: userQuestion,
          documentContent: processResult.content,
        }),
      })

      if (!response.ok) {
        throw new Error(`Chat failed with status: ${response.status}`)
      }

      const result: ChatResponse = await response.json()

      if (!result.success) {
        throw new Error(result.message || 'Chat failed')
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: result.answer,
        timestamp: new Date()
      }

      setChatMessages(prev => [...prev, assistantMessage])

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown chat error'
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: `Xin lỗi, tôi gặp sự cố khi trả lời. Lỗi: ${errorMessage}. Vui lòng thử câu hỏi ngắn hơn.`,
        timestamp: new Date()
      }
      setChatMessages(prev => [...prev, assistantMessage])
    } finally {
      setIsChatLoading(false)
    }
  }

  // 📤 MAIN UPLOAD PROCESS
  const handleUpload = async () => {
    if (!file) {
      setError('Không có file để upload')
      return
    }

    setIsProcessing(true)
    setError('')
    setProcessResult(null)
    setSummary('')
    setChatMessages([])

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload-and-process', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorText = await response.text()
        
        let errorMessage = `Upload failed with status: ${response.status}`
        try {
          const errorData = JSON.parse(errorText)
          errorMessage = errorData.error || errorData.details || errorMessage
        } catch {
          errorMessage = errorText || errorMessage
        }
        
        throw new Error(errorMessage)
      }

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || result.message || 'Processing failed')
      }

      const processResult: ProcessResponse = {
        success: true,
        content: result.data || '',
        metadata: {
          wordCount: result.data ? result.data.split(/\s+/).length : 0,
          charCount: result.data ? result.data.length : 0,
          pages: result.metadata?.pages || 1
        },
        message: 'File processed successfully'
      }

      setProcessResult(processResult)
      
      if (result.data) {
        const summaryPromise = handleSummarize(result.data, file.name)
        const timeoutPromise = new Promise<null>((resolve) => 
          setTimeout(() => resolve(null), 45000)
        )
        
        await Promise.race([summaryPromise, timeoutPromise])
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra trong quá trình xử lý'
      setError(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleRemoveFile = useCallback(() => {
    setFile(null)
    setProcessResult(null)
    setSummary('')
    setChatMessages([])
    setError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [])

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }, [userQuestion, processResult])

  const handleSampleQuestion = useCallback((question: string) => {
    setUserQuestion(question)
  }, [])

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'good': return 'from-emerald-50 to-teal-50 border-emerald-200'
      case 'slow': return 'from-amber-50 to-yellow-50 border-amber-200'
      case 'very_slow': return 'from-rose-50 to-red-50 border-rose-200'
      default: return 'from-slate-50 to-gray-50 border-slate-200'
    }
  }

  const getPerformanceIcon = (performance: string) => {
    switch (performance) {
      case 'good': return <Zap className="h-5 w-5 text-emerald-600" />
      case 'slow': return <Clock className="h-5 w-5 text-amber-600" />
      case 'very_slow': return <Loader2 className="h-5 w-5 animate-spin text-rose-600" />
      default: return <Loader2 className="h-5 w-5 animate-spin text-slate-600" />
    }
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* HEALTH STATUS - Modern Floating Card */}
      {healthStatus && (
        <div className={`mb-8 bg-gradient-to-r ${getPerformanceColor(healthStatus.performance)} backdrop-blur-sm border-2 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/60 rounded-xl backdrop-blur-sm">
                {getPerformanceIcon(healthStatus.performance)}
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">
                  AI Engine Status
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {healthStatus.model} • {healthStatus.responseTime} • 
                  {healthStatus.performance === 'good' ? ' ⚡ Tốc độ cao' : 
                   healthStatus.performance === 'slow' ? ' 🔄 Đang xử lý' : 
                   ' 🚀 Đang tối ưu'}
                </p>
              </div>
            </div>
            {isCheckingHealth && (
              <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
            )}
          </div>
        </div>
      )}

      {/* UPLOAD SECTION - Modern Glassmorphism */}
      <div className="mb-12">
        <div
          className={`relative border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-300 backdrop-blur-sm
            ${isDragging 
              ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 scale-105 shadow-2xl' 
              : 'border-slate-300 bg-white/50 hover:border-slate-400 hover:shadow-lg'
            } 
            ${error ? 'border-red-400 bg-gradient-to-br from-red-50 to-pink-50' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleInputChange}
            accept=".pdf,.docx,.txt"
            className="hidden"
            disabled={isProcessing}
          />
          
          {!file ? (
            <div className="space-y-6">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full blur-xl opacity-30 animate-pulse"></div>
                <Upload className="relative h-20 w-20 text-slate-400 mx-auto" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  Kéo thả tài liệu vào đây
                </h3>
                <p className="text-slate-600">
                  hoặc{' '}
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-blue-600 hover:text-blue-700 font-semibold underline decoration-2 underline-offset-2 transition-colors"
                    disabled={isProcessing}
                  >
                    chọn từ máy tính
                  </button>
                </p>
              </div>
              <div className="flex items-center justify-center gap-4 text-sm text-slate-500">
                <span className="px-4 py-2 bg-white/80 rounded-full border border-slate-200">📄 PDF</span>
                <span className="px-4 py-2 bg-white/80 rounded-full border border-slate-200">📝 DOCX</span>
                <span className="px-4 py-2 bg-white/80 rounded-full border border-slate-200">📃 TXT</span>
              </div>
              <p className="text-xs text-slate-400">Tối đa 10MB</p>
            </div>
          ) : (
            <div className="flex items-center justify-between bg-white/90 backdrop-blur-sm rounded-2xl p-6 border-2 border-slate-200 shadow-md">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-slate-900 text-lg">{file.name}</p>
                  <p className="text-sm text-slate-500 mt-1">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={handleRemoveFile}
                className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                disabled={isProcessing}
                type="button"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          )}
        </div>

        {/* Error Message - Modern Alert */}
        {error && (
          <div className="mt-6 p-6 bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 rounded-2xl shadow-md">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <X className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-red-900 font-bold">Đã xảy ra lỗi</p>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Control Panel - Modern Card */}
        {file && (
          <div className="mt-8 p-8 bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200 rounded-3xl shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">Bảng điều khiển AI</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-500" />
                  Thông tin file
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Tên:</span>
                    <span className="font-semibold text-slate-900">{file.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Kích thước:</span>
                    <span className="font-semibold text-blue-600">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Trạng thái:</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      isProcessing ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {isProcessing ? '⏳ Đang xử lý' : '✅ Sẵn sàng'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-500" />
                  Kết quả phân tích
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Nội dung:</span>
                    <span className="font-semibold">{processResult ? '✅' : '⏳'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Tóm tắt AI:</span>
                    <span className="font-semibold">{summary ? '✅' : '⏳'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Tin nhắn:</span>
                    <span className="font-semibold text-purple-600">{chatMessages.length}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4">
              <Button 
                onClick={handleUpload}
                disabled={isProcessing}
                className="flex-1 min-w-[200px] bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Đang xử lý AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Bắt đầu phân tích
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </Button>
              
              <Button 
                onClick={handleRemoveFile}
                variant="secondary"
                disabled={isProcessing}
                className="px-8 py-4 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-700 font-semibold rounded-2xl transition-all"
              >
                <X className="h-5 w-5 mr-2" />
                Xóa file
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* RESULTS SECTION - Modern Grid Layout */}
      {processResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT COLUMN */}
          <div className="space-y-8">
            {/* Document Stats - Modern Card */}
            <div className="p-8 bg-white rounded-3xl border-2 border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Thống kê tài liệu</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200">
                  <p className="text-sm text-slate-600 mb-1">Số từ</p>
                  <p className="text-3xl font-bold text-emerald-600">
                    {processResult.metadata.wordCount.toLocaleString()}
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200">
                  <p className="text-sm text-slate-600 mb-1">Số ký tự</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {processResult.metadata.charCount.toLocaleString()}
                  </p>
                </div>
                {processResult.metadata.pages && (
                  <div className="col-span-2 p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border border-purple-200">
                    <p className="text-sm text-slate-600 mb-1">Số trang</p>
                    <p className="text-3xl font-bold text-purple-600">
                      {processResult.metadata.pages}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* AI Summary - Premium Card */}
            {summary && (
              <div className="relative overflow-hidden p-8 bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 rounded-3xl border-2 border-violet-200 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-violet-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
                <div className="relative">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl">
                      <Bot className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">Tóm tắt AI</h3>
                  </div>
                  <div className="p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-violet-200">
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {summary}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Content Preview */}
            <div className="p-8 bg-white rounded-3xl border-2 border-slate-200 shadow-lg">
              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <FileText className="h-6 w-6 text-slate-600" />
                Xem trước nội dung
              </h3>
              <div className="max-h-64 overflow-y-auto p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {processResult.content.substring(0, 500)}
                  {processResult.content.length > 500 && '...'}
                </p>
              </div>
              <p className="text-xs text-slate-500 mt-3">
                Hiển thị {Math.min(500, processResult.content.length)}/{processResult.content.length} ký tự
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN - Chat Interface */}
          <div className="p-8 bg-white rounded-3xl border-2 border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl">
                <MessageSquare className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Chat với tài liệu</h3>
            </div>

            {/* Chat Messages */}
            <div className="h-96 overflow-y-auto mb-6 space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              {chatMessages.length === 0 ? (
                <div className="text-center py-16">
                  <div className="inline-block p-6 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mb-4">
                    <MessageSquare className="h-12 w-12 text-blue-600" />
                  </div>
                  <p className="font-bold text-slate-900 text-lg">Xin chào! 👋</p>
                  <p className="text-slate-600 mt-2">Đặt câu hỏi về tài liệu của bạn</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {['Chủ đề chính?', 'Tác giả?', 'Ý chính?'].map((q) => (
                      <button
                        key={q}
                        onClick={() => handleSampleQuestion(q)}
                        className="px-4 py-2 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-full text-sm text-slate-700 transition-all"
                        type="button"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                chatMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-3xl p-5 shadow-md ${
                        message.type === 'user'
                          ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-sm'
                          : 'bg-white text-slate-800 border-2 border-slate-200 rounded-bl-sm'
                      }`}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>
                      <p className={`text-xs mt-2 ${
                        message.type === 'user' ? 'text-blue-200' : 'text-slate-500'
                      }`}>
                        {message.timestamp.toLocaleTimeString('vi-VN', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border-2 border-slate-200 rounded-3xl rounded-bl-sm p-5 shadow-md">
                    <div className="flex items-center gap-3">
                      <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                      <span className="text-sm text-slate-600">
                        AI đang suy nghĩ...
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input - Modern Design */}
            <div className="space-y-4">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Đặt câu hỏi về tài liệu..."
                  className="flex-1 px-6 py-4 border-2 border-slate-300 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 text-sm transition-all"
                  disabled={isChatLoading}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!userQuestion.trim() || isChatLoading}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isChatLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <ArrowRight className="h-5 w-5" />
                  )}
                </Button>
              </div>

              {/* Quick Actions - Modern Pills */}
              <div className="flex flex-wrap gap-2">
                {[
                  { icon: '📄', text: 'Chủ đề', q: 'Tài liệu về cái gì?' },
                  { icon: '👤', text: 'Tác giả', q: 'Tác giả?' },
                  { icon: '⭐', text: 'Ý chính', q: 'Ý chính?' },
                  { icon: '🎯', text: 'Kết luận', q: 'Kết luận?' }
                ].map((item) => (
                  <button
                    key={item.text}
                    onClick={() => handleSampleQuestion(item.q)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 hover:border-slate-400 rounded-xl text-sm text-slate-700 font-medium transition-all hover:scale-105"
                    type="button"
                  >
                    <span className="mr-1">{item.icon}</span>
                    {item.text}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EMPTY STATE - Modern Hero */}
      {!file && !processResult && (
        <div className="text-center py-20">
          <div className="relative inline-block mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full blur-3xl opacity-20 animate-pulse"></div>
            <div className="relative p-8 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full">
              <Upload className="h-20 w-20 text-white" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-slate-900 mb-4">
            Bắt đầu phân tích tài liệu
          </h3>
          <p className="text-lg text-slate-600 mb-8 max-w-md mx-auto">
            Upload file PDF, DOCX hoặc TXT để trải nghiệm sức mạnh của AI
          </p>
          {healthStatus && (
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-full">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span className="text-sm font-semibold text-emerald-700">
                {healthStatus.performance === 'good' ? 'AI sẵn sàng phục vụ' : 'Hệ thống đang tối ưu'}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default FileUploader