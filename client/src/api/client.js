const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Handles { message }, { error } and Express's default HTML error page.
function errorMessage(payload, text, status) {
  if (payload?.message) return payload.message;
  if (typeof payload?.error === "string") return payload.error;
  if (payload?.error?.message) return payload.error.message;
  const html = text.match(/<pre>(?:\w*Error: )?([^<]+)/);
  if (html) return html[1].trim();
  if (status >= 500) return "Server error. Is the backend running on port 5000?";
  return `Request failed (${status})`;
}

async function request(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      method,
      signal,
      credentials: "include", // send the JWT cookie
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Cannot reach the server.", 0);
  }

  const text = await response.text();
  let payload = null;
  try {
    payload = JSON.parse(text);
  } catch {
    // not JSON
  }

  if (!response.ok || payload?.success === false) {
    throw new ApiError(errorMessage(payload, text, response.status), response.status);
  }
  return payload?.data;
}

export const api = {
  register: (body) => request("/users/register", { method: "POST", body }),
  login: (body) => request("/users/login", { method: "POST", body }),
  logout: () => request("/users/logout"),
  me: () => request("/users/me"),
  searchUsers: (term, signal) =>
    request(`/users/search?searchTerm=${encodeURIComponent(term)}`, { signal }),
  initRoom: (otheruser) => request("/rooms/init", { method: "POST", body: { otheruser } }),
  userRooms: () => request("/rooms/userrooms"),
};
