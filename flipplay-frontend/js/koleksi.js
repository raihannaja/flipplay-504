import { apiFetch } from './api.js';
import { initNav, requireAuth } from './auth.js';
import { detailText, el, renderFlash, thumbBox, toast } from './ui.js';

if (requireAuth()) {
    initNav('koleksi');
    document.body.classList.remove('guard-pending');

    const grid = document.getElementById('grid');
    const message = document.getElementById('message');

    renderFlash(message);

    const card = (media) => el('article', { class: 'card' },
        thumbBox(media),
        el('div', { class: 'card-body' },
            el('span', { class: `badge badge-${media.type.toLowerCase()}` }, media.type),
            el('h3', { class: 'card-title' }, media.title),
            el('p', { class: 'muted' }, detailText(media)),
            el('div', { class: 'card-foot' },
                el('span', { class: 'rating' }, `★ ${media.rating}`),
                el('button', {
                    class: 'btn btn-danger btn-sm',
                    type: 'button',
                    onClick: (event) => remove(media, event.currentTarget),
                }, 'Hapus'),
            ),
        ),
    );

    async function load() {
        grid.replaceChildren(el('p', { class: 'state-text' }, 'Memuat koleksi...'));

        try {
            const result = await apiFetch('/me/collection');

            if (result.data.length === 0) {
                grid.replaceChildren(
                    el('div', { class: 'state-text' },
                        el('p', {}, 'Koleksi kamu masih kosong.'),
                        el('a', { class: 'btn btn-primary', href: 'index.html' }, 'Jelajahi konten'),
                    ),
                );
                return;
            }

            grid.replaceChildren(...result.data.map(card));
        } catch (error) {
            grid.replaceChildren(
                el('div', { class: 'state-text' },
                    el('p', {}, error.message),
                    el('button', { class: 'btn btn-primary', type: 'button', onClick: load }, 'Coba lagi'),
                ),
            );
        }
    }

    async function remove(media, button) {
        if (!window.confirm(`Hapus "${media.title}" dari koleksi?`)) return;

        button.disabled = true;
        button.textContent = 'Menghapus...';

        try {
            await apiFetch(`/me/collection/${media.id}`, { method: 'DELETE' });
            toast('Dihapus dari koleksi');
        } catch (error) {
            if (error.status !== 404) toast(error.message, 'error');
        }

        load();
    }

    load();
}
