import { ragChain } from './rag-chain';
import { DocumentChunker } from './text-splitter';
import { vectorStoreManager } from './vector-store';

export async function testRAGPipeline() {
  try {
    console.log('Testing RAG Pipeline...');
    
    // Test document
    const testContent = `
      Artificial intelligence (AI) is intelligence demonstrated by machines, as opposed to natural intelligence displayed by animals including humans. 
      Leading AI textbooks define the field as the study of intelligent agents: any system that perceives its environment and takes actions that maximize its chance of achieving its goals.
      AI applications include advanced web search engines, recommendation systems, understanding human speech, self-driving cars, automated decision-making, and competing at the highest level in strategic game systems.
    `;

    // Test chunking
    const chunker = new DocumentChunker();
    const chunks = await chunker.splitDocument(testContent, { filename: 'test.pdf' });
    console.log(`Created ${chunks.length} chunks`);

    // Test vector store
    await vectorStoreManager.addDocuments(chunks);
    console.log('Documents added to vector store');

    // Test similarity search
    const results = await vectorStoreManager.similaritySearch('what is AI?', 2);
    console.log('Similarity search results:', results.length);

    // Test summarization
    const summary = await ragChain.summarizeDocument(chunks);
    console.log('Summary:', summary);

    // Test Q&A
    const answer = await ragChain.answerQuestion('What are some AI applications?');
    console.log('Q&A Answer:', answer);

    console.log('✅ RAG Pipeline test completed successfully!');
    
  } catch (error) {
    console.error('❌ RAG Pipeline test failed:', error);
  }
}