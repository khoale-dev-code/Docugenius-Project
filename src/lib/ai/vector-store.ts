import { Chroma } from "@langchain/community/vectorstores/chroma";
import { createEmbeddings } from "./llm-setup";
import { Document } from "@langchain/core/documents";
import { MemoryVectorStore } from "langchain/vectorstores/memory";

export class VectorStoreManager {
  private vectorStore: Chroma | MemoryVectorStore | null = null;
  private collectionName: string = "docugenius_docs";
  private isInitialized: boolean = false;
  private useMemoryStore: boolean = true; // Sử dụng memory store thay vì ChromaDB

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const embeddings = createEmbeddings();
      
      if (!this.useMemoryStore) {
        // Thử kết nối ChromaDB
        this.vectorStore = await Chroma.fromExistingCollection(embeddings, {
          collectionName: this.collectionName,
          url: "http://localhost:8000",
        });
      } else {
        // Sử dụng MemoryVectorStore (không cần Docker)
        this.vectorStore = new MemoryVectorStore(embeddings);
        console.log("Using in-memory vector store (no Docker required)");
      }
      
      this.isInitialized = true;
      console.log("Vector store initialized successfully");
    } catch (error) {
      console.log("Falling back to in-memory vector store...");
      
      // Fallback to memory store
      const embeddings = createEmbeddings();
      this.vectorStore = new MemoryVectorStore(embeddings);
      this.isInitialized = true;
      this.useMemoryStore = true;
    }
  }

  async addDocuments(chunks: { content: string; metadata: any }[]): Promise<void> {
    if (!this.vectorStore) {
      await this.initialize();
    }

    const documents = chunks.map(chunk => 
      new Document({
        pageContent: chunk.content,
        metadata: chunk.metadata,
      })
    );

    if (this.useMemoryStore && this.vectorStore instanceof MemoryVectorStore) {
      await this.vectorStore.addDocuments(documents);
    } else if (this.vectorStore instanceof Chroma) {
      await this.vectorStore.addDocuments(documents);
    }
    
    console.log(`Added ${documents.length} chunks to vector store`);
  }

  async similaritySearch(query: string, k: number = 4) {
    if (!this.vectorStore) {
      await this.initialize();
    }

    return await this.vectorStore!.similaritySearch(query, k);
  }

  async clearCollection(): Promise<void> {
    if (!this.vectorStore) {
      await this.initialize();
    }

    // Với memory store, chỉ cần tạo mới
    if (this.useMemoryStore) {
      const embeddings = createEmbeddings();
      this.vectorStore = new MemoryVectorStore(embeddings);
    }
  }
}

// Singleton instance
export const vectorStoreManager = new VectorStoreManager();