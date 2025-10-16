// src/app/api/summarize/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ollamaService } from '@/lib/services/ollamaService';

export async function POST(request: NextRequest) {
  try {
    const { content, filename } = await request.json();

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content is required' },
        { status: 400 }
      );
    }

    console.log('🤖 Starting fast summarization...');

    let summary: string;
    
    try {
      summary = await ollamaService.generateSummary(content, filename);
      console.log('✅ Summarization completed');
    } catch (ollamaError) {
      console.log('🔄 Using fallback summary');
      summary = `Tóm tắt nhanh cho "${filename}": Tài liệu có ${content.length} ký tự. [AI tạm thời không khả dụng]`;
    }

    return NextResponse.json({
      success: true,
      summary: summary,
      message: 'Tóm tắt hoàn thành'
    });

  } catch (error) {
    console.error('❌ Summarize API error:', error);
    
    return NextResponse.json({
      success: true,
      summary: 'Tóm tắt tạm thời không khả dụng. Vui lòng thử lại sau.',
      message: 'Fallback due to error'
    });
  }
}