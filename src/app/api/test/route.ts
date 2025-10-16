import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    message: 'API is working!',
    timestamp: new Date().toISOString(),
    endpoints: {
      upload: '/api/upload',
      process: '/api/process', 
      summarize: '/api/summarize',
      chat: '/api/chat'
    }
  });
}