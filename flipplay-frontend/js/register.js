import { apiFetch, setFlash } from './api.js';
import { initNav } from './auth.js';
import { clearFieldErrors, clearMessage, setLoading, showFieldErrors, showMessage } from './ui.js';

initNav('register');

const form = document.getElementById('register-form');
const message = document.getElementById('message');
const submit = document.getElementById('submit-btn');

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    clearMessage(message);

    if (form.elements.password.value !== form.elements.password_confirmation.value) {
        form.querySelector('[data-error-for="password_confirmation"]').textContent = 'Konfirmasi password tidak sama';
        return;
    }

    setLoading(submit, true, 'Mendaftarkan...');

    try {
        await apiFetch('/auth/register', {
            method: 'POST',
            auth: false,
            redirectOn401: false,
            body: JSON.stringify({
                name: form.elements.name.value.trim(),
                email: form.elements.email.value.trim(),
                password: form.elements.password.value,
            }),
        });

        setFlash('success', 'Registrasi berhasil. Silakan login.');
        window.location.replace('login.html');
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
