import { NextRequest, NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    // Validate file exists
    if (!file) {
      return NextResponse.json(
        { error: 'Không có file được tải lên' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
    
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Chỉ chấp nhận file PDF hoặc DOCX' },
        { status: 400 }
      )
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File không được vượt quá 10MB' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Generate unique filename
    const fileId = randomUUID()
    const fileExtension = file.type === 'application/pdf' ? 'pdf' : 'docx'
    const filename = `${fileId}.${fileExtension}`

    // Save file temporarily (trong thực tế nên dùng cloud storage)
    const uploadDir = join(process.cwd(), 'uploads')
    const filepath = join(uploadDir, filename)

    // TODO: Trong production, nên dùng cloud storage thay vì local filesystem
    await writeFile(filepath, buffer)

    // Return file info for processing
    return NextResponse.json({
      success: true,
      fileId,
      filename: file.name,
      size: file.size,
      type: file.type,
      message: 'File uploaded successfully'
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Lỗi server khi xử lý file' },
      { status: 500 }
    )
  }
}