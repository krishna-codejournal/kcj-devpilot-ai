import { useState, useCallback } from 'react';
import { qaApi, Message, QueryResponse } from '../api/qa';

export const useChat = (sessionId: string | undefined) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (query: string) => {
      if (!sessionId) {
        setError('No session active');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await qaApi.query({
          query,
          session_id: sessionId,
        });

        setMessages((prev) => [
          ...prev,
          { role: 'user', content: query },
          { role: 'assistant', content: response.response },
        ]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to send message');
      } finally {
        setLoading(false);
      }
    },
    [sessionId]
  );

  const streamMessage = useCallback(
    async (query: string, onChunk: (chunk: string) => void) => {
      if (!sessionId) {
        setError('No session active');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Call stream endpoint and handle chunked responses
        const response = await qaApi.stream(sessionId, query);
        
        setMessages((prev) => [
          ...prev,
          { role: 'user', content: query },
        ]);

        if (response instanceof ReadableStream) {
          const reader = response.getReader();
          let fullResponse = '';

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = new TextDecoder().decode(value);
            fullResponse += chunk;
            onChunk(chunk);
          }

          setMessages((prev) => [
            ...prev,
            { role: 'assistant', content: fullResponse },
          ]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to stream message');
      } finally {
        setLoading(false);
      }
    },
    [sessionId]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    loading,
    error,
    sendMessage,
    streamMessage,
    clearMessages,
  };
};
