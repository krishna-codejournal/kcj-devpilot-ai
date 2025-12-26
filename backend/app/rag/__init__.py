"""RAG (Retrieval-Augmented Generation) module"""
from typing import List, Dict, Any, Optional
from sentence_transformers import SentenceTransformer
import pandas as pd
import numpy as np
from app.config import EMBEDDING_MODEL, CHROMA_COLLECTION, CHROMA_PATH, RAG_TOP_K


class EmbeddingService:
    """Generate embeddings using Sentence Transformers"""
    
    def __init__(self, model_name: str = EMBEDDING_MODEL):
        self.model = SentenceTransformer(model_name)
        self.dimension = 384
    
    def embed(self, text: str) -> List[float]:
        """Generate embedding for text"""
        return self.model.encode(text).tolist()
    
    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for batch of texts"""
        return self.model.encode(texts).tolist()


class SemanticChunker:
    """Chunk data semantically for RAG"""
    
    def __init__(self):
        self.embedding_service = EmbeddingService()
    
    def chunk_dataframe(self, df: pd.DataFrame, filename: str) -> List[Dict]:
        """Chunk Excel/CSV data semantically"""
        chunks = []
        
        # 1. Schema chunk
        schema_chunk = self._create_schema_chunk(df, filename)
        chunks.append(schema_chunk)
        
        # 2. Statistics chunk
        stats_chunk = self._create_stats_chunk(df, filename)
        chunks.append(stats_chunk)
        
        # 3. Sample data chunks (first 10 rows)
        for idx, row in df.head(10).iterrows():
            row_chunk = self._create_row_chunk(row, filename, idx)
            chunks.append(row_chunk)
        
        return chunks
    
    def _create_schema_chunk(self, df: pd.DataFrame, filename: str) -> Dict:
        """Create schema definition chunk"""
        schema_info = "\n".join([
            f"- {col}: {df[col].dtype}" for col in df.columns
        ])
        content = f"File: {filename}\nTable Columns:\n{schema_info}"
        
        return {
            "type": "schema",
            "content": content,
            "embedding": self.embedding_service.embed(content),
            "metadata": {
                "file": filename,
                "type": "schema",
                "row_count": len(df),
                "column_count": len(df.columns)
            }
        }
    
    def _create_stats_chunk(self, df: pd.DataFrame, filename: str) -> Dict:
        """Create statistics chunk"""
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        stats_info = f"Total rows: {len(df)}\n"
        
        for col in numeric_cols[:5]:  # Limit to first 5 numeric columns
            stats_info += f"\n{col}:\n"
            stats_info += f"  Mean: {df[col].mean():.2f}\n"
            stats_info += f"  Min: {df[col].min():.2f}\n"
            stats_info += f"  Max: {df[col].max():.2f}\n"
        
        content = f"File: {filename}\nStatistics:\n{stats_info}"
        
        return {
            "type": "stats",
            "content": content,
            "embedding": self.embedding_service.embed(content),
            "metadata": {
                "file": filename,
                "type": "stats"
            }
        }
    
    def _create_row_chunk(self, row: pd.Series, filename: str, row_id: int) -> Dict:
        """Create row chunk"""
        row_content = "\n".join([
            f"{col}: {value}" for col, value in row.items()
        ])
        content = f"File: {filename}\nRow {row_id}:\n{row_content}"
        
        return {
            "type": "data",
            "content": content,
            "embedding": self.embedding_service.embed(content),
            "metadata": {
                "file": filename,
                "type": "data",
                "row_id": row_id
            }
        }


class SimpleVectorStore:
    """Simple in-memory vector store for local development"""
    
    def __init__(self):
        self.documents: Dict[str, Dict] = {}
        self.embedding_service = EmbeddingService()
    
    def add_documents(self, chunks: List[Dict]) -> None:
        """Add documents to store"""
        for i, chunk in enumerate(chunks):
            doc_id = f"doc_{i}_{chunk['metadata'].get('file', 'unknown')}"
            self.documents[doc_id] = chunk
    
    def search(self, query: str, top_k: int = RAG_TOP_K) -> List[Dict]:
        """Search documents by similarity"""
        query_embedding = np.array(self.embedding_service.embed(query))
        
        results = []
        for doc_id, doc in self.documents.items():
            doc_embedding = np.array(doc["embedding"])
            # Cosine similarity
            similarity = np.dot(query_embedding, doc_embedding) / (
                np.linalg.norm(query_embedding) * np.linalg.norm(doc_embedding) + 1e-10
            )
            results.append({
                "id": doc_id,
                "content": doc["content"],
                "similarity": float(similarity),
                "metadata": doc["metadata"]
            })
        
        # Sort by similarity and return top-k
        results.sort(key=lambda x: x["similarity"], reverse=True)
        return results[:top_k]
    
    def clear(self) -> None:
        """Clear all documents"""
        self.documents.clear()


# Global instances
embedding_service = EmbeddingService()
semantic_chunker = SemanticChunker()
vector_store = SimpleVectorStore()


def index_excel_file(file_path: str, filename: str) -> int:
    """Index Excel file into RAG"""
    try:
        # Read Excel file
        df = pd.read_excel(file_path)
        
        # Create chunks
        chunks = semantic_chunker.chunk_dataframe(df, filename)
        
        # Add to vector store
        vector_store.add_documents(chunks)
        
        return len(chunks)
    except Exception as e:
        print(f"Error indexing file: {e}")
        return 0


def retrieve_documents(query: str, top_k: int = RAG_TOP_K) -> List[Dict]:
    """Retrieve documents from RAG"""
    return vector_store.search(query, top_k)
