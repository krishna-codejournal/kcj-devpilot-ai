
from app.rag.retriever import retrieve_context

def qa_agent(question: str):
    ctx = retrieve_context(question)
    return {"answer": "Validated", "context": ctx}
