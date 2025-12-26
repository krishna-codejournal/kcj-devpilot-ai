import apiClient from './client';

export interface ExportRequest {
  session_id: string;
  format: 'json' | 'csv' | 'excel' | 'pdf';
  filters?: Record<string, any>;
  include_metadata?: boolean;
}

export interface ExportResponse {
  export_id: string;
  status: 'processing' | 'completed' | 'failed';
  format: string;
  file_path: string;
  file_size: number;
  created_at: string;
}

export const exportApi = {
  async prepareExport(data: ExportRequest) {
    const response = await apiClient.post<ExportResponse>('/api/export/prepare', data);
    return response.data;
  },

  async generateExport(sessionId: string, format: string = 'json') {
    const response = await apiClient.post('/api/export/generate', null, {
      params: { session_id: sessionId, export_format: format },
    });
    return response.data;
  },

  async batchExport(sessionIds: string[], format: string = 'json') {
    const response = await apiClient.post('/api/export/batch', { session_ids: sessionIds }, {
      params: { export_format: format },
    });
    return response.data;
  },

  async getTemplates() {
    const response = await apiClient.get('/api/export/templates');
    return response.data;
  },

  async scheduleExport(sessionId: string, format: string, schedule: string = 'daily') {
    const response = await apiClient.post('/api/export/schedule', null, {
      params: { session_id: sessionId, export_format: format, schedule },
    });
    return response.data;
  },
};
