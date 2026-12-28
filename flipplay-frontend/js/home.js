import { apiFetch, getToken } from './api.js';
import { initNav } from './auth.js';
import { detailText, el, renderFlash, renderPagination, showMessage, thumbBox, toast } from './ui.js';

initNav('index');

const grid = document.getElementById('grid');
const message = document.getElementById('message');
const pagination = document.getElementById('pagination');
const searchInput = document.getElementById('search');
const typeSelect = document.getElementById('type');
const loggedIn = Boolean(getToken());

const state = { page: 1, search: '', type: '' };
let collectionIds = new Set();
let searchTimer = null;

renderFlash(message);

function card(media) {
    const inCollection = collectionIds.has(media.id);
    const button = loggedIn
        ? el('button', {
            class: inCollection ? 'btn btn-ghost btn-sm' : 'btn btn-primary btn-sm',
            type: 'button',
            disabled: inCollection,
            onClick: () => addToCollection(media, button),
        }, inCollection ? 'Sudah di koleksi' : '+ Koleksi')
        : null;

    return el('article', { class: 'card' },
        thumbBox(media),
        el('div', { class: 'card-body' },
            el('span', { class: `badge badge-${media.type.toLowerCase()}` }, media.type),
            el('h3', { class: 'card-title' }, media.title),
            el('p', { class: 'muted' }, detailText(media)),
            el('div', { class: 'card-foot' },
                el('span', { class: 'rating' }, `★ ${media.rating}`),
                button,
            ),
        ),
    );
}

async function addToCollection(media, button) {
    button.disabled = true;
    button.textContent = 'Menyimpan...';

    try {
        await apiFetch('/me/collection', { method: 'POST', body: JSON.stringify({ media_id: media.id }) });
        collectionIds.add(media.id);
        button.className = 'btn btn-ghost btn-sm';
        button.textContent = 'Sudah di koleksi';
        toast(`${media.title} ditambahkan ke koleksi`);
    } catch (error) {
        if (error.status === 409) {
            collectionIds.add(media.id);
            button.className = 'btn btn-ghost btn-sm';
            button.textContent = 'Sudah di koleksi';
        } else {
            button.disabled = false;
            button.textContent = '+ Koleksi';
            toast(error.message, 'error');
        }
    }
}

async function loadCollectionIds() {
    if (!loggedIn) return;

    try {
        const result = await apiFetch('/me/collection');
        collectionIds = new Set(result.data.map((item) => item.id));
    } catch (error) {
        collectionIds = new Set();
    }
}

async function load() {
    grid.replaceChildren(el('p', { class: 'state-text' }, 'Memuat konten...'));
    pagination.replaceChildren();

    const params = new URLSearchParams({ page: state.page });
    if (state.search) params.set('search', state.search);
    if (state.type) params.set('type', state.type);

    try {
        const result = await apiFetch(`/media?${params}`, { auth: false });

        if (result.data.length === 0) {
            grid.replaceChildren(el('p', { class: 'state-text' }, 'Belum ada konten yang cocok.'));
            return;
        }

        grid.replaceChildren(...result.data.map(card));
        renderPagination(pagination, result.meta, (page) => {
            state.page = page;
            load();
        });
    } catch (error) {
        grid.replaceChildren(
            el('div', { class: 'state-text' },
                el('p', {}, error.message),
                el('button', { class: 'btn btn-primary', type: 'button', onClick: load }, 'Coba lagi'),
            ),
        );
    }
}

searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        state.search = searchInput.value.trim();
        state.page = 1;
        load();
    }, 350);
});

typeSelect.addEventListener('change', () => {
    state.type = typeSelect.value;
    state.page = 1;
    load();
});

loadCollectionIds().then(load);
