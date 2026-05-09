import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

API.interceptors.request.use(req => {
  const token = localStorage.getItem('token');
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

export const login      = (data)     => API.post('/auth/login', data);
export const getLeads   = ()         => API.get('/leads');
export const addLead    = (data)     => API.post('/leads', data);
export const updateLead = (id, data) => API.patch(`/leads/${id}`, data);
export const addNote    = (id, text) => API.post(`/leads/${id}/notes`, { text });
export const deleteLead = (id)       => API.delete(`/leads/${id}`);