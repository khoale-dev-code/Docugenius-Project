import { FileUploader } from '@/components/FileUploader';

export default function Home() {
  return (
    <main className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            DocuGenius
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Trợ lý AI thông minh giúp bạn tóm tắt và trích xuất thông tin 
            từ các tài liệu phức tạp một cách nhanh chóng
          </p>
        </div>

        {/* File Upload Section */}
        <FileUploader />

        {/* Features Grid */}
        <div className="mt-16 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-6">
            <div className="bg-primary-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
              <span className="text-primary-600 font-bold">📄</span>
            </div>
            <h3 className="font-semibold text-lg mb-2">Upload Tài Liệu</h3>
            <p className="text-gray-600">
              Tải lên PDF, DOCX và các định dạng văn bản khác
            </p>
          </div>

          <div className="text-center p-6">
            <div className="bg-primary-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
              <span className="text-primary-600 font-bold">🤖</span>
            </div>
            <h3 className="font-semibold text-lg mb-2">AI Phân Tích</h3>
            <p className="text-gray-600">
              AI đọc và hiểu nội dung tài liệu của bạn
            </p>
          </div>

          <div className="text-center p-6">
            <div className="bg-primary-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
              <span className="text-primary-600 font-bold">💬</span>
            </div>
            <h3 className="font-semibold text-lg mb-2">Hỏi & Đáp</h3>
            <p className="text-gray-600">
              Đặt câu hỏi và nhận câu trả lời từ tài liệu
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}