import apiClient from './client';

export interface IssueAnalysis {
  issue_id: string;
  severity: 'low' | 'medium' | 'high';
  category: string;
  description: string;
  recommendations: string[];
  affected_data: Record<string, any>;
}

export const issuesApi = {
  async detectIssues(query: string, sessionId?: string) {
    const response = await apiClient.post('/api/issues/detect', {
      query,
      session_id: sessionId,
    });
    return response.data;
  },

  async analyzeIssue(sessionId: string, description: string) {
    const response = await apiClient.post<IssueAnalysis>('/api/issues/analyze', null, {
      params: { session_id: sessionId, issue_description: description },
    });
    return response.data;
  },

  async getHistory(sessionId: string) {
    const response = await apiClient.get(`/api/issues/history/${sessionId}`);
    return response.data;
  },

  async clearSession(sessionId: string) {
    const response = await apiClient.delete(`/api/issues/clear/${sessionId}`);
    return response.data;
  },
};
