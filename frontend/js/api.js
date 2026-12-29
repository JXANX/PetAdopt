import { API_ORIGIN } from './config.js';

const KEY = 'petadopt.sesion';

export const session = {
  get current() {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
  },
  save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  },
  clear() {
    localStorage.removeItem(KEY);
  },
  get isAdmin() {
    return this.current?.user.role === 'admin';
  },
};

/** Lleva a iniciar sesión y vuelve después a la página actual. */
export function askForLogin() {
  const back = encodeURIComponent(location.pathname + location.search);
  location.href = `/cuenta?volver=${back}`;
}

async function request(method, path, body) {
  const headers = {};
  if (session.current) headers.Authorization = `Bearer ${session.current.token}`;
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${API_ORIGIN}/api${path}`, {
      method,
      headers,
      body: isForm || !body ? body : JSON.stringify(body),
    });
  } catch {
    throw new Error('No hay conexión con el refugio. Intenta de nuevo.');
  }
  if (response.status === 401 && session.current) {
    session.clear();
    askForLogin();
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message ?? 'Algo salió mal. Intenta de nuevo.');
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  delete: (path) => request('DELETE', path),
};

export const photoSrc = (pet) => API_ORIGIN + pet.photoUrl;
