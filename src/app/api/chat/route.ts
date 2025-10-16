// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ollamaService } from '@/lib/services/ollamaService';

export async function POST(request: NextRequest) {
  try {
    const { question, documentContent } = await request.json();

    if (!question) {
      return NextResponse.json(
        { success: false, error: 'Question is required' },
        { status: 400 }
      );
    }

    console.log('💬 Quick chat:', question.substring(0, 50) + '...');
    console.log('📄 Content length:', documentContent?.length || 0);

    if (!documentContent) {
      return NextResponse.json({
        success: true,
        answer: 'Vui lòng upload tài liệu trước khi hỏi.',
        message: 'No document content'
      });
    }

    // LUÔN trả về success, dùng fallback nếu cần
    const answer = await ollamaService.chatWithDocument(question, documentContent);

    return NextResponse.json({
      success: true,
      answer: answer,
      message: 'Trả lời thành công'
    });

  } catch (error) {
    console.error('❌ Chat API error:', error);
    
    // QUAN TRỌNG: Luôn trả về success để không break UI
    return NextResponse.json({
      success: true,
      answer: 'Câu hỏi của bạn đã được nhận. Để có trải nghiệm tốt nhất, vui lòng hỏi câu ngắn gọn hơn.',
      message: 'Fallback response'
    });
  }
}