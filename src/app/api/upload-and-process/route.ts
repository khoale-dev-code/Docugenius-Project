// src/app/api/upload-and-process/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { FileParser } from '@/lib/utils/fileParser';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  let tempFilePath: string = '';

  try {
    // Parse FormData
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'File type not supported. Please upload PDF, TXT, or DOCX files.' },
        { status: 400 }
      );
    }

    // Create temp directory
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Save file to temp location
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    tempFilePath = path.join(tempDir, `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`);
    
    fs.writeFileSync(tempFilePath, buffer);
    console.log('File saved temporarily at:', tempFilePath);

    // Parse file content
    const result = await FileParser.parseFile(tempFilePath);
    console.log('File parsed successfully, content length:', result.length);

    // Clean up temp file
    try {
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
        console.log('Temp file cleaned up');
      }
    } catch (cleanupError) {
      console.warn('Could not delete temp file:', cleanupError);
    }

    return NextResponse.json({ 
      success: true, 
      data: result,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type
    });

  } catch (error) {
    // Clean up temp file in case of error
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch (cleanupError) {
        console.warn('Error cleaning up temp file:', cleanupError);
      }
    }

    console.error('Upload and process error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    const errorStack = process.env.NODE_ENV === 'development' && error instanceof Error ? error.stack : undefined;
    
    return NextResponse.json(
      { 
        success: false,
        error: 'File processing failed',
        details: errorMessage,
        stack: errorStack
      },
      { status: 500 }
    );
  }
}