import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

export interface Chunk {
  content: string;
  metadata: {
    chunkId: string;
    startIndex: number;
    endIndex: number;
    page?: number;
  };
}

export class DocumentChunker {
  private splitter: RecursiveCharacterTextSplitter;

  constructor() {
    this.splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000, // Kích thước mỗi chunk (ký tự)
      chunkOverlap: 200, // Độ chồng lấp giữa các chunks
      separators: ["\n\n", "\n", ". ", "! ", "? ", " ", ""], // Ưu tiên tách theo paragraph
    });
  }

  async splitDocument(content: string, metadata?: any): Promise<Chunk[]> {
    const documents = await this.splitter.createDocuments(
      [content],
      [metadata || {}],
      {
        chunkHeader: `DOCUMENT: ${metadata?.filename || 'Unknown'}\n\n`,
        appendChunkOverlapHeader: true,
      }
    );

    return documents.map((doc, index) => ({
      content: doc.pageContent,
      metadata: {
        chunkId: `chunk_${index}_${Date.now()}`,
        startIndex: index * 800, // Ước lượng vị trí
        endIndex: (index + 1) * 800,
        ...doc.metadata,
      },
    }));
  }

  // Phương thức chia nhỏ theo cấu trúc (paragraph, sentence)
  async splitByParagraphs(content: string): Promise<Chunk[]> {
    const paragraphs = content.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    
    return paragraphs.map((paragraph, index) => ({
      content: paragraph.trim(),
      metadata: {
        chunkId: `para_${index}_${Date.now()}`,
        startIndex: index,
        endIndex: index + 1,
      },
    }));
  }
}