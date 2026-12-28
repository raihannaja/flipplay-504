import { apiFetch } from './api.js';
import { initNav, requireRole } from './auth.js';
import {
    clearFieldErrors, clearMessage, detailText, el, renderFlash, renderPagination, setLoading,
    showFieldErrors, showMessage, thumbBox, toast,
} from './ui.js';

if (requireRole('creator')) {
    initNav('creator');
    document.body.classList.remove('guard-pending');

    const form = document.getElementById('media-form');
    const list = document.getElementById('list');
    const pagination = document.getElementById('pagination');
    const message = document.getElementById('message');
    const formMessage = document.getElementById('form-message');
    const submit = document.getElementById('submit-btn');
    const cancel = document.getElementById('cancel-btn');
    const formTitle = document.getElementById('form-title');
    const typeSelect = document.getElementById('type');
    const episodesBox = document.getElementById('episodes-box');
    const durationBox = document.getElementById('duration-box');
    const fileInput = document.getElementById('thumbnail');
    const preview = document.getElementById('preview');
    const result = document.getElementById('upload-result');

    let editingId = null;
    let page = 1;

    renderFlash(message);

    function syncType() {
        const isDrama = typeSelect.value === 'Drama';
        episodesBox.hidden = !isDrama;
        durationBox.hidden = isDrama;
    }

    function showPreview(src) {
        preview.replaceChildren(src ? el('img', { class: 'preview-img', src, alt: 'Pratinjau thumbnail' }) : '');
    }

    function resetForm() {
        editingId = null;
        form.reset();
        clearFieldErrors(form);
        clearMessage(formMessage);
        showPreview(null);
        syncType();
        formTitle.textContent = 'Tambah konten baru';
        submit.textContent = 'Simpan konten';
        cancel.hidden = true;
    }

    function startEdit(media) {
        editingId = media.id;
        clearFieldErrors(form);
        clearMessage(formMessage);
        form.elements.title.value = media.title;
        form.elements.type.value = media.type;
        form.elements.genre.value = media.genre;
        form.elements.year.value = media.year;
        form.elements.rating.value = media.rating;
        form.elements.episodes.value = media.episodes ?? '';
        form.elements.duration.value = media.duration ?? '';
        fileInput.value = '';
        showPreview(media.thumbnail_url);
        syncType();
        formTitle.textContent = `Ubah konten: ${media.title}`;
        submit.textContent = 'Simpan perubahan';
        cancel.hidden = false;
        form.scrollIntoView({ behavior: 'smooth' });
    }

    function row(media) {
        return el('article', { class: 'row' },
            thumbBox(media),
            el('div', { class: 'row-body' },
                el('h3', { class: 'card-title' }, media.title),
                el('p', { class: 'muted' }, `${media.type} · ${detailText(media)} · ★ ${media.rating}`),
            ),
            el('div', { class: 'row-actions' },
                el('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: () => startEdit(media) }, 'Ubah'),
                el('button', {
                    class: 'btn btn-danger btn-sm',
                    type: 'button',
                    onClick: (event) => remove(media, event.currentTarget),
                }, 'Hapus'),
            ),
        );
    }

    function handleForbidden(error, container) {
        if (error.status === 403) {
            showMessage(container, 'error', 'Akses ditolak: akun Anda tidak berhak mengelola Creator Studio.');
            return true;
        }
        return false;
    }

    async function load() {
        list.replaceChildren(el('p', { class: 'state-text' }, 'Memuat konten...'));
        pagination.replaceChildren();

        try {
            const response = await apiFetch(`/creator/media?page=${page}`);

            if (response.data.length === 0 && page > 1) {
                page -= 1;
                return load();
            }

            if (response.data.length === 0) {
                list.replaceChildren(el('p', { class: 'state-text' }, 'Belum ada konten.'));
                return;
            }

            list.replaceChildren(...response.data.map(row));
            renderPagination(pagination, response.meta, (target) => {
                page = target;
                load();
            });
        } catch (error) {
            if (handleForbidden(error, message)) {
                list.replaceChildren();
                return;
            }
            list.replaceChildren(
                el('div', { class: 'state-text' },
                    el('p', {}, error.message),
                    el('button', { class: 'btn btn-primary', type: 'button', onClick: load }, 'Coba lagi'),
                ),
            );
        }
    }

    async function remove(media, button) {
        if (!window.confirm(`Hapus "${media.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;

        button.disabled = true;
        button.textContent = 'Menghapus...';

        try {
            await apiFetch(`/creator/media/${media.id}`, { method: 'DELETE' });
            toast('Konten dihapus');
            if (editingId === media.id) resetForm();
        } catch (error) {
            if (error.status === 404) {
                toast('Konten sudah tidak ada', 'error');
            } else if (!handleForbidden(error, message)) {
                toast(error.message, 'error');
            }
        }

        load();
    }

    function showUploaded(media) {
        if (!media.thumbnail_url) {
            result.replaceChildren();
            return;
        }

        result.replaceChildren(
            el('div', { class: 'alert alert-success' },
                el('p', {}, `Konten "${media.title}" tersimpan. File dapat dibuka lewat URL dari API:`),
                el('a', { href: media.thumbnail_url, target: '_blank', rel: 'noopener' }, media.thumbnail_url),
                el('img', { class: 'preview-img', src: media.thumbnail_url, alt: `Thumbnail ${media.title}` }),
            ),
        );
    }

    fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        showPreview(file ? URL.createObjectURL(file) : null);
    });

    typeSelect.addEventListener('change', syncType);
    cancel.addEventListener('click', resetForm);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearFieldErrors(form);
        clearMessage(formMessage);
        setLoading(submit, true, 'Menyimpan...');

        const data = new FormData();
        const isDrama = form.elements.type.value === 'Drama';

        data.append('title', form.elements.title.value.trim());
        data.append('type', form.elements.type.value);
        data.append('genre', form.elements.genre.value.trim());
        data.append('year', form.elements.year.value);
        data.append('rating', form.elements.rating.value);
        data.append(isDrama ? 'episodes' : 'duration', isDrama ? form.elements.episodes.value : form.elements.duration.value);

        if (fileInput.files[0]) data.append('thumbnail', fileInput.files[0]);

        let endpoint = '/creator/media';
        if (editingId) {
            endpoint = `/creator/media/${editingId}`;
            data.append('_method', 'PATCH');
        }

        try {
            const response = await apiFetch(endpoint, { method: 'POST', body: data });
            const saved = response.data;
            const wasEditing = Boolean(editingId);

            resetForm();
            showUploaded(saved);
            toast(wasEditing ? 'Perubahan tersimpan' : 'Konten baru ditambahkan');

            if (!wasEditing) page = 1;
            load();
        } catch (error) {
            if (error.status === 422) {
                const rest = showFieldErrors(form, error.errors);
                if (rest.length) showMessage(formMessage, 'error', rest[0]);
            } else if (!handleForbidden(error, formMessage)) {
                showMessage(formMessage, 'error', error.message);
            }
        } finally {
            setLoading(submit, false);
            submit.textContent = editingId ? 'Simpan perubahan' : 'Simpan konten';
        }
    });

    resetForm();
    load();
}
