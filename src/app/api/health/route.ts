// src/app/api/health/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ollamaService } from '@/lib/services/ollamaService';

export async function GET(request: NextRequest) {
  const testResult = await ollamaService.quickTest();
  
  return NextResponse.json({
    status: testResult.success ? 'healthy' : 'unhealthy',
    responseTime: `${testResult.time}ms`,
    model: process.env.OLLAMA_MODEL || 'phi3:mini',
    performance: testResult.time < 5000 ? 'good' : 
                testResult.time < 10000 ? 'slow' : 'very_slow',
    recommendation: testResult.time > 10000 ? 
      'Consider using a faster model or optimizing prompts' : 
      'System is responsive'
  });
}