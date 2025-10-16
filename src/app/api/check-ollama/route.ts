// src/app/api/check-ollama/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Test kết nối cơ bản đến Ollama
    const response = await fetch('http://localhost:11434/api/tags', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Ollama responded with status: ${response.status}`);
    }

    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      message: 'Ollama is accessible from Next.js',
      models: data.models || [],
      status: 'connected'
    });

  } catch (error) {
    console.error('❌ Ollama connection test failed:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Cannot reach Ollama from Next.js',
      details: error instanceof Error ? error.message : 'Unknown error',
      possibleIssues: [
        'Ollama không chạy',
        'Firewall chặn kết nối',
        'Ollama chạy trên port khác',
        'CORS issues'
      ],
      solution: 'Chạy: ollama serve và đảm bảo không có firewall chặn'
    }, { status: 500 });
  }
}