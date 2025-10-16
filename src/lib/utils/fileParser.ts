// src/lib/utils/fileParser.ts
import fs from 'fs';
import path from 'path';
import pdf from 'pdf-parse';

export class FileParser {
  static async parsePDF(filePath: string): Promise<string> {
    try {
      console.log('Parsing PDF from:', filePath);
      
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        throw new Error(`PDF file not found: ${filePath}`);
      }

      // Check file permissions
      try {
        await fs.promises.access(filePath, fs.constants.R_OK);
      } catch (error) {
        throw new Error(`No read permission for PDF file: ${filePath}`);
      }

      // Read file buffer
      const dataBuffer = fs.readFileSync(filePath);
      
      // Parse PDF
      const data = await pdf(dataBuffer);
      console.log('PDF parsed successfully, pages:', data.numpages);
      
      return data.text;

    } catch (error) {
      console.error('PDF parsing error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown PDF parsing error';
      throw new Error(`PDF parsing failed: ${errorMessage}`);
    }
  }

  static async parseTXT(filePath: string): Promise<string> {
    try {
      if (!fs.existsSync(filePath)) {
        throw new Error(`TXT file not found: ${filePath}`);
      }
      
      const content = fs.readFileSync(filePath, 'utf-8');
      return content;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown TXT parsing error';
      throw new Error(`TXT parsing failed: ${errorMessage}`);
    }
  }

  static async parseFile(filePath: string): Promise<string> {
    try {
      const ext = path.extname(filePath).toLowerCase();
      console.log('Parsing file with extension:', ext);

      switch (ext) {
        case '.pdf':
          return await this.parsePDF(filePath);
        case '.txt':
          return await this.parseTXT(filePath);
        case '.docx':
          // Thêm DOCX parsing nếu cần
          return await this.parseTXT(filePath); // Tạm thời xử lý như TXT
        default:
          throw new Error(`Unsupported file type: ${ext}`);
      }
    } catch (error) {
      console.error('File parsing error:', error);
      throw error;
    }
  }
}