    // src/app/api/test-connection/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const testUrls = [
    'http://localhost:11434/api/tags',
    'http://127.0.0.1:11434/api/tags',
    'http://[::1]:11434/api/tags'
  ];

  const results = [];

  for (const url of testUrls) {
    try {
      console.log(`🔗 Testing connection to: ${url}`);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        results.push({
          url,
          status: '✅ SUCCESS',
          models: data.models?.map((m: any) => m.name) || []
        });
      } else {
        results.push({
          url,
          status: `❌ FAILED (${response.status})`,
          error: `HTTP ${response.status}`
        });
      }
    } catch (error) {
      results.push({
        url,
        status: '❌ ERROR',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  const successResults = results.filter(r => r.status.includes('SUCCESS'));
  
  return NextResponse.json({
    success: successResults.length > 0,
    message: successResults.length > 0 ? 'Connection successful' : 'All connections failed',
    results: results,
    recommendedUrl: successResults.length > 0 ? successResults[0].url : 'http://127.0.0.1:11434/api',
    nextSteps: successResults.length > 0 ? 
      `Use this URL: ${successResults[0].url}` : 
      'Check if Ollama is running: ollama serve'
  });
}