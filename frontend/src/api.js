// Client HTTP pour le backend AmanPay (Spring Boot).
// En dev, Vite redirige /api vers http://localhost:8080. En production, definir VITE_API_URL.
const BASE = `${import.meta.env.VITE_API_URL || ""}/api`;
const TOKEN_KEY = "amanpay-token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(method, path, body) {
  const headers = {};
  const token = getToken();
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Impossible de joindre le serveur. Vérifiez que le backend est démarré.", 0);
  }

  if (res.status === 401 && token && !path.startsWith("/auth")) {
    onUnauthorized();
    throw new ApiError("Votre session a expiré. Veuillez vous reconnecter.", 401);
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error || "Une erreur est survenue.", res.status);
  return data;
}

const qs = (q) => (q && q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "");

export const api = {
  // auth & compte
  login: (email, password) => request("POST", "/auth/login", { email, password }),
  register: (payload) => request("POST", "/auth/register", payload),
  me: () => request("GET", "/me"),
  updateProfile: (payload) => request("PUT", "/me", payload),
  requestSeller: (idDocument, selfie) => request("POST", "/me/seller-request", { idDocument, selfie }),

  // produits
  products: (q) => request("GET", `/products${qs(q)}`),
  myProducts: () => request("GET", "/products/mine"),
  createProduct: (payload) => request("POST", "/products", payload),
  deleteProduct: (id) => request("DELETE", `/products/${id}`),

  // transactions
  transactions: (q) => request("GET", `/transactions${qs(q)}`),
  transaction: (ref) => request("GET", `/transactions/${encodeURIComponent(ref)}`),
  createTransaction: (payload) => request("POST", "/transactions", payload),
  doAction: (ref, action) =>
    request("POST", `/transactions/${encodeURIComponent(ref)}/actions/${action.toLowerCase()}`),

  // reclamations
  complaints: () => request("GET", "/complaints"),
  createComplaint: (payload) => request("POST", "/complaints", payload),

  // notifications
  notifications: () => request("GET", "/notifications"),
  readAllNotifications: () => request("POST", "/notifications/read-all"),
  readNotification: (id) => request("POST", `/notifications/${id}/read`),
};
