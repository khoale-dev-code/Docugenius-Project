 import { createLLM, testOllamaConnection } from "./llm-setup";
import { vectorStoreManager } from "./vector-store";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { 
  RunnableSequence, 
  RunnablePassthrough,
  RunnableLambda 
} from "@langchain/core/runnables";
import { PromptTemplate } from "@langchain/core/prompts";
import { Document } from "@langchain/core/documents";

export class RAGChain {
  private llm: any;
  private isInitialized: boolean = false;
  private currentDocument: string = '';

  constructor() {
    this.llm = createLLM();
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    // Kiểm tra kết nối Ollama
    const isConnected = await testOllamaConnection();
    if (!isConnected) {
      throw new Error('Ollama is not running. Please start Ollama first with: ollama serve');
    }

    // Sử dụng createLLM trực tiếp
    this.llm = createLLM();
    await vectorStoreManager.initialize();
    this.isInitialized = true;
    
    console.log("RAG Chain initialized successfully");
  }

  // Prompt template cho summarization
  private getSummaryPrompt(): PromptTemplate {
    return PromptTemplate.fromTemplate(`
Bạn là một trợ lý AI chuyên nghiệp. Hãy tóm tắt văn bản sau đây một cách ngắn gọn, súc tích nhưng vẫn đầy đủ thông tin quan trọng.

VĂN BẢN:
{context}

YÊU CẦU:
- Tóm tắt trong khoảng 200-300 từ
- Giữ lại các thông tin quan trọng, số liệu, kết luận chính
- Sử dụng ngôn ngữ tiếng Việt rõ ràng, mạch lạc
- Có thể sử dụng bullet points nếu phù hợp
- Tập trung vào các ý chính và kết luận quan trọng

BẢN TÓM TẮT:
`);
  }

  // Prompt template cho Q&A
  private getQAPrompt(): PromptTemplate {
    return PromptTemplate.fromTemplate(`
Bạn là một trợ lý AI thông minh. Dựa trên ngữ cảnh được cung cấp, hãy trả lời câu hỏi của người dùng một cách chính xác và hữu ích.

NGỮ CẢNH:
{context}

CÂU HỎI:
{question}

HƯỚNG DẪN:
- Chỉ trả lời dựa trên thông tin trong ngữ cảnh được cung cấp
- Nếu không có thông tin, hãy nói rõ "Tôi không tìm thấy thông tin này trong tài liệu"
- Trả lời chi tiết nhưng tập trung vào câu hỏi
- Sử dụng ngôn ngữ tiếng Việt tự nhiên, dễ hiểu
- Nếu cần, có thể đưa ra giải thích bổ sung
- Giữ câu trả lời trong phạm vi 100-200 từ

CÂU TRẢ LỜI:
`);
  }

  // Tạo summarization chain
  async createSummaryChain(): Promise<RunnableSequence> {
    await this.initialize();

    const prompt = this.getSummaryPrompt();
    
    return RunnableSequence.from([
      {
        context: (input: { chunks: any[] }) => 
          input.chunks.map((chunk: any) => chunk.pageContent).join("\n\n")
      },
      prompt,
      this.llm,
      new StringOutputParser()
    ]);
  }

  // Tạo Q&A chain
  async createQAChain(): Promise<any> {
    await this.initialize();

    const prompt = this.getQAPrompt();

    const chain = RunnableSequence.from([
      {
        context: async (input: { question: string }) => {
          try {
            const relevantDocs = await vectorStoreManager.similaritySearch(input.question, 4);
            return relevantDocs.map(doc => doc.pageContent).join("\n\n");
          } catch (error) {
            console.error("Error retrieving context:", error);
            return "Không tìm thấy thông tin liên quan trong tài liệu.";
          }
        },
        question: (input: { question: string }) => input.question
      },
      prompt,
      this.llm,
      new StringOutputParser()
    ]);

    return chain;
  }

  // Phương thức tóm tắt văn bản
  async summarizeDocument(chunks: any[]): Promise<string> {
    try {
      await this.initialize();
      
      if (!chunks || chunks.length === 0) {
        return "Không có nội dung để tóm tắt.";
      }

      const summaryChain = await this.createSummaryChain();
      const result = await summaryChain.invoke({ chunks });
      
      this.currentDocument = chunks.map(chunk => chunk.pageContent).join("\n\n");
      
      return result;
    } catch (error) {
      console.error("Summarization error:", error);
      return "Xin lỗi, tôi không thể tóm tắt tài liệu này ngay lúc này. " + (error as Error).message;
    }
  }

  // Phương thức trả lời câu hỏi
  async answerQuestion(question: string): Promise<string> {
    try {
      await this.initialize();
      
      if (!question || question.trim().length === 0) {
        return "Xin hãy đặt câu hỏi cụ thể về tài liệu.";
      }

      const qaChain = await this.createQAChain();
      const result = await qaChain.invoke({ question });
      
      return result;
    } catch (error) {
      console.error("Q&A error:", error);
      return `Xin lỗi, tôi đang gặp sự cố kỹ thuật. Vui lòng thử lại sau hoặc kiểm tra kết nối Ollama.`;
    }
  }

  // Kiểm tra trạng thái hệ thống
  async getSystemStatus(): Promise<{
    ollama: boolean;
    vectorStore: boolean;
    models: string[];
    message: string;
  }> {
    try {
      const ollamaStatus = await testOllamaConnection();
      const vectorStoreStatus = true; // Memory store luôn available
      const models = await this.getAvailableModels();
      
      let message = "Hệ thống đã sẵn sàng!";
      if (!ollamaStatus) {
        message = "Ollama chưa chạy. Hãy chạy: ollama serve";
      } else if (models.length === 0) {
        message = "Chưa có model nào. Hãy tải model: ollama pull phi3:mini";
      }
      
      return {
        ollama: ollamaStatus,
        vectorStore: vectorStoreStatus,
        models,
        message
      };
    } catch (error) {
      return {
        ollama: false,
        vectorStore: false,
        models: [],
        message: "Lỗi kiểm tra hệ thống: " + (error as Error).message
      };
    }
  }

  private async getAvailableModels(): Promise<string[]> {
    try {
      const response = await fetch('http://localhost:11435/api/tags');
      if (!response.ok) return [];
      const data = await response.json();
      return data.models?.map((model: any) => model.name) || [];
    } catch (error) {
      return [];
    }
  }
}

// Singleton instance
export const ragChain = new RAGChain();