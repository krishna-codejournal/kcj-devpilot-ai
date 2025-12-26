"""Base agent and QA agent implementation"""
from typing import Optional, AsyncGenerator
from app.memory import session_manager
from app.tools import tool_registry, execute_tool
import asyncio


class BaseAgent:
    """Base agent class with ReAct pattern"""
    
    def __init__(self, session_id: str, model: str = "gpt-3.5-turbo"):
        self.session_id = session_id
        self.model = model
        self.max_iterations = 5
    
    def _get_context(self) -> str:
        """Get conversation context"""
        messages = session_manager.get_messages(self.session_id, k=5)
        context = ""
        for msg in messages:
            context += f"{msg['role'].upper()}: {msg['content']}\n"
        return context
    
    def _think(self, user_input: str) -> str:
        """Agent thinking step"""
        context = self._get_context()
        # Simulate thinking process
        return f"I need to find information about: {user_input}"
    
    def _action(self, thought: str, tool_name: str, tool_input: str) -> str:
        """Execute action (tool)"""
        return execute_tool(tool_name, tool_input)
    
    def _process(self, user_input: str) -> str:
        """Process query using ReAct pattern"""
        thought = self._think(user_input)
        
        # Determine which tool to use
        if "retrieve" in user_input.lower() or "about" in user_input.lower():
            tool_name = "rag_retrieve"
        elif "sql" in user_input.lower() or "query" in user_input.lower():
            tool_name = "validate_sql"
        else:
            tool_name = "knowledge_base"
        
        observation = self._action(thought, tool_name, user_input)
        
        # Generate final answer
        answer = f"Based on the retrieved information:\n{observation}\n\n"
        answer += f"Answer: {self._generate_answer(user_input, observation)}"
        
        return answer
    
    def _generate_answer(self, query: str, context: str) -> str:
        """Generate final answer from context"""
        # Simple template-based answer generation
        if "schema" in query.lower() or "columns" in query.lower():
            return "The table contains columns with different data types. Please upload a file to see the specific schema."
        elif "sql" in query.lower():
            return "SQL queries are executed using a read-only sandbox. Only SELECT queries are allowed."
        else:
            return f"Based on your question about '{query}', I've retrieved relevant information from the knowledge base."
    
    def query(self, user_input: str) -> str:
        """Execute query synchronously"""
        # Add to memory
        session_manager.add_message(self.session_id, "user", user_input)
        
        # Process query
        response = self._process(user_input)
        
        # Save to memory
        session_manager.add_message(self.session_id, "assistant", response)
        
        return response
    
    async def stream_query(self, user_input: str) -> AsyncGenerator[str, None]:
        """Stream query response"""
        # Add to memory
        session_manager.add_message(self.session_id, "user", user_input)
        
        # Yield thought process
        yield "🤔 Thinking about your question...\n"
        await asyncio.sleep(0.1)
        
        thought = self._think(user_input)
        yield f"Plan: {thought}\n"
        await asyncio.sleep(0.1)
        
        # Determine tool and retrieve
        yield "🔍 Searching knowledge base...\n"
        await asyncio.sleep(0.1)
        
        if "retrieve" in user_input.lower():
            tool_name = "rag_retrieve"
        elif "sql" in user_input.lower():
            tool_name = "validate_sql"
        else:
            tool_name = "knowledge_base"
        
        observation = self._action(thought, tool_name, user_input)
        yield f"Found information. Processing...\n"
        await asyncio.sleep(0.1)
        
        # Generate and stream answer
        yield "💡 Generating answer...\n\n"
        answer = self._generate_answer(user_input, observation)
        
        # Stream answer word by word
        for word in answer.split():
            yield word + " "
            await asyncio.sleep(0.01)
        
        yield "\n"
        
        # Save full response to memory
        full_response = f"Thought: {thought}\nObservation: {observation}\nAnswer: {answer}"
        session_manager.add_message(self.session_id, "assistant", full_response)


class QAAgent(BaseAgent):
    """QA Assistant Agent"""
    
    def get_system_prompt(self) -> str:
        return """You are a helpful data analysis assistant for DevPilot AI.
        
Your job is to help users understand their data by:
1. Answering questions about uploaded datasets
2. Providing data insights and analysis
3. Retrieving relevant information

Always be helpful and accurate."""


class IssueAgent(BaseAgent):
    """Issue Analyzer Agent"""
    
    def _generate_answer(self, query: str, context: str) -> str:
        return "Issue analysis: Please upload data for analysis. Issues will be categorized by severity (Critical, High, Medium, Low)."


class ExportAgent(BaseAgent):
    """Data Export Agent"""
    
    def _generate_answer(self, query: str, context: str) -> str:
        return "Export ready: You can write SELECT queries to export data. Results will be available as CSV download."
