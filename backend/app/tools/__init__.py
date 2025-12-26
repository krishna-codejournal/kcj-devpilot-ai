"""Tool definitions for agents"""
from typing import Any, Dict, Optional
from app.rag import retrieve_documents
from app.config import SQL_QUERY_TIMEOUT, SQL_ROW_LIMIT
import re


class ToolRegistry:
    """Registry for agent tools"""
    
    def __init__(self):
        self.tools = {}
    
    def register(self, name: str, func, description: str):
        """Register a tool"""
        self.tools[name] = {
            "func": func,
            "description": description
        }
    
    def get_tool(self, name: str):
        """Get tool by name"""
        return self.tools.get(name)
    
    def list_tools(self):
        """List all available tools"""
        return list(self.tools.keys())


# Tool functions
def rag_retrieve_tool(query: str) -> str:
    """
    Retrieve relevant documents from the knowledge base.
    Use this when you need context about uploaded documents.
    
    Args:
        query: Natural language search query
    
    Returns:
        Retrieved document chunks as formatted text
    """
    try:
        results = retrieve_documents(query, top_k=5)
        
        if not results:
            return "No relevant documents found."
        
        output = "Retrieved documents:\n"
        for i, result in enumerate(results, 1):
            output += f"\n{i}. (Relevance: {result['similarity']:.2%})\n"
            output += f"   {result['content'][:200]}...\n"
        
        return output
    except Exception as e:
        return f"Error retrieving documents: {str(e)}"


def sql_validate_tool(query: str) -> str:
    """
    Validate SQL query for safety.
    Ensures only SELECT queries are allowed.
    
    Args:
        query: SQL query string
    
    Returns:
        Validation result
    """
    query_upper = query.strip().upper()
    
    # Check for SELECT only
    if not query_upper.startswith("SELECT"):
        return "ERROR: Only SELECT queries are allowed. This query is not a SELECT statement."
    
    # Check for dangerous keywords
    dangerous_keywords = ["DROP", "DELETE", "UPDATE", "INSERT", "ALTER", "TRUNCATE"]
    for keyword in dangerous_keywords:
        if keyword in query_upper:
            return f"ERROR: Query contains {keyword} which is not allowed."
    
    # Check LIMIT clause
    if "LIMIT" not in query_upper:
        return f"WARNING: Query has no LIMIT clause. Queries will be limited to {SQL_ROW_LIMIT} rows."
    
    return "VALID: Query passed validation checks."


def knowledge_base_tool(topic: str) -> str:
    """
    Get information from the knowledge base.
    
    Args:
        topic: Topic to search
    
    Returns:
        Knowledge base information
    """
    knowledge = {
        "data_types": "Common data types: INTEGER, FLOAT, VARCHAR, DATE, BOOLEAN",
        "schema": "Schema information is provided when files are uploaded.",
        "aggregation": "Common aggregation functions: SUM, AVG, COUNT, MIN, MAX, GROUP_CONCAT",
        "filtering": "Use WHERE clause to filter data by conditions.",
        "joining": "JOIN tables using INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL OUTER JOIN"
    }
    
    topic_lower = topic.lower()
    for key, value in knowledge.items():
        if key in topic_lower:
            return value
    
    return "Knowledge not found. Available topics: " + ", ".join(knowledge.keys())


# Global tool registry
tool_registry = ToolRegistry()
tool_registry.register("rag_retrieve", rag_retrieve_tool, 
                       "Retrieve relevant documents from knowledge base")
tool_registry.register("validate_sql", sql_validate_tool,
                       "Validate SQL query for safety")
tool_registry.register("knowledge_base", knowledge_base_tool,
                       "Access knowledge base information")


def execute_tool(tool_name: str, *args, **kwargs) -> str:
    """Execute a tool"""
    tool = tool_registry.get_tool(tool_name)
    if tool is None:
        return f"Tool '{tool_name}' not found."
    
    try:
        return tool["func"](*args, **kwargs)
    except Exception as e:
        return f"Error executing tool: {str(e)}"
