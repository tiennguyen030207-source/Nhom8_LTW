const JSON_HEADERS = { 'Content-Type': 'application/json' };
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, { headers: JSON_HEADERS, ...options });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Lỗi kết nối máy chủ');
  return data;
}

export const api = {
  bootstrap: () => request('/api/bootstrap'),
  login: (name) => request('/api/users/login', { method: 'POST', body: JSON.stringify({ name }) }),
  updateSettings: (settings) => request('/api/settings', { method: 'PUT', body: JSON.stringify(settings) }),
  addQuestion: (payload) => request('/api/questions', { method: 'POST', body: JSON.stringify(payload) }),
  updateQuestionStatus: (id, action) =>
    request(`/api/questions/${id}/status`, { method: 'PATCH', body: JSON.stringify({ action }) }),
  deleteQuestionPermanent: (id) => request(`/api/questions/${id}`, { method: 'DELETE' }),
  saveHistory: (payload) => request('/api/history', { method: 'POST', body: JSON.stringify(payload) })
};
