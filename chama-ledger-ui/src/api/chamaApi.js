const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

export function getToken() {
  return localStorage.getItem("chama_access_token");
}

export function setTokens(access, refresh) {
  localStorage.setItem("chama_access_token", access);
  if (refresh) localStorage.setItem("chama_refresh_token", refresh);
}

export function clearTokens() {
  localStorage.removeItem("chama_access_token");
  localStorage.removeItem("chama_refresh_token");
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const chamaApi = {
  login: async (username, password) => {
    const data = await request("/auth/token/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    setTokens(data.access, data.refresh);
    return data;
  },

  register: (payload) =>
    request("/auth/register/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getGroups: () => request("/groups/"),

  getGroupDetail: (groupId) => request(`/groups/${groupId}/`),
  createGroup: (payload) =>
    request("/groups/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  joinGroup: (inviteCode) =>
    request("/groups/join/", {
      method: "POST",
      body: JSON.stringify({ invite_code: inviteCode }),
    }),
  logContribution: (groupId, payload) =>
    request(`/groups/${groupId}/contributions/`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  logPayout: (groupId, payload) =>
    request(`/groups/${groupId}/payouts/`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  reverseTransaction: (txId) =>
    request(`/transactions/${txId}/reverse/`, {
      method: "POST",
    }),
};