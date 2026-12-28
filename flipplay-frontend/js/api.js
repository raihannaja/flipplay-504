import { API_BASE_URL } from './config.js';

const TOKEN_KEY = 'token';
const ROLE_KEY = 'userRole';
const NAME_KEY = 'userName';
const FLASH_KEY = 'flash';

export class ApiError extends Error {
    constructor(message, status, errors = {}) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function getRole() {
    return localStorage.getItem(ROLE_KEY);
}

export function getName() {
    return localStorage.getItem(NAME_KEY);
}

export function saveSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(ROLE_KEY, user.role);
    localStorage.setItem(NAME_KEY, user.name);
}

export function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(NAME_KEY);
}

export function setFlash(type, message) {
    sessionStorage.setItem(FLASH_KEY, JSON.stringify({ type, message }));
}

export function takeFlash() {
    const raw = sessionStorage.getItem(FLASH_KEY);
    sessionStorage.removeItem(FLASH_KEY);
    return raw ? JSON.parse(raw) : null;
}

export function handleExpiredSession() {
    clearSession();
    setFlash('error', 'Sesi Anda sudah berakhir atau tidak valid. Silakan login kembali.');
    window.location.replace('login.html');
}

export async function apiFetch(endpoint, options = {}) {
    const { auth = true, redirectOn401 = true, ...fetchOptions } = options;
    const headers = { Accept: 'application/json', ...(fetchOptions.headers || {}) };
    const token = getToken();

    if (auth && token) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (fetchOptions.body && !(fetchOptions.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, { ...fetchOptions, headers });
    } catch (networkError) {
        throw new ApiError('Tidak dapat terhubung ke server. Pastikan backend berjalan dan CORS sudah benar.', 0);
    }

    const data = await response.json().catch(() => null);

    if (response.status === 401 && redirectOn401) {
        handleExpiredSession();
        throw new ApiError('Sesi berakhir', 401);
    }

    if (!response.ok) {
        throw new ApiError(data?.message || 'Terjadi kesalahan pada server.', response.status, data?.errors || {});
    }

    return data;
}
