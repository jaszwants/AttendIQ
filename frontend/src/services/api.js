import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const dashboardApi = {
  getStats: async (date) => {
    const response = await client.get(`/dashboard`, { params: { date } });
    return response.data;
  },
};

export const employeeApi = {
  getAll: async () => {
    const response = await client.get('/employees');
    return response.data;
  },
  create: async (data) => {
    const response = await client.post('/employees', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await client.put(`/employees/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await client.delete(`/employees/${id}`);
    return response.data;
  },
};

export const attendanceApi = {
  getByDate: async (date) => {
    const response = await client.get('/attendance', { params: { date } });
    return response.data;
  },
  save: async (date, logs) => {
    const response = await client.post('/attendance', { date, logs });
    return response.data;
  },
};

export const callLogApi = {
  getAll: async () => {
    const response = await client.get('/calls');
    return response.data;
  },
  getDetails: async (id) => {
    const response = await client.get(`/calls/${id}/transcript`);
    return response.data;
  },
  triggerSimulation: async (callLogId) => {
    const response = await client.post('/calls/trigger', { callLogId });
    return response.data;
  },
};

export default {
  dashboard: dashboardApi,
  employees: employeeApi,
  attendance: attendanceApi,
  calls: callLogApi,
};
