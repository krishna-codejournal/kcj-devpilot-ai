import { useState, useCallback } from 'react';

export const useSession = () => {
  const [sessionId, setSessionId] = useState<string | undefined>(() => {
    // Load from localStorage if available
    return localStorage.getItem('sessionId') || undefined;
  });

  const createSession = useCallback(() => {
    const newId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newId);
    localStorage.setItem('sessionId', newId);
    return newId;
  }, []);

  const clearSession = useCallback(() => {
    setSessionId(undefined);
    localStorage.removeItem('sessionId');
  }, []);

  const getSessionId = useCallback(() => {
    if (!sessionId) {
      return createSession();
    }
    return sessionId;
  }, [sessionId, createSession]);

  return {
    sessionId,
    createSession,
    clearSession,
    getSessionId,
  };
};
