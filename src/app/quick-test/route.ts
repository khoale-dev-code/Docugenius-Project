// src/app/api/quick-test/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ollamaService } from '@/lib/services/ollamaService';

export async function GET(request: NextRequest) {
  try {
    console.log('🚀 Quick testing Ollama...');
    
    const startTime = Date.now();
    const testResult = await ollamaService.quickTest();
    const endTime = Date.now();
    
    return NextResponse.json({
      success: testResult,
      responseTime: `${endTime - startTime}ms`,
      message: testResult ? 'Ollama is working fast! 🚀' : 'Ollama test failed',
      model: process.env.OLLAMA_MODEL || 'phi3:mini',
      recommendation: testResult ? 
        'System is ready for use!' : 
        'Try: ollama pull phi3:mini'
    });

  } catch (error) {
    console.error('❌ Quick test failed:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Quick test failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      solution: 'Run: ollama pull phi3:mini then ollama serve'
    }, { status: 500 });
  }
}