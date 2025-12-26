import apiClient from './client';

export interface QueryRequest {
  query: string;
  session_id?: string;
  context?: Record<string, any>;
}

export interface QueryResponse {
  query: string;
  response: string;
  session_id: string;
  timestamp: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface UploadResponse {
  filename: string;
  message: string;
  indexed: boolean;
}

// QA endpoints
export const qaApi = {
  async upload(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post<UploadResponse>('/api/qa/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async query(data: QueryRequest) {
    const response = await apiClient.post<QueryResponse>('/api/qa/query', data);
    return response.data;
  },

  async stream(sessionId: string, query: string) {
    const response = await apiClient.get('/api/qa/stream', {
      params: { session_id: sessionId, query },
      responseType: 'stream',
    });
    return response.data;
  },

  async getHistory(sessionId: string) {
    const response = await apiClient.get<Message[]>(`/api/qa/history/${sessionId}`);
    return response.data;
  },

  async clearSession(sessionId: string) {
    const response = await apiClient.delete(`/api/qa/session/${sessionId}`);
    return response.data;
  },
};
