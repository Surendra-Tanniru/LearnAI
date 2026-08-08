import { ArchitectureTopic } from '../types';

export const ARCHITECTURE_TOPICS: ArchitectureTopic[] = [
  {
    id: 'rag-pipeline',
    title: 'Retrieval-Augmented Generation (RAG)',
    subtitle: 'Connecting LLMs to Private Knowledge Bases via Vector Search',
    category: 'Information Retrieval & GenAI',
    badge: 'Popular Core Pattern',
    readTime: '6 min read',
    summary: 'RAG dynamically pulls ground-truth documents from a vector index to inject relevant context into the LLM prompt, overcoming context size limits and hallucination.',
    conceptMarkdown: {
      overview: `Retrieval-Augmented Generation (RAG) is the definitive architectural pattern that connects Large Language Models (LLMs) to external, authoritative knowledge bases at runtime.

Instead of relying solely on parametric memory (static weights frozen during model training), RAG fetches non-parametric memory (live, proprietary documents matching the semantic intent of the query) before generating a response.

### Core Architectural Lifecycle:
1. **Document Ingestion & Chunking:** Parsing raw documents into semantically meaningful blocks (e.g., 512 tokens with 10% overlap).
2. **Dense Vector Embedding:** Projecting text chunks into high-dimensional latent coordinate space (e.g., 1536 dimensions) using specialized embedding models.
3. **ANN Vector Retrieval:** Indexing vectors in an Approximate Nearest Neighbors (ANN) index (HNSW / IVF) to calculate Cosine Similarity scores against incoming user queries in sub-50ms latency.
4. **Contextual Prompt Assembly:** Structuring an augmented prompt where retrieved chunks are injected as explicit ground-truth system context.
5. **Grounded Generation:** Passing the augmented context to an LLM to generate verifiable responses complete with exact citations.`,
      analogy: `Imagine taking an open-book final exam:
• **Standard LLM (Closed-Book):** Answering complex medical or legal questions purely from memory. If you forget a specific clause or compound ratio, you might guess or state incorrect facts with complete confidence (Hallucination).
• **RAG Architecture (Open-Book):** An expert research assistant sits next to you. When a question is asked, the assistant skims 50,000 reference manuals in under 50 milliseconds, photocopies the top 3 most relevant paragraphs, and hands them to you right before you write down your answer.`,
      mathFormula: {
        title: 'Cosine Similarity Measure',
        formula: 'CosineSimilarity(A, B) = \\frac{A \\cdot B}{\\|A\\| \\|B\\|} = \\frac{\\sum_{i=1}^{n} A_i B_i}{\\sqrt{\\sum_{i=1}^{n} A_i^2} \\sqrt{\\sum_{i=1}^{n} B_i^2}}',
        variables: [
          { symbol: 'A, B', meaning: 'High-dimensional vector embeddings of user query and document chunk' },
          { symbol: 'A · B', meaning: 'Dot product measuring directional alignment in vector space' },
          { symbol: '||A|| ||B||', meaning: 'Euclidean norm product normalizing vectors to unit length' }
        ]
      },
      keyTakeaways: [
        'Eliminates model hallucinations by grounding outputs strictly in verifiable enterprise documents.',
        'Enables real-time knowledge updates without costly, time-consuming model re-training or fine-tuning.',
        'Requires proper chunking strategy (e.g. 512 tokens with 50-token overlap) to prevent semantic dilution.',
        'Hybrid search combining Dense Vector search with Sparse BM25 keyword matching yields maximum recall.'
      ],
      pitfallsAndMitigations: [
        {
          pitfall: '1. Semantic Fragmentation & Lost Context (Hallucinations from Poor Chunks)',
          impact: 'Chopping documents arbitrarily mid-sentence or mid-paragraph breaks key logical relationships, causing the vector search to miss critical context or retrieve misleading sub-fragments.',
          mitigation: 'Implement Parent-Child (Sentence Window) Chunking where small chunks are indexed for vector search, but larger surrounding parent blocks are retrieved and fed to the LLM. Add Cross-Encoder Re-Ranking (e.g., Cohere Rerank) to filter false positives.'
        },
        {
          pitfall: '2. Stale Data & Cache Invalidation Lag',
          impact: 'When underlying enterprise documents or permission rights change, vector databases can serve outdated document chunks, causing security compliance breaches or outdated answers.',
          mitigation: 'Attach document version, modified timestamps, and Access Control List (ACL) tags to vector metadata. Perform real-time metadata filtering at search time and implement event-driven CDC (Change Data Capture) pipelines for immediate index updates.'
        },
        {
          pitfall: '3. Context Window Bloat & "Lost in the Middle"',
          impact: 'Passing dozens of retrieved chunks floods the LLM context window, increasing compute latency and costs while causing the model to ignore key details hidden in the middle of long prompts.',
          mitigation: 'Enforce strict Top-K limits (e.g., K=3 to 5), use Maximum Marginal Relevance (MMR) for diversity, and re-order retrieved chunks so the most relevant documents appear at the absolute beginning and end of the prompt.'
        }
      ]
    },
    parameters: [
      { id: 'chunkSize', label: 'Chunk Size (Tokens)', value: 512, min: 128, max: 2048, step: 128, unit: 'tokens', description: 'Splits raw documents into semantic blocks' },
      { id: 'topK', label: 'Top-K Documents', value: 3, min: 1, max: 10, step: 1, unit: 'docs', description: 'Number of relevant chunks passed into context' },
      { id: 'similarityThreshold', label: 'Similarity Score Cutoff', value: 0.78, min: 0.50, max: 0.95, step: 0.01, description: 'Minimum cosine similarity score required' },
      { id: 'temperature', label: 'LLM Temperature', value: 0.2, min: 0.0, max: 1.0, step: 0.1, description: 'Randomness level during answer generation' }
    ],
    pipelineSteps: [
      {
        id: 'step-1',
        name: 'User Prompt Input',
        category: 'input',
        description: 'Raw query received from user frontend client.',
        iconName: 'MessageSquare',
        inputPayload: '{"query": "How do I configure OAuth in AI Studio applets?"}',
        outputPayload: '{"query_str": "How do I configure OAuth in AI Studio applets?", "user_id": "usr_9812"}',
        latencyMs: 12
      },
      {
        id: 'step-2',
        name: 'Text Embedder',
        category: 'transform',
        description: 'Converts text string into a 1536-dimensional dense vector representation.',
        iconName: 'Cpu',
        inputPayload: '{"text": "How do I configure OAuth in AI Studio applets?"}',
        outputPayload: '{"embedding_vector": [-0.0142, 0.0891, 0.0315, ..., -0.0512], "dim": 1536, "model": "text-embedding-004"}',
        formula: 'v = \\text{Embed}(q)',
        latencyMs: 48
      },
      {
        id: 'step-3',
        name: 'Vector Index Search',
        category: 'database',
        description: 'Performs Approximate Nearest Neighbor (ANN) search via HNSW index.',
        iconName: 'Database',
        inputPayload: '{"query_vector": "dim_1536", "top_k": 3, "score_cutoff": 0.78}',
        outputPayload: '{"retrieved_chunks": [{"id": "doc_102", "score": 0.892, "text": "OAuth setup requires setting userConfirmedInUI=false then true..."}, {"id": "doc_408", "score": 0.814, "text": "Applet ID and scope declarations are configured in set_up_oauth tool..."}]}',
        formula: '\\text{Score} = \\cos(\\theta) = \\frac{v_q \\cdot v_d}{\\|v_q\\| \\|v_d\\|}',
        latencyMs: 85
      },
      {
        id: 'step-4',
        name: 'Prompt Context Assembler',
        category: 'transform',
        description: 'Injects retrieved document chunks directly into system context window.',
        iconName: 'Layers',
        inputPayload: '{"retrieved_chunks": 2, "system_instruction": "Answer strictly using context."}',
        outputPayload: '{"final_prompt": "System: Use context below to answer.\\nContext: [doc_102: OAuth setup...][doc_408: Applet ID...]\\nQuestion: How do I configure OAuth in AI Studio applets?"}',
        latencyMs: 15
      },
      {
        id: 'step-5',
        name: 'LLM Inference Engine',
        category: 'model',
        description: 'Processes augmented prompt through transformer layers to generate answer tokens.',
        iconName: 'Sparkles',
        inputPayload: '{"prompt": "final_prompt", "model": "gemini-2.5-flash", "temperature": 0.2}',
        outputPayload: '{"generated_text": "To configure OAuth in AI Studio, first invoke the set_up_oauth tool with userConfirmedInUI set to false to present consent UI...", "tokens_used": 240}',
        formula: 'P(w_t | w_{<t}, \\text{Context}) = \\text{Softmax}(W_h h_t)',
        latencyMs: 340
      },
      {
        id: 'step-6',
        name: 'Response Payload Streamer',
        category: 'output',
        description: 'Formats response with markdown citations and streams back to client UI.',
        iconName: 'Send',
        inputPayload: '{"text": "generated_text", "citations": ["doc_102", "doc_408"]}',
        outputPayload: '{"status": 200, "response": "To configure OAuth in AI Studio...", "sources": [{"id": "doc_102", "title": "OAuth Skill Guide"}]}',
        latencyMs: 22
      }
    ],
    codeSnippets: [
      {
        language: 'python',
        code: `import os
import math
from typing import List, Dict
from google import genai
from google.genai import types

# Initialize Google GenAI client
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

# Step 1: Chunk Raw Document with Token Overlap
def chunk_document(text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
    words = text.split()
    chunks = []
    i = 0
    while i < len(words):
        chunk = " ".join(words[i : i + chunk_size])
        chunks.append(chunk)
        i += chunk_size - overlap
    return chunks

# Step 2: Vector Embedding Generator
def embed_text(text: str) -> List[float]:
    response = client.models.embed_content(
        model="text-embedding-004",
        contents=text
    )
    return response.embedding.values

# Step 3: Cosine Distance & Similarity Search
def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    dot_product = sum(a * b for a, b in zip(v1, v2))
    norm_v1 = math.sqrt(sum(a * a for a in v1))
    norm_v2 = math.sqrt(sum(b * b for b in v2))
    if norm_v1 == 0 or norm_v2 == 0:
        return 0.0
    return dot_product / (norm_v1 * norm_v2)

class SimpleVectorDB:
    def __init__(self):
        self.records: List[Dict] = []

    def insert(self, doc_id: str, text: str):
        vector = embed_text(text)
        self.records.append({"id": doc_id, "text": text, "vector": vector})

    def search(self, query_vector: List[float], top_k: int = 3) -> List[Dict]:
        results = []
        for rec in self.records:
            score = cosine_similarity(query_vector, rec["vector"])
            results.append({**rec, "score": score})
        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:top_k]

# Step 4: Complete RAG Pipeline Orchestrator
def run_production_rag(user_query: str, raw_documents: List[str], top_k: int = 3) -> str:
    # 1. Index Documents
    vector_db = SimpleVectorDB()
    for doc_idx, doc in enumerate(raw_documents):
        chunks = chunk_document(doc, chunk_size=100, overlap=15)
        for chunk_idx, chunk in enumerate(chunks):
            vector_db.insert(f"doc_{doc_idx}_c{chunk_idx}", chunk)

    # 2. Embed Query & Search Index
    query_vector = embed_text(user_query)
    retrieved_chunks = vector_db.search(query_vector, top_k=top_k)

    # 3. Contextual Prompt Assembly
    context_str = "\\n\\n".join([f"Source [{r['id']} | Score: {r['score']:.2f}]: {r['text']}" for r in retrieved_chunks])
    augmented_prompt = f"""
System Instruction:
You are an authoritative AI Assistant. Answer the question using ONLY the ground-truth context below.
If the answer cannot be determined from the context, respond "Information not found in database."

Context Documents:
{context_str}

User Question: {user_query}
"""

    # 4. LLM Generation
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=augmented_prompt,
        config=types.GenerateContentConfig(temperature=0.1)
    )
    return response.text
`
      },
      {
        language: 'typescript',
        code: `import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function runRagPipeline(userQuery: string, topK: number = 3) {
  // 1. Embed query text
  const embedResult = await ai.models.embedContent({
    model: 'text-embedding-004',
    contents: userQuery
  });
  const queryVector = embedResult.embedding.values;

  // 2. Query Vector Index
  const matchedDocs = await vectorIndex.search({
    vector: queryVector,
    limit: topK,
    threshold: 0.78
  });

  // 3. Construct Augmented Prompt
  const contextText = matchedDocs.map((d, i) => \`[\${i+1}] \${d.content}\`).join('\\n');
  const fullPrompt = \`Context:\\n\${contextText}\\n\\nQuestion: \${userQuery}\`;

  // 4. Generate Content
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: fullPrompt,
    config: { temperature: 0.2 }
  });

  return {
    answer: response.text,
    sources: matchedDocs.map(d => d.id)
  };
}
`
      },
      {
        language: 'curl',
        code: `# 1. Generate Query Vector Embedding
curl "https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=$GEMINI_API_KEY" \\
  -H 'Content-Type: application/json' \\
  -d '{"model": "models/text-embedding-004", "content": {"parts":[{"text": "How do I configure OAuth in AI Studio applets?"}]}}'

# 2. Perform RAG Generation with Context
curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$GEMINI_API_KEY" \\
  -H 'Content-Type: application/json' \\
  -d '{
    "contents": [{
      "parts": [{
        "text": "Context: [doc_102: OAuth setup instructions...]\n\nQuestion: How do I configure OAuth?"
      }]
    }],
    "generationConfig": { "temperature": 0.2 }
  }'
`
      }
    ],
    quizQuestions: [
      {
        id: 'q1',
        question: 'What primary problem in standard LLM inference does RAG resolve?',
        options: [
          { id: 'a', text: 'Slow GPU compilation speeds during training', isCorrect: false, explanation: 'RAG is an inference-time retrieval strategy, not a training compilation optimizer.' },
          { id: 'b', text: 'Model hallucinations and reliance on stale training data', isCorrect: true, explanation: 'Correct! By retrieving fresh, verified context chunks at query time, RAG grounds outputs in reality.' },
          { id: 'c', text: 'Syntax errors in generated JSON objects', isCorrect: false, explanation: 'Structured output schemas solve JSON syntax issues, not RAG.' },
          { id: 'd', text: 'High disk latency during model checkpointing', isCorrect: false, explanation: 'Checkpointing relates to weight loading in training.' }
        ],
        explanation: 'RAG supplies external knowledge at runtime so the model does not have to hallucinate facts missing from its pre-training weights.'
      },
      {
        id: 'q2',
        question: 'Which mathematical distance measure is most commonly used for dense vector retrieval?',
        options: [
          { id: 'a', text: 'Euclidean Manhattan Distance (L1)', isCorrect: false, explanation: 'L1 distance measures orthogonal grid distance, which is inefficient for high-dimensional embeddings.' },
          { id: 'b', text: 'Cosine Similarity / Inner Product', isCorrect: true, explanation: 'Correct! Cosine similarity measures the angular orientation between normalized embedding vectors.' },
          { id: 'c', text: 'Hamming XOR Bitwise Distance', isCorrect: false, explanation: 'Hamming distance is used for binary codes, not floating-point embeddings.' },
          { id: 'd', text: 'Pearson Chi-Square Coefficient', isCorrect: false, explanation: 'Chi-Square is a statistical hypothesis test, not vector search.' }
        ],
        explanation: 'Cosine similarity focuses on direction rather than magnitude, ideal for high-dimensional dense embeddings.'
      },
      {
        id: 'q3',
        question: 'Why is document chunking necessary before embedding into a vector database?',
        options: [
          { id: 'a', text: 'Vectors cannot store text strings larger than 10 characters', isCorrect: false, explanation: 'Vectors store mathematical floats representing semantic concepts, not characters.' },
          { id: 'b', text: 'Embedding models have token context limits and dense retrieval is more precise on atomic concepts', isCorrect: true, explanation: 'Correct! Large documents dilute semantic focus. Small, coherent chunks (e.g. 512 tokens) yield sharper retrieval match.' },
          { id: 'c', text: 'To encrypt sensitive text data before database insertion', isCorrect: false, explanation: 'Chunking does not perform cryptographic encryption.' },
          { id: 'd', text: 'To allow standard relational SQL queries on string columns', isCorrect: false, explanation: 'Vector databases search high-dimensional indexes, not relational SQL strings.' }
        ],
        explanation: 'Focused chunks retain high semantic density, ensuring the embedding captures concise concepts without noise.'
      }
    ]
  },
  {
    id: 'transformer-attention',
    title: 'Transformer Scaled Dot-Product Attention',
    subtitle: 'The Mathematical Heart of Modern Language Models',
    category: 'Deep Learning & Neural Networks',
    badge: 'Foundational Theory',
    readTime: '8 min read',
    summary: 'Self-attention calculates pairwise relevance weights between all tokens in a sequence, allowing models to capture long-range contextual relationships dynamically.',
    conceptMarkdown: {
      overview: `The Scaled Dot-Product Attention mechanism is the defining innovation of the Transformer architecture (Vaswani et al., 2017).

Before Transformers, Recurrent Neural Networks (RNNs) processed sequences sequentially token-by-token, causing information bottlenecks over long distances. Self-attention enables parallel computation where every token directly attends to every other token in the sequence.`,
      analogy: `Think of a crowded networking party:
• **Query (Q):** A topic you are searching for (e.g., "Who knows vector search?").
• **Key (K):** A name tag worn by everyone in the room advertising their expertise.
• **Value (V):** The actual knowledge and advice each person holds.
You take your Query, dot-product it against every person\'s Key tag to compute a compatibility score (Softmax weight), and then gather a weighted average of their Values!`,
      mathFormula: {
        title: 'Scaled Dot-Product Attention Equation',
        formula: '\\text{Attention}(Q, K, V) = \\text{Softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right) V',
        variables: [
          { symbol: 'Q', meaning: 'Query matrix (projection of input tokens seeking context)' },
          { symbol: 'K', meaning: 'Key matrix (projection of input tokens advertising features)' },
          { symbol: 'V', meaning: 'Value matrix (projection holding actual semantic information)' },
          { symbol: 'sqrt(d_k)', meaning: 'Scaling factor preventing vanishing gradients during Softmax' }
        ]
      },
      keyTakeaways: [
        'Time complexity scales quadratically O(N²) with sequence length N, driving research into FlashAttention and sparse attention.',
        'Scaling by sqrt(d_k) prevents dot products from growing excessively large for high dimensions.',
        'Multi-Head Attention runs multiple Q, K, V projections in parallel to capture distinct relationships (e.g. grammar vs semantics).'
      ]
    },
    parameters: [
      { id: 'headCount', label: 'Attention Heads', value: 8, min: 1, max: 32, step: 1, description: 'Parallel attention subspaces' },
      { id: 'dModel', label: 'Hidden Dimension (d_model)', value: 512, min: 128, max: 4096, step: 128, description: 'Vector dimension size per token' },
      { id: 'seqLen', label: 'Sequence Length (N)', value: 128, min: 16, max: 2048, step: 16, description: 'Number of input tokens' }
    ],
    pipelineSteps: [
      {
        id: 'att-1',
        name: 'Token Embeddings & Positional Encoding',
        category: 'input',
        description: 'Maps input token IDs to dense vectors and adds sinusoidal sequence position signals.',
        iconName: 'Hash',
        inputPayload: '{"tokens": ["The", "bank", "river", "deposit"]}',
        outputPayload: '{"X_matrix": "shape (4, 512) with positional encodings added"}',
        latencyMs: 8
      },
      {
        id: 'att-2',
        name: 'Linear Q, K, V Projections',
        category: 'transform',
        description: 'Multiplies input matrix X by learned projection weights W_Q, W_K, W_V.',
        iconName: 'Sliders',
        inputPayload: '{"X": "(4, 512)", "W_q": "(512, 64)", "W_k": "(512, 64)", "W_v": "(512, 64)"}',
        outputPayload: '{"Q": "(4, 64)", "K": "(4, 64)", "V": "(4, 64)"}',
        formula: 'Q = X W_Q, \\quad K = X W_K, \\quad V = X W_V',
        latencyMs: 14
      },
      {
        id: 'att-3',
        name: 'Matrix Multiplication (Q × K^T)',
        category: 'transform',
        description: 'Computes unscaled similarity score matrix between every token pair.',
        iconName: 'Grid',
        inputPayload: '{"Q": "(4, 64)", "K_T": "(64, 4)"}',
        outputPayload: '{"Scores_raw": "[[12.4, 3.1, 8.9, 2.0], [3.1, 14.8, 11.2, 4.5], ...]", "shape": "(4, 4)"}',
        formula: 'S = Q K^T',
        latencyMs: 22
      },
      {
        id: 'att-4',
        name: 'Scaling & Softmax Normalization',
        category: 'transform',
        description: 'Divides matrix by sqrt(d_k) and applies Softmax across rows to get probability distributions.',
        iconName: 'Percent',
        inputPayload: '{"Scores": "shape (4, 4)", "d_k": 64}',
        outputPayload: '{"Attention_Weights": "[[0.72, 0.04, 0.21, 0.03], [0.03, 0.65, 0.28, 0.04], ...]", "sum_per_row": 1.0}',
        formula: 'A = \\text{Softmax}\\left(\\frac{S}{\\sqrt{d_k}}\\right)',
        latencyMs: 18
      },
      {
        id: 'att-5',
        name: 'Weighted Value Aggregation (A × V)',
        category: 'model',
        description: 'Multiplies attention probability matrix by Value matrix V to yield contextual representation.',
        iconName: 'Layers',
        inputPayload: '{"A": "(4, 4)", "V": "(4, 64)"}',
        outputPayload: '{"Context_Output": "shape (4, 64) with blended semantic features"}',
        formula: 'O = A V',
        latencyMs: 26
      },
      {
        id: 'att-6',
        name: 'Feed-Forward & Residual Connection',
        category: 'output',
        description: 'Adds skip connection (LayerNorm(X + O)) and passes through 2-layer MLP.',
        iconName: 'Zap',
        inputPayload: '{"Context_Output": "(4, 64)"}',
        outputPayload: '{"Final_Layer_State": "shape (4, 512) ready for next Transformer block"}',
        latencyMs: 32
      }
    ],
    codeSnippets: [
      {
        language: 'python',
        code: `import numpy as np

def scaled_dot_product_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> tuple:
    """
    Computes Scaled Dot-Product Attention.
    Q, K, V shapes: (seq_len, d_k)
    """
    d_k = K.shape[-1]
    
    # 1. MatMul Query & Key Transpose: (seq_len, seq_len)
    scores = np.matmul(Q, K.T) / np.sqrt(d_k)
    
    # 2. Softmax along last axis (row-wise normalized probabilities)
    exp_scores = np.exp(scores - np.max(scores, axis=-1, keepdims=True))
    attention_weights = exp_scores / np.sum(exp_scores, axis=-1, keepdims=True)
    
    # 3. Multiply by Value matrix: (seq_len, d_v)
    output = np.matmul(attention_weights, V)
    
    return output, attention_weights

# Example sequence with 4 tokens, d_k = 64
np.random.seed(42)
Q = np.random.randn(4, 64)
K = np.random.randn(4, 64)
V = np.random.randn(4, 64)

output, attn_weights = scaled_dot_product_attention(Q, K, V)
print("Output Shape:", output.shape)
print("Attention Matrix (Row Sums):", attn_weights.sum(axis=-1))
`
      },
      {
        language: 'typescript',
        code: `// Scaled Dot Product Attention in TypeScript
export function attention(Q: number[][], K: number[][], V: number[][]): { output: number[][]; weights: number[][] } {
  const seqLen = Q.length;
  const dK = K[0].length;
  const scale = Math.sqrt(dK);

  // 1. Q * K^T / sqrt(d_k)
  const scores: number[][] = Array.from({ length: seqLen }, () => Array(seqLen).fill(0));
  for (let i = 0; i < seqLen; i++) {
    for (let j = 0; j < seqLen; j++) {
      let dot = 0;
      for (let k = 0; k < dK; k++) {
        dot += Q[i][k] * K[j][k];
      }
      scores[i][j] = dot / scale;
    }
  }

  // 2. Softmax per row
  const weights: number[][] = Array.from({ length: seqLen }, () => Array(seqLen).fill(0));
  for (let i = 0; i < seqLen; i++) {
    const maxVal = Math.max(...scores[i]);
    const exps = scores[i].map(s => Math.exp(s - maxVal));
    const sumExps = exps.reduce((a, b) => a + b, 0);
    for (let j = 0; j < seqLen; j++) {
      weights[i][j] = exps[j] / sumExps;
    }
  }

  // 3. Weights * V
  const dV = V[0].length;
  const output: number[][] = Array.from({ length: seqLen }, () => Array(dV).fill(0));
  for (let i = 0; i < seqLen; i++) {
    for (let j = 0; j < dV; j++) {
      let val = 0;
      for (let k = 0; k < seqLen; k++) {
        val += weights[i][k] * V[k][j];
      }
      output[i][j] = val;
    }
  }

  return { output, weights };
}
`
      },
      {
        language: 'curl',
        code: `# Inspect Attention Layer Outputs via PyTorch / ONNX Inference Server endpoint
curl -X POST "http://localhost:8000/v1/models/transformer/attention_inspect" \\
  -H "Content-Type: application/json" \\
  -d '{
    "sequence": ["The", "bank", "river", "deposit"],
    "return_attention_matrix": true
  }'
`
      }
    ],
    quizQuestions: [
      {
        id: 'aq1',
        question: 'Why do we divide Q K^T by sqrt(d_k) before taking the Softmax?',
        options: [
          { id: 'a', text: 'To compress the matrix dimensions down to a single float', isCorrect: false, explanation: 'Matrix shapes remain (seq_len, seq_len).' },
          { id: 'b', text: 'To prevent large dot products from pushing Softmax into regions with extremely small gradients', isCorrect: true, explanation: 'Correct! Large dot-products cause Softmax outputs to saturate near 0 or 1, freezing backpropagation gradients.' },
          { id: 'c', text: 'To convert token embeddings into integer ASCII values', isCorrect: false, explanation: 'Embeddings remain floating-point vectors.' },
          { id: 'd', text: 'To encrypt key matrices against side-channel attacks', isCorrect: false, explanation: 'Scaling has no security or encryption function.' }
        ],
        explanation: 'For large d_k, dot products grow in magnitude, saturating Softmax gradients. Scaling by sqrt(d_k) stabilizes training.'
      },
      {
        id: 'aq2',
        question: 'What is the computational complexity of full self-attention regarding sequence length N?',
        options: [
          { id: 'a', text: 'O(N) - Linear', isCorrect: false, explanation: 'RNNs are linear in N, but full self-attention compares all token pairs.' },
          { id: 'b', text: 'O(N^2) - Quadratic', isCorrect: true, explanation: 'Correct! Computing the N x N attention weight matrix requires comparing every token against every other token.' },
          { id: 'c', text: 'O(log N) - Logarithmic', isCorrect: false, explanation: 'Attention is not a binary tree search.' },
          { id: 'd', text: 'O(1) - Constant', isCorrect: false, explanation: 'Token sequence size directly changes compute requirements.' }
        ],
        explanation: 'Evaluating pair interactions across N tokens yields an N x N score matrix, resulting in O(N^2) time and memory cost.'
      }
    ]
  },
  {
    id: 'ai-agent-loop',
    title: 'Autonomous AI Agent Execution Loop',
    subtitle: 'ReAct Pattern with Dynamic Tool-Calling & Environment Feedback',
    category: 'Agentic Architectures',
    badge: 'Advanced Pattern',
    readTime: '7 min read',
    summary: 'The ReAct (Reasoning + Acting) loop equips LLMs with external tools (code interpreters, web search, databases) in an iterative observation-thought-action cycle.',
    conceptMarkdown: {
      overview: `Autonomous AI Agents extend standard text generation by giving language models the capability to reason about complex goals, select structured external tools, evaluate execution feedback, and self-correct over multiple turns.

The ReAct pattern interleaves Thought, Action (Tool Call), and Observation until the final goal is fulfilled.`,
      analogy: `Imagine a master electrician repairing a home circuit:
1. **Thought:** "The kitchen lights are flickering. I should test the voltage at the main breaker."
2. **Action (Tool):** Uses multimeter tool on Breaker #4.
3. **Observation:** "Multimeter reads 0 Volts."
4. **Thought:** "The breaker is tripped. I should inspect for a short circuit before resetting."
5. **Final Answer:** Identifies loose ground wire and fixes the issue safely.`,
      mathFormula: {
        title: 'ReAct Loop State Transition',
        formula: 'S_{t+1} = \\text{Agent}(S_t, O_t) \\implies A_t = \\text{ExecuteTool}(A_t) \\implies O_{t+1}',
        variables: [
          { symbol: 'S_t', meaning: 'Agent thought state and execution memory at turn t' },
          { symbol: 'A_t', meaning: 'Structured function call name and parameter payload' },
          { symbol: 'O_t', meaning: 'Observation output returned from tool execution' }
        ]
      },
      keyTakeaways: [
        'Tool calls must be structured as strict JSON schemas for predictable backend execution.',
        'Maximum iteration guards (e.g. max_turns=10) prevent runaway loops and API cost spikes.',
        'Self-reflection and error recovery allow agents to try alternative tools if an initial call fails.'
      ]
    },
    parameters: [
      { id: 'maxTurns', label: 'Max Loop Turns', value: 5, min: 1, max: 15, step: 1, description: 'Loop termination guard' },
      { id: 'toolCount', label: 'Registered Tools', value: 4, min: 1, max: 10, step: 1, description: 'Available functions in schema' }
    ],
    pipelineSteps: [
      {
        id: 'ag-1',
        name: 'User Goal & Tool Schema Registration',
        category: 'input',
        description: 'Receives user goal and injects JSON Function Declarations into agent prompt.',
        iconName: 'Target',
        inputPayload: '{"goal": "Check weather in San Francisco and calculate 20% tip on $85 bill"}',
        outputPayload: '{"tools": ["get_weather(city)", "calculator(expr)"], "status": "initialized"}',
        latencyMs: 10
      },
      {
        id: 'ag-2',
        name: 'LLM Reasoning Step (Thought Generation)',
        category: 'model',
        description: 'Analyzes current state and decides whether to output final answer or invoke a tool.',
        iconName: 'Brain',
        inputPayload: '{"history": [], "goal": "Check SF weather & tip on $85"}',
        outputPayload: '{"thought": "I need to call get_weather for SF first.", "function_call": {"name": "get_weather", "args": {"city": "San Francisco"}}}',
        formula: 'P(\\text{Thought}, \\text{Action} | \\text{Goal}, \\text{Memory})',
        latencyMs: 290
      },
      {
        id: 'ag-3',
        name: 'Tool Execution Sandbox',
        category: 'transform',
        description: 'Safely invokes target backend API or code interpreter with provided arguments.',
        iconName: 'Wrench',
        inputPayload: '{"call": "get_weather", "args": {"city": "San Francisco"}}',
        outputPayload: '{"observation": "San Francisco: 64°F, Partly Cloudy, Humidity 72%"}',
        latencyMs: 140
      },
      {
        id: 'ag-4',
        name: 'Observation Injection & Memory Update',
        category: 'database',
        description: 'Appends tool result into execution memory and triggers next reasoning loop.',
        iconName: 'History',
        inputPayload: '{"observation": "SF: 64°F..."}',
        outputPayload: '{"memory_turn_1": "Thought -> Call get_weather -> Obs: 64°F"}',
        latencyMs: 12
      },
      {
        id: 'ag-5',
        name: 'Sub-Goal Reasoning (Turn 2)',
        category: 'model',
        description: 'Evaluates memory, notices weather is obtained, proceeds to calculate tip.',
        iconName: 'BrainCircuit',
        inputPayload: '{"memory": ["turn_1_complete"], "remaining_subgoal": "calculate 20% tip on $85"}',
        outputPayload: '{"thought": "Now I will use calculator for 85 * 0.20.", "function_call": {"name": "calculator", "args": {"expr": "85 * 0.20"}}}',
        latencyMs: 260
      },
      {
        id: 'ag-6',
        name: 'Goal Completion & Final Synthesis',
        category: 'output',
        description: 'All sub-goals satisfied; compiles human-readable response for user.',
        iconName: 'CheckCircle2',
        inputPayload: '{"obs_1": "SF 64°F", "obs_2": "$17.00"}',
        outputPayload: '{"final_response": "The current weather in San Francisco is 64°F (Partly Cloudy). A 20% tip on an $85 bill is $17.00 (Total: $102.00)."}\'',
        latencyMs: 180
      }
    ],
    codeSnippets: [
      {
        language: 'python',
        code: `import os
from google import genai
from google.genai import types

client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

# 1. Define executable Python tools
def get_weather(city: str) -> str:
    """Returns real-time weather string for given city."""
    return f"{city}: 64°F, Partly Cloudy"

def calculator(expression: str) -> str:
    """Evaluates mathematical expression safely."""
    try:
        return str(eval(expression, {"__builtins__": None}, {}))
    except Exception as e:
        return f"Error: {e}"

# 2. Register tools with client config
config = types.GenerateContentConfig(
    tools=[get_weather, calculator],
    temperature=0.1
)

# 3. Agent execution turn
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Check the weather in San Francisco and compute 20% tip on $85 bill.",
    config=config
)

# Check if model requested function calls
if response.function_calls:
    for call in response.function_calls:
        print(f"Agent requested tool: {call.name} with args {call.args}")
`
      },
      {
        language: 'typescript',
        code: `import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Declarative Tool Schema definition
const weatherDeclaration = {
  name: 'get_weather',
  description: 'Get current weather condition for city',
  parameters: {
    type: Type.OBJECT,
    properties: {
      city: { type: Type.STRING, description: 'City name' }
    },
    required: ['city']
  }
};

export async function runAgentLoop(userGoal: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: userGoal,
    config: {
      tools: [{ functionDeclarations: [weatherDeclaration] }]
    }
  });

  const functionCalls = response.functionCalls;
  if (functionCalls && functionCalls.length > 0) {
    const call = functionCalls[0];
    console.log(\`Agent wants to execute \${call.name}\`, call.args);
  } else {
    console.log('Final Agent Response:', response.text);
  }
}
`
      },
      {
        language: 'curl',
        code: `curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$GEMINI_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "contents": [{"parts": [{"text": "Check weather in San Francisco"}]}],
    "tools": [{
      "functionDeclarations": [{
        "name": "get_weather",
        "description": "Fetch weather",
        "parameters": {
          "type": "OBJECT",
          "properties": {"city": {"type": "STRING"}},
          "required": ["city"]
        }
      }]
    }]
  }'
`
      }
    ],
    quizQuestions: [
      {
        id: 'agq1',
        question: 'In the ReAct agent framework, what does "ReAct" stand for?',
        options: [
          { id: 'a', text: 'Reactive Activity Control Engine', isCorrect: false, explanation: 'Incorrect.' },
          { id: 'b', text: 'Reasoning and Acting', isCorrect: true, explanation: 'Correct! ReAct combines explicit chain-of-thought reasoning with actionable tool execution.' },
          { id: 'c', text: 'Recursive Neural Action Tree', isCorrect: false, explanation: 'Incorrect.' },
          { id: 'd', text: 'Real-time Async Cluster Tuning', isCorrect: false, explanation: 'Incorrect.' }
        ],
        explanation: 'ReAct pairs Reasoning (Thought) with Acting (Tool Calling) to solve multi-step problems.'
      }
    ]
  },
  {
    id: 'neural-network-learning',
    title: 'Neural Network Learning & Backpropagation',
    subtitle: 'How Artificial Neurons Learn via Weights, Biases, Loss Functions, and Gradient Descent',
    category: 'Core Machine Learning',
    badge: 'Fundamental ML Engine',
    readTime: '8 min read',
    summary: 'An intuitive, professor-led guide explaining how single neurons process signals with weights and biases, evaluate errors with loss functions, and iteratively learn via backpropagation.',
    conceptMarkdown: {
      overview: `Artificial Neural Networks (ANNs) are function approximators capable of learning complex non-linear patterns from raw data. At their core, neural networks are networks of artificial neurons connected by adjustable parameters called **Weights** ($w$) and **Biases** ($b$).

### 1. Anatomy of an Artificial Neuron
Each neuron operates as a miniature decision-maker:
• **Inputs ($x$):** Raw signals or features passed from data or preceding layer neurons (e.g., house size, room count).
• **Weights ($w$):** The importance or priority assigned to each input signal. A large positive weight amplifies an input; a negative weight suppresses it.
• **Bias ($b$):** An additive offset representing the neuron's baseline tendency to fire, regardless of input values.
• **Activation Function ($f(z)$):** A non-linear mathematical gate (e.g., **ReLU**, **Sigmoid**) that squeezes or threshold-transforms the combined signal, enabling the network to learn non-linear boundaries.

### 2. Mathematical Intuition: The Forward Pass
The forward pass is the process of calculating a prediction ($\hat{y}$) from inputs ($x$):

$$z = (w_1 x_1 + w_2 x_2 + ... + w_n x_n) + b = \\mathbf{w}^T \\mathbf{x} + b$$
$$\\hat{y} = f(z)$$

1. Compute the **weighted sum** plus bias: $z = w x + b$.
2. Pass $z$ through the activation function $f(z)$ to obtain activation output $\\hat{y}$.

### 3. The Backpropagation Story: Tuning the Knobs
Imagine standing at a sound mixing console with dozens of volume knobs (weights). You play a audio track (forward pass), listen to the output, and compare it to a target reference track (loss function):
• **Loss Function ($L$):** Measures "how wrong the guess was" (e.g., Mean Squared Error $L = \\frac{1}{2}(\\hat{y} - y)^2$).
• **Gradient Descent:** Determines which direction to turn each knob to lower the error score.
• **Backpropagation (Chain Rule):** Recursively calculates how much each individual weight contributed to the total error by propagating partial derivatives ($\frac{\partial L}{\partial w}$) backward through the network:

$$w_{\\text{new}} = w - \\alpha \\cdot \\frac{\\partial L}{\\partial w}$$

where $\\alpha$ is the **Learning Rate** controlling the step size of the adjustment.`,
      analogy: `Imagine baking the ultimate chocolate chip cookie:
• **Inputs ($x$):** Ingredients (flour weight, sugar grams, oven temperature).
• **Weights ($w$):** The recipe ratios. Increasing the sugar weight increases sweetness intensity.
• **Bias ($b$):** The ambient baseline oven heat even before turned up.
• **Loss Score ($L$):** The difference between your actual cookie taste test and a 10/10 Michelin-star cookie.
• **Backpropagation:** Your head chef tastes the burnt cookie, works backward through the recipe ("Too sweet? Reduce sugar weight by 10%. Too pale? Increase oven temperature bias by 15°"), and updates the recipe knobs for the next batch!`,
      mathFormula: {
        title: 'Loss Function & Backprop Gradient Update',
        formula: 'L = \\frac{1}{2}(\\hat{y} - y)^2 \\quad \\implies \\quad \\frac{\\partial L}{\\partial w} = (\\hat{y} - y) \\cdot f\'(z) \\cdot x \\quad \\implies \\quad w_{\\text{new}} = w - \\alpha \\frac{\\partial L}{\\partial w}',
        variables: [
          { symbol: 'y', meaning: 'True ground-truth target output' },
          { symbol: 'ŷ', meaning: 'Model predicted output from forward pass f(wx + b)' },
          { symbol: 'f\'(z)', meaning: 'Derivative of the activation function with respect to pre-activation sum z' },
          { symbol: 'α (alpha)', meaning: 'Learning rate controlling the gradient descent update step size' }
        ]
      },
      keyTakeaways: [
        'Weights dictate input feature priority; Biases shift the activation trigger threshold.',
        'Non-linear Activation Functions (ReLU, Sigmoid, GELU) allow networks to solve non-linear problems.',
        'Backpropagation uses the calculus Chain Rule to assign credit/blame to every parameter across all layers.',
        'Learning Rate (α) is critical: too large causes divergence/overshooting; too small causes slow convergence.'
      ],
      pitfallsAndMitigations: [
        {
          pitfall: '1. Exploding / Vanishing Gradients during Backprop',
          impact: 'In deep networks, multiplying small derivatives repeatedly causes gradients to shrink to zero (learning halts) or explode to infinity (numerical overflow / NaN loss).',
          mitigation: 'Use ReLU / Leaky ReLU activations instead of Sigmoid/Tanh, adopt He/Xavier Weight Initialization, and add Residual Connections (ResNet skip connections) or Gradient Clipping.'
        },
        {
          pitfall: '2. High Learning Rate Divergence & Oscillations',
          impact: 'If the learning rate α is set too high, parameter updates overshoot the local loss minimum, causing training loss to bounce wildly or explode.',
          mitigation: 'Use Adaptive Learning Rate optimizers like Adam or AdamW, apply Cosine Annealing Learning Rate Schedulers, and monitor loss curves in real time.'
        },
        {
          pitfall: '3. Dead Neurons (Dying ReLU Problem)',
          impact: 'When large negative gradients push a ReLU neuron into producing negative values for all dataset samples, its derivative becomes 0 permanently and it never updates again.',
          mitigation: 'Use Leaky ReLU or GELU (Gaussian Error Linear Units), apply Batch Normalization, and lower initial learning rates.'
        }
      ]
    },
    parameters: [
      { id: 'learningRate', label: 'Learning Rate (α)', value: 0.1, min: 0.001, max: 1.0, step: 0.001, description: 'Controls the step size along the gradient during weight updates' },
      { id: 'initialWeight', label: 'Initial Weight (w)', value: 2.5, min: -5.0, max: 5.0, step: 0.1, description: 'Current weight multiplier assigned to input signal x' },
      { id: 'initialBias', label: 'Initial Bias (b)', value: 0.5, min: -3.0, max: 3.0, step: 0.1, description: 'Baseline additive offset shift' },
      { id: 'epochs', label: 'Training Epochs', value: 10, min: 1, max: 100, step: 1, unit: 'epochs', description: 'Number of forward-backward optimization iterations' }
    ],
    pipelineSteps: [
      {
        id: 'step-1',
        name: 'Input Signal ($x$)',
        category: 'input',
        description: 'Raw feature vector fed into the network input layer.',
        iconName: 'MessageSquare',
        inputPayload: '{"x1": 2.0, "x2": 1.5, "target_y": 1.0}',
        outputPayload: '{"inputs": [2.0, 1.5], "ground_truth_y": 1.0}',
        latencyMs: 1
      },
      {
        id: 'step-2',
        name: 'Weighted Sum ($z = w \\cdot x + b$)',
        category: 'transform',
        description: 'Multiplies inputs by weights and adds bias offset.',
        iconName: 'Calculator',
        inputPayload: '{"x": [2.0, 1.5], "w": [0.8, -0.4], "b": 0.2}',
        outputPayload: '{"z": 1.2, "calculation": "(2.0*0.8) + (1.5*-0.4) + 0.2 = 1.2"}',
        formula: 'z = \\sum (w_i x_i) + b',
        latencyMs: 2
      },
      {
        id: 'step-3',
        name: 'Activation Function ($a = f(z)$)',
        category: 'transform',
        description: 'Applies non-linear Sigmoid / ReLU transformation.',
        iconName: 'Cpu',
        inputPayload: '{"z": 1.2, "activation": "Sigmoid"}',
        outputPayload: '{"a_y_hat": 0.7685, "formula": "1 / (1 + e^-1.2)"}',
        formula: '\\hat{y} = \\sigma(z) = \\frac{1}{1 + e^{-z}}',
        latencyMs: 3
      },
      {
        id: 'step-4',
        name: 'Loss Function ($L$)',
        category: 'database',
        description: 'Calculates prediction error against target label.',
        iconName: 'Activity',
        inputPayload: '{"y_hat": 0.7685, "target_y": 1.0}',
        outputPayload: '{"loss_mse": 0.0268, "error": -0.2315}',
        formula: 'L = \\frac{1}{2}(\\hat{y} - y)^2',
        latencyMs: 2
      },
      {
        id: 'step-5',
        name: 'Backprop & Gradient Update',
        category: 'transform',
        description: 'Calculates partial derivatives and updates weights using Gradient Descent.',
        iconName: 'Sliders',
        inputPayload: '{"loss": 0.0268, "learning_rate_alpha": 0.1}',
        outputPayload: '{"dL_dw": -0.0411, "w_new": 0.8041, "b_new": 0.2041}',
        formula: 'w_{new} = w - \\alpha \\frac{\\partial L}{\\partial w}',
        latencyMs: 5
      }
    ],
    codeSnippets: [
      {
        language: 'python',
        code: `import numpy as np

# 1. Define Sigmoid Activation Function and its Derivative
def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))

def sigmoid_derivative(z):
    s = sigmoid(z)
    return s * (1.0 - s)

# 2. Training Data (Single Sample or Batch)
X = np.array([2.0, 1.5])  # Feature vector x1, x2
y_true = 1.0              # Ground-truth target label

# 3. Initialize Parameters (Weights & Bias)
np.random.seed(42)
w = np.array([0.8, -0.4]) # Weights
b = 0.2                   # Bias
alpha = 0.1               # Learning Rate

print(f"Initial Weights: {w}, Initial Bias: {b}")

# 4. Training Loop (Forward Pass -> Loss -> Backprop -> Gradient Descent)
for epoch in range(1, 11):
    # --- FORWARD PASS ---
    z = np.dot(X, w) + b         # Pre-activation weighted sum: z = w·x + b
    y_pred = sigmoid(z)          # Activation output: y_hat = sigmoid(z)
    
    # --- LOSS CALCULATION (Mean Squared Error) ---
    loss = 0.5 * (y_pred - y_true) ** 2
    
    # --- BACKPROPAGATION (Chain Rule Derivatives) ---
    # dL/dy_pred = (y_pred - y_true)
    # dy_pred/dz = sigmoid_derivative(z)
    # dz/dw = X, dz/db = 1
    dL_dy = (y_pred - y_true)
    dy_dz = sigmoid_derivative(z)
    
    dL_dz = dL_dy * dy_dz         # Error delta at neuron output
    dL_dw = dL_dz * X             # Gradient with respect to weights
    dL_db = dL_dz * 1.0           # Gradient with respect to bias
    
    # --- GRADIENT DESCENT PARAMETER UPDATE ---
    w = w - alpha * dL_dw         # Adjust weights in direction opposing gradient
    b = b - alpha * dL_db         # Adjust bias
    
    print(f"Epoch {epoch:2d} | Loss: {loss:.6f} | Pred: {y_pred:.4f} | Updated w: {np.round(w, 4)}")
`
      },
      {
        language: 'typescript',
        code: `// Single Neuron Learning Implementation in TypeScript

interface NeuronParams {
  weights: number[];
  bias: number;
}

export class Neuron {
  public weights: number[];
  public bias: number;
  public learningRate: number;

  constructor(initialWeights: number[], initialBias: number, learningRate: number = 0.1) {
    this.weights = [...initialWeights];
    this.bias = initialBias;
    this.learningRate = learningRate;
  }

  // Sigmoid activation
  private sigmoid(z: number): number {
    return 1 / (1 + Math.exp(-z));
  }

  // Forward pass
  public forward(inputs: number[]): { z: number; yHat: number } {
    let z = this.bias;
    for (let i = 0; i < inputs.length; i++) {
      z += inputs[i] * this.weights[i];
    }
    return { z, yHat: this.sigmoid(z) };
  }

  // Backpropagation & Weight Update
  public train(inputs: number[], yTrue: number): { loss: number; yHat: number } {
    const { z, yHat } = this.forward(inputs);
    const loss = 0.5 * Math.pow(yHat - yTrue, 2);

    // Chain Rule
    const dL_dyHat = yHat - yTrue;
    const dyHat_dz = yHat * (1 - yHat);
    const dL_dz = dL_dyHat * dyHat_dz;

    // Gradient updates
    for (let i = 0; i < this.weights.length; i++) {
      const dL_dw = dL_dz * inputs[i];
      this.weights[i] -= this.learningRate * dL_dw;
    }
    this.bias -= this.learningRate * dL_dz;

    return { loss, yHat };
  }
}
`
      }
    ],
    quizQuestions: [
      {
        id: 'nnq1',
        question: 'What is the primary role of the Bias (b) parameter in an artificial neuron?',
        options: [
          { id: 'a', text: 'It scales the input feature magnitude proportionally.', isCorrect: false, explanation: 'Incorrect. Scaling inputs is the job of Weights (w).' },
          { id: 'b', text: 'It shifts the activation function curve horizontally, setting the baseline trigger threshold.', isCorrect: true, explanation: 'Correct! Bias shifts the activation threshold independently of input feature values.' },
          { id: 'c', text: 'It calculates the derivative during backpropagation.', isCorrect: false, explanation: 'Incorrect.' },
          { id: 'd', text: 'It prevents non-linear activations from producing negative numbers.', isCorrect: false, explanation: 'Incorrect.' }
        ],
        explanation: 'Bias provides the neuron with a baseline offset shift so it can learn patterns even when all input feature values are zero.'
      },
      {
        id: 'nnq2',
        question: 'How does Backpropagation determine how much to adjust a specific weight w?',
        options: [
          { id: 'a', text: 'By randomly picking positive or negative values until loss decreases.', isCorrect: false, explanation: 'Incorrect. Random search is inefficient.' },
          { id: 'b', text: 'By using the calculus Chain Rule to compute the partial derivative of the Loss with respect to that weight (dL/dw).', isCorrect: true, explanation: 'Correct! The Chain Rule computes exact gradient contributions backward through each layer.' },
          { id: 'c', text: 'By resetting all weights to zero at every epoch.', isCorrect: false, explanation: 'Incorrect.' },
          { id: 'd', text: 'By multiplying the loss score by the batch size.', isCorrect: false, explanation: 'Incorrect.' }
        ],
        explanation: 'Backpropagation applies the calculus Chain Rule to calculate ∂L/∂w, revealing the direction and magnitude of weight change needed to minimize loss.'
      }
    ]
  }
];

