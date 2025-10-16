// src/lib/services/ollamaService.ts
interface OllamaGenerateRequest {
  model: string;
  prompt: string;
  stream?: boolean;
  options?: {
    temperature?: number;
    top_p?: number;
    num_predict?: number;
  };
}

interface OllamaGenerateResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
}

export class OllamaService {
  private baseUrl: string;
  private defaultModel: string;

  constructor() {
    this.baseUrl = 'http://127.0.0.1:11434/api';
    this.defaultModel = process.env.OLLAMA_MODEL || 'phi3:mini';
  }

  private async fetchWithTimeout(url: string, options: RequestInit, timeout: number = 30000): Promise<Response> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      clearTimeout(id);
      return response;
    } catch (error) {
      clearTimeout(id);
      throw error;
    }
  }

  // SUMMARY: Timeout ngắn hơn (45s)
  async generateSummary(content: string, filename: string): Promise<string> {
    const limitedContent = content.length > 1200 ? content.substring(0, 1200) + '...' : content;
    
    const prompt = `Tóm tắt TIẾNG VIỆT (80 từ):

Tài liệu: ${filename}

Nội dung:
${limitedContent}

Tóm tắt 2-3 ý chính:`;

    try {
      const requestBody: OllamaGenerateRequest = {
        model: this.defaultModel,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          num_predict: 150, // Rất ngắn
        }
      };

      console.log('📝 Summarizing...');
      
      const response = await this.fetchWithTimeout(
        `${this.baseUrl}/generate`, 
        {
          method: 'POST',
          body: JSON.stringify(requestBody),
        },
        45000 // 45s cho summary
      );

      if (!response.ok) {
        throw new Error(`Summary failed: ${response.status}`);
      }

      const data: OllamaGenerateResponse = await response.json();
      console.log('✅ Summary completed');
      return data.response;

    } catch (error) {
      console.error('❌ Summary failed, using fallback');
      return this.createFallbackSummary(content, filename);
    }
  }

  // CHAT: Timeout rất ngắn (25s) và prompt tối ưu
  async chatWithDocument(question: string, documentContent: string): Promise<string> {
    // RÚT GỌN cực mạnh
    const limitedContent = documentContent.length > 600 ? documentContent.substring(0, 600) + '...' : documentContent;
    
    const prompt = `Hỏi: ${question}

Tài liệu tham khảo:
${limitedContent}

Trả lời ngắn TIẾNG VIỆT (tối đa 50 từ):`;

    try {
      const requestBody: OllamaGenerateRequest = {
        model: this.defaultModel,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 80, // Rất ngắn
        }
      };

      console.log('💬 Chatting...');
      
      const response = await this.fetchWithTimeout(
        `${this.baseUrl}/generate`, 
        {
          method: 'POST',
          body: JSON.stringify(requestBody),
        },
        25000 // CHỈ 25s cho chat!
      );

      if (!response.ok) {
        throw new Error(`Chat failed: ${response.status}`);
      }

      const data: OllamaGenerateResponse = await response.json();
      console.log('✅ Chat completed');
      return data.response;

    } catch (error) {
      console.error('❌ Chat failed, using fallback');
      return this.createFallbackChat(question);
    }
  }

  private createFallbackSummary(content: string, filename: string): string {
    const words = content.split(/\s+/);
    const first100Words = words.slice(0, 100).join(' ');
    
    return `Tóm tắt "${filename}": ${first100Words}... [Tự động]`;
  }

  private createFallbackChat(question: string): string {
    const quickResponses = [
      "Tôi cần thêm thời gian để phân tích tài liệu. Vui lòng thử lại câu hỏi ngắn hơn.",
      "Câu hỏi của bạn đang được xử lý. Để có trải nghiệm tốt hơn, hãy hỏi câu ngắn gọn.",
      "Tài liệu khá dài nên cần thời gian xử lý. Bạn có thể hỏi về một phần cụ thể không?",
      "Hệ thống đang bận. Vui lòng thử câu hỏi khác ngắn hơn."
    ];
    
    return quickResponses[Math.floor(Math.random() * quickResponses.length)];
  }

  // Test cực nhanh
  async quickTest(): Promise<{success: boolean; time: number}> {
    const startTime = Date.now();
    
    try {
      const requestBody: OllamaGenerateRequest = {
        model: this.defaultModel,
        prompt: "Trả lời 'OK'",
        stream: false,
        options: {
          num_predict: 5,
        }
      };

      const response = await this.fetchWithTimeout(
        `${this.baseUrl}/generate`, 
        {
          method: 'POST',
          body: JSON.stringify(requestBody),
        },
        10000 // 10s
      );

      const data = await response.json();
      const endTime = Date.now();
      
      return {
        success: true,
        time: endTime - startTime
      };

    } catch (error) {
      const endTime = Date.now();
      return {
        success: false,
        time: endTime - startTime
      };
    }
  }
}

export const ollamaService = new OllamaService();