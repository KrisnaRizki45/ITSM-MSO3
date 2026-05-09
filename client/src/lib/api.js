const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || "API request failed");
  }

  return response.json();
}

export const api = {
  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getProfile: (identifier) => request(`/auth/profile?identifier=${encodeURIComponent(identifier)}`),
  getOverview: () => request("/overview"),
  getTickets: () => request("/tickets"),
  getGroups: () => request("/groups"),
  createTicket: (payload) =>
    request("/tickets", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
