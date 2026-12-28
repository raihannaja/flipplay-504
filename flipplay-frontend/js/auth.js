import { apiFetch, clearSession, getName, getRole, getToken, setFlash } from './api.js';

export function currentState() {
    if (!getToken()) return 'guest';
    return getRole() === 'creator' ? 'creator' : 'user';
}

export function initNav(activePage) {
    const state = currentState();

    document.querySelectorAll('[data-visible]').forEach((node) => {
        const allowed = node.dataset.visible.split(' ');
        const show = allowed.includes(state) || (state !== 'guest' && allowed.includes('auth'));
        node.hidden = !show;
    });

    document.querySelectorAll('[data-nav]').forEach((link) => {
        if (link.dataset.nav === activePage) link.classList.add('active');
    });

    const chip = document.getElementById('user-chip');
    if (chip && state !== 'guest') {
        chip.textContent = `${getName()} · ${getRole()}`;
    }

    document.getElementById('logout-btn')?.addEventListener('click', logout);
}

export function requireAuth() {
    if (getToken()) return true;

    setFlash('error', 'Silakan login terlebih dahulu untuk membuka halaman ini.');
    window.location.replace('login.html');
    return false;
}

export function requireRole(role) {
    if (!requireAuth()) return false;
    if (getRole() === role) return true;

    setFlash('error', 'Halaman ini khusus role creator. Silakan login dengan akun creator.');
    window.location.replace('login.html');
    return false;
}

export async function logout() {
    try {
        await apiFetch('/auth/logout', { method: 'POST', redirectOn401: false });
    } catch (error) {
    } finally {
        clearSession();
        setFlash('success', 'Anda berhasil keluar.');
        window.location.replace('login.html');
    }
}
