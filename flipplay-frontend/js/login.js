import { apiFetch, getToken, saveSession } from './api.js';
import { initNav } from './auth.js';
import { clearFieldErrors, clearMessage, renderFlash, setLoading, showFieldErrors, showMessage } from './ui.js';

initNav('login');

const form = document.getElementById('login-form');
const message = document.getElementById('message');
const submit = document.getElementById('submit-btn');

const hasFlash = renderFlash(message);

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    clearMessage(message);
    setLoading(submit, true, 'Memproses...');

    try {
        const result = await apiFetch('/auth/login', {
            method: 'POST',
            auth: false,
            redirectOn401: false,
            body: JSON.stringify({
                email: form.elements.email.value.trim(),
                password: form.elements.password.value,
            }),
        });

        saveSession(result.token, result.user);
        window.location.replace('index.html');
    } catch (error) {
        if (error.status === 422) {
            const rest = showFieldErrors(form, error.errors);
            if (rest.length) showMessage(message, 'error', rest[0]);
        } else {
            showMessage(message, 'error', error.message);
        }
        setLoading(submit, false);
    }
});

if (getToken() && !hasFlash) {
    showMessage(message, 'info', 'Anda sudah login. Login ulang akan mengganti sesi saat ini.');
}
