// Thin wrapper around the Node.js/Express REST API.
// In dev, Vite proxies /api to the server (see vite.config.js).
// Set VITE_API_URL when the API is hosted on a different domain.
const BASE = `${import.meta.env.VITE_API_URL || ''}/api`;

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const qs = params => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== '' && v !== undefined && v !== null) p.set(k, v); });
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const api = {
  meta: () => request('/meta'),
  listings: (filters = {}) => request(`/listings${qs(filters)}`),
  listing: id => request(`/listings/${id}`),
  createListing: data => request('/listings', { method: 'POST', body: data }),
  updateListing: (id, data) => request(`/listings/${id}`, { method: 'PATCH', body: data }),
  deleteListing: id => request(`/listings/${id}`, { method: 'DELETE' }),
  enquiries: () => request('/enquiries'),
  sendEnquiry: data => request('/enquiries', { method: 'POST', body: data }),
};
