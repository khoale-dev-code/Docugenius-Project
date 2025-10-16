// Trong src/app/api/process/route.ts
import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { FileParser } from '@/lib/utils/fileParser';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }
    
    // Lưu file tạm thời
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const tempFilePath = path.join(tempDir, file.name);
    fs.writeFileSync(tempFilePath, buffer);
    
    // Parse file
    const fileType = file.type || 'application/octet-stream';
    const result = await FileParser.parseFile(tempFilePath);
    
    // Xóa file tạm
    fs.unlinkSync(tempFilePath);
    
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Process error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Processing failed', details: errorMessage },
      { status: 500 }
    );
  }
}