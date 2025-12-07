import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export const waferAPI = {
  getAll: (params) => axios.get(`${API_BASE}/wafers`, { params }),
  getOne: (waferId) => axios.get(`${API_BASE}/wafers/${waferId}`),
  upload: (formData) => axios.post(`${API_BASE}/wafers/upload`, formData),
  updateStatus: (waferId, data) => axios.patch(`${API_BASE}/wafers/${waferId}/status`, data),
  getDefects: (waferId, params) => axios.get(`${API_BASE}/wafers/${waferId}/defects`, { params }),
  addComment: (waferId, data) => axios.post(`${API_BASE}/wafers/${waferId}/comments`, data),
  exportData: (waferId) => axios.get(`${API_BASE}/wafers/${waferId}/export`, { responseType: 'blob' })
};

export const defectAPI = {
  update: (id, data) => axios.patch(`${API_BASE}/defects/${id}`, data)
};

export const analyticsAPI = {
  getSummary: () => axios.get(`${API_BASE}/analytics/summary`),
  getDefectTypes: () => axios.get(`${API_BASE}/analytics/defect-types`),
  getReviewTimes: () => axios.get(`${API_BASE}/analytics/review-times`)
};
