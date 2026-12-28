# FlipPlay Frontend

Frontend HTML dan JavaScript murni untuk FlipPlay REST API. Panduan lengkap instalasi backend, akun demo, dan struktur project ada di README backend (`flipplay-api/README.md`).

## Menjalankan

1. Jalankan backend: `php artisan serve` (alamat `http://127.0.0.1:8000`).
2. Buka folder ini di VS Code, klik kanan `index.html`, pilih **Open with Live Server** (alamat `http://127.0.0.1:5500`).
   Alternatif: `php -S 127.0.0.1:5500` di dalam folder ini.
3. Buka `http://127.0.0.1:5500/index.html`.

Modul JavaScript (`type="module"`) tidak jalan jika `index.html` dibuka langsung dengan klik ganda. Wajib lewat server seperti di atas.

## Konfigurasi

Alamat API ada di satu tempat: `js/config.js`.

```js
export const API_BASE_URL = 'http://127.0.0.1:8000/api';
```

Pakai `127.0.0.1` secara konsisten (bukan `localhost`) agar URL gambar dari API cocok. Jika frontend berjalan di alamat lain, tambahkan alamat itu ke `CORS_ALLOWED_ORIGINS` di `.env` backend.

## Halaman

| File | Isi | Akses |
|---|---|---|
| index.html | Katalog, pencarian, filter, pagination, tombol tambah ke koleksi | Publik |
| login.html, register.html | Login dan registrasi | Publik |
| koleksi.html | Koleksi pribadi | Login |
| creator.html | Creator Studio: tambah, ubah, hapus konten, upload thumbnail | Role creator |

## Struktur js/

| File | Fungsi |
|---|---|
| config.js | Base URL API |
| api.js | `apiFetch` (token, base URL, pengecekan error), penyimpanan sesi, penanganan 401 |
| auth.js | Menu sesuai role, route guard, logout |
| ui.js | Pembangun elemen aman (tanpa innerHTML), pesan, loading, error per field, pagination |
| home.js, koleksi.js, creator.js, login.js, register.js | Logika tiap halaman |
