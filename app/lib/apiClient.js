const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

/**
 * Appel API centralisé.
 * @param {string} path - Chemin relatif de l’API (ex: "/api/notifications/count").
 * @param {RequestInit} [options] - Options fetch.
 */
export async function apiFetch(path, options = {}) {
  const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  return res;
}

export { API_BASE };
