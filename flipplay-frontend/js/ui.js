import { takeFlash } from './api.js';

export function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);

    for (const [key, value] of Object.entries(props)) {
        if (value === null || value === undefined || value === false) continue;

        if (key === 'class') {
            node.className = value;
        } else if (key.startsWith('on')) {
            node.addEventListener(key.slice(2).toLowerCase(), value);
        } else {
            node.setAttribute(key, value === true ? '' : value);
        }
    }

    for (const child of children.flat()) {
        if (child === null || child === undefined || child === false) continue;
        node.append(child.nodeType ? child : document.createTextNode(String(child)));
    }

    return node;
}

export function showMessage(container, type, message) {
    container.replaceChildren(el('div', { class: `alert alert-${type}`, role: 'alert' }, message));
}

export function clearMessage(container) {
    container.replaceChildren();
}

export function renderFlash(container) {
    const flash = takeFlash();
    if (flash) showMessage(container, flash.type, flash.message);
    return Boolean(flash);
}

export function setLoading(button, loading, loadingText) {
    if (loading) {
        button.dataset.label = button.textContent;
        button.textContent = loadingText;
        button.disabled = true;
    } else {
        button.textContent = button.dataset.label || button.textContent;
        button.disabled = false;
    }
}

export function clearFieldErrors(form) {
    form.querySelectorAll('[data-error-for]').forEach((node) => {
        node.textContent = '';
    });
    form.querySelectorAll('.invalid').forEach((node) => node.classList.remove('invalid'));
}

export function showFieldErrors(form, errors) {
    let unmatched = [];

    for (const [field, messages] of Object.entries(errors)) {
        const target = form.querySelector(`[data-error-for="${field}"]`);
        const input = form.querySelector(`[name="${field}"]`);

        if (target) {
            target.textContent = messages[0];
            input?.classList.add('invalid');
        } else {
            unmatched = unmatched.concat(messages);
        }
    }

    return unmatched;
}

export function toast(message, type = 'success') {
    let stack = document.getElementById('toast-stack');

    if (!stack) {
        stack = el('div', { id: 'toast-stack', class: 'toast-stack' });
        document.body.append(stack);
    }

    const node = el('div', { class: `toast toast-${type}`, role: 'status' }, message);
    stack.append(node);
    setTimeout(() => node.remove(), 3500);
}

export function thumbBox(media) {
    if (media.thumbnail_url) {
        return el('img', { class: 'thumb', src: media.thumbnail_url, alt: `Thumbnail ${media.title}`, loading: 'lazy' });
    }

    return el('div', { class: 'thumb thumb-empty', 'aria-hidden': 'true' }, media.title.charAt(0).toUpperCase());
}

export function detailText(media) {
    const extra = media.type === 'Drama'
        ? (media.episodes ? `${media.episodes} episode` : null)
        : (media.duration ? `${media.duration} menit` : null);

    return [media.genre, media.year, extra].filter(Boolean).join(' · ');
}

export function renderPagination(container, meta, onPage) {
    container.replaceChildren();

    if (!meta || meta.last_page <= 1) return;

    container.append(
        el('button', {
            class: 'btn btn-ghost',
            type: 'button',
            disabled: meta.current_page <= 1,
            onClick: () => onPage(meta.current_page - 1),
        }, 'Sebelumnya'),
        el('span', { class: 'page-info' }, `Halaman ${meta.current_page} dari ${meta.last_page}`),
        el('button', {
            class: 'btn btn-ghost',
            type: 'button',
            disabled: meta.current_page >= meta.last_page,
            onClick: () => onPage(meta.current_page + 1),
        }, 'Berikutnya'),
    );
}
