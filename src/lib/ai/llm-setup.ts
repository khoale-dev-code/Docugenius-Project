import { ChatOllama } from "@langchain/community/chat_models/ollama";
import { OllamaEmbeddings } from "@langchain/community/embeddings/ollama";

// Khởi tạo LLM với Ollama - SỬA PORT THÀNH 11435
export const createLLM = () => {
  return new ChatOllama({
    baseUrl: "http://localhost:11435", // ← PORT MỚI
    model: "phi3:mini",
    temperature: 0.1,
    numPredict: 2048,
    topK: 40,
    topP: 0.9,
  });
};

// Khởi tạo Embeddings model - SỬA PORT THÀNH 11435
export const createEmbeddings = () => {
  return new OllamaEmbeddings({
    baseUrl: "http://localhost:11435", // ← PORT MỚI
    model: "nomic-embed-text",
    maxConcurrency: 5,
    maxRetries: 3,
  });
};

// Kiểm tra kết nối Ollama - SỬA PORT THÀNH 11435
export const testOllamaConnection = async (): Promise<boolean> => {
  try {
    const response = await fetch('http://localhost:11435/api/tags'); // ← PORT MỚI
    return response.ok;
  } catch (error) {
    console.error('Ollama connection failed:', error);
    return false;
  }
};

// Kiểm tra model có sẵn - SỬA PORT THÀNH 11435
export const checkModelAvailability = async (): Promise<string[]> => {
  try {
    const response = await fetch('http://localhost:11435/api/tags'); // ← PORT MỚI
    const data = await response.json();
    return data.models?.map((model: any) => model.name) || [];
  } catch (error) {
    console.error('Failed to check model availability:', error);
    return [];
  }
};