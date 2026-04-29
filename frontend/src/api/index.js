import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8003';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const machineryApi = {
  getAll: () => api.get('/api/machinery'),
  getById: (id) => api.get(`/api/machinery/${id}`),
  getByStatus: (status) => api.get(`/api/machinery/status/${status}`),
  create: (data) => api.post('/api/machinery', data),
  update: (id, data) => api.put(`/api/machinery/${id}`, data),
  delete: (id) => api.delete(`/api/machinery/${id}`),
  updateStatus: (id, status) => api.put(`/api/machinery/${id}/status?status=${status}`),
};

export const farmerApi = {
  getAll: () => api.get('/api/farmers'),
  getById: (id) => api.get(`/api/farmers/${id}`),
  create: (data) => api.post('/api/farmers', data),
  update: (id, data) => api.put(`/api/farmers/${id}`, data),
  delete: (id) => api.delete(`/api/farmers/${id}`),
  updateCertification: (id, status) => api.put(`/api/farmers/${id}/certification?status=${status}`),
  updateSubsidyEligibility: (id, eligibility) => api.put(`/api/farmers/${id}/subsidy-eligibility?eligibility=${eligibility}`),
};

export const driverApi = {
  getAll: () => api.get('/api/drivers'),
  getById: (id) => api.get(`/api/drivers/${id}`),
  getByStatus: (status) => api.get(`/api/drivers/status/${status}`),
  create: (data) => api.post('/api/drivers', data),
  update: (id, data) => api.put(`/api/drivers/${id}`, data),
  delete: (id) => api.delete(`/api/drivers/${id}`),
  updateStatus: (id, status) => api.put(`/api/drivers/${id}/status?status=${status}`),
};

export const orderApi = {
  getAll: () => api.get('/api/orders'),
  getById: (id) => api.get(`/api/orders/${id}`),
  getByStatus: (status) => api.get(`/api/orders/status/${status}`),
  getByFarmer: (farmerId) => api.get(`/api/orders/farmer/${farmerId}`),
  create: (data) => api.post('/api/orders', data),
  startOperation: (id) => api.put(`/api/orders/${id}/start`),
  completeOperation: (id) => api.put(`/api/orders/${id}/complete`),
  cancel: (id, reason) => api.put(`/api/orders/${id}/cancel?reason=${encodeURIComponent(reason || '用户主动取消')}`),
  reportFailure: (id, description, failureType) => api.post(`/api/orders/${id}/report-failure?description=${encodeURIComponent(description)}&failureType=${failureType}`),
};

export const subsidyApi = {
  getAll: () => api.get('/api/subsidies'),
  getById: (id) => api.get(`/api/subsidies/${id}`),
  getByStatus: (status) => api.get(`/api/subsidies/status/${status}`),
  apply: (orderId) => api.post(`/api/subsidies/apply/${orderId}`),
  review: (id, approved, comments) => api.put(`/api/subsidies/${id}/review?approved=${approved}&comments=${encodeURIComponent(comments || '')}`),
  checkEligibility: (farmerId, orderId) => api.get(`/api/subsidies/check-eligibility/${farmerId}/${orderId}`),
};

export const maintenanceApi = {
  getAll: () => api.get('/api/maintenance'),
  getPending: () => api.get('/api/maintenance/pending'),
  start: (id, technician) => api.put(`/api/maintenance/${id}/start?technician=${encodeURIComponent(technician)}`),
  complete: (id, cost, notes) => api.put(`/api/maintenance/${id}/complete?cost=${cost}&notes=${encodeURIComponent(notes || '')}`),
};

export const repairApi = {
  getAll: () => api.get('/api/repairs'),
  getOpen: () => api.get('/api/repairs/open'),
  getById: (id) => api.get(`/api/repairs/${id}`),
  assign: (id, technician) => api.put(`/api/repairs/${id}/assign?technician=${encodeURIComponent(technician)}`),
  start: (id) => api.put(`/api/repairs/${id}/start`),
  complete: (id, params) => api.put(`/api/repairs/${id}/complete`, null, { params }),
};

export const reportApi = {
  getMonthly: (year, month) => api.get(`/api/reports/monthly/${year}/${month}`),
  getCurrent: () => api.get('/api/reports/current'),
  getLast: () => api.get('/api/reports/last'),
  getAvailable: () => api.get('/api/reports/available'),
  generate: (year, month) => api.post(`/api/reports/generate/${year}/${month}`),
};

export default api;