import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DocuGenius - Trợ lý tóm tắt tài liệu thông minh',
  description: 'Ứng dụng AI giúp tóm tắt và trả lời câu hỏi từ tài liệu phức tạp',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi">
      <body className="bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  )
}