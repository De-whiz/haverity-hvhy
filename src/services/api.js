export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

export const IS_MOCK = true;

export function delay(ms = 450) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Placeholder for future real network requests. When the backend is ready,
 * services can call `request()` instead of the mock implementations below.
 */
export async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }
  return response.json();
}
