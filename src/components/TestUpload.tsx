'use client'

export const TestUpload = () => {
  const testAPI = async () => {
    try {
      // Test với file PDF mẫu (bạn cần có file test.pdf trong public folder)
      const response = await fetch('/api/test-upload', {
        method: 'POST'
      })
      const result = await response.json()
      console.log('Test result:', result)
    } catch (error) {
      console.error('Test failed:', error)
    }
  }

  return (
    <div className="fixed bottom-4 right-4">
      <button 
        onClick={testAPI}
        className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm"
      >
        Test API
      </button>
    </div>
  )
}