# FlipPlay

Aplikasi katalog drama dan film. Backend berupa REST API Laravel 12 dengan autentikasi JWT dan role, frontend berupa HTML dan JavaScript murni.

Project praktikum Pemrograman Web, Demo Modul 4 sampai 6.

## Teknologi

- Backend: Laravel 12, MySQL, JWT (`php-open-source-saver/jwt-auth`)
- Frontend: HTML, CSS, JavaScript murni (ES module, `fetch`), tanpa build tool
- Pengujian API: Postman

## Fitur

- Register, login, logout, dan profil (JWT)
- Katalog media publik dengan pencarian, filter tipe, dan pagination
- Koleksi pribadi untuk pengguna yang login
- Creator Studio (CRUD konten dan upload thumbnail), khusus role `creator`
- Role `user` dan `creator`; menu dan halaman Creator Studio disembunyikan untuk `user`

## Akun demo

| Role | Email | Password |
|---|---|---|
| user | alice@flipplay.test | password |
| user | budi@flipplay.test | password |
| creator | creator@flipplay.test | password |

Akun baru dari halaman register selalu ber-role `user`. Akun creator hanya dibuat lewat seeder.

## Cara menggunakan fitur

### Register, login, dan logout

1. Buka halaman Daftar, isi nama, email, password, dan konfirmasi password, lalu klik Daftar Gratis.
2. Setelah berhasil, Anda diarahkan ke halaman Masuk. Login dengan email dan password tadi.
3. Klik Keluar di navbar untuk logout.

Jika isian tidak valid, pesan kesalahan muncul di bawah kolom yang bermasalah. Jika token sudah habis masa berlakunya, Anda dialihkan ke halaman Masuk dengan pesan sesi berakhir.

### Menjelajahi katalog

1. Buka Beranda dan gulir ke bagian Katalog populer. Konten terbaru tampil paling awal.
2. Ketik judul di kolom pencarian, atau pilih tipe (Drama atau Film) untuk menyaring.
3. Gunakan tombol halaman di bawah katalog untuk berpindah halaman.

### Koleksi pribadi (wajib login)

1. Klik + Koleksi pada kartu untuk menyimpan judul. Judul yang sudah tersimpan berlabel Sudah di koleksi.
2. Buka menu Koleksi Saya untuk melihat daftar simpanan.
3. Klik Hapus pada kartu untuk mengeluarkan judul dari koleksi.

### Creator Studio (khusus role creator)

1. Login dengan akun creator (`creator@flipplay.test`), lalu buka menu Creator Studio.
2. Isi form Tambah konten baru: judul, tipe, genre, tahun, rating, jumlah episode (untuk Drama) atau durasi (untuk Film), dan file thumbnail (jpg, jpeg, png, webp, maksimal 10 MB). Klik Simpan konten.
3. Untuk mengubah, klik Ubah pada daftar Konten saya, edit form, lalu klik Simpan perubahan. Kosongkan thumbnail jika gambar tidak ingin diganti. Klik Batal ubah untuk membatalkan.
4. Klik Hapus lalu setujui konfirmasi untuk menghapus konten.

Akun ber-role user tidak melihat menu Creator Studio. Jika alamat `creator.html` diketik langsung, pengguna dialihkan ke halaman Masuk. Di sisi backend, endpoint `/api/creator/media` membalas 403 untuk role selain creator.

## Instalasi backend

Syarat: PHP 8.2 atau lebih baru, Composer, MySQL (Laragon atau XAMPP).

```
git clone <url-repository>
cd flipplay-api
composer install
copy .env.example .env
php artisan key:generate
php artisan jwt:secret
```

Buka `.env`, sesuaikan `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, lalu buat database kosong dengan nama yang sama. Kemudian:

```
php artisan migrate --seed
php artisan storage:link
```

## Menjalankan

Backend (terminal pertama):

```
php artisan serve
```

API aktif di `http://127.0.0.1:8000/api`.

Frontend (folder `flipplay-frontend`), pilih salah satu:

- VS Code: pasang ekstensi Live Server, klik kanan `index.html`, pilih Open with Live Server (alamat `http://127.0.0.1:5500`).
- Terminal: `php -S 127.0.0.1:5500` di dalam folder `flipplay-frontend`.

Buka `http://127.0.0.1:5500/index.html`.

## Konfigurasi

| Lokasi | Pengaturan | Fungsi |
|---|---|---|
| `flipplay-frontend/js/config.js` | `API_BASE_URL` | Alamat API yang dipanggil frontend |
| `.env` | `CORS_ALLOWED_ORIGINS` | Alamat frontend yang diizinkan, pisahkan dengan koma |
| `.env` | `JWT_SECRET` | Kunci penandatangan token, dibuat dengan `php artisan jwt:secret` |
| `.env` | `DB_*` | Koneksi database |

Jika alamat frontend berubah (misalnya port lain), ubah `CORS_ALLOWED_ORIGINS`, lalu jalankan `php artisan config:clear`.

## Struktur folder

```
flipplay-api/
  app/Http/Controllers/   AuthController, MediaController, CreatorMediaController, CollectionController, UserController
  app/Http/Middleware/    CheckRole (pengecekan role)
  app/Http/Requests/      validasi register, login, media, koleksi
  app/Http/Resources/     bentuk JSON media dan user
  app/Models/             User, Media
  config/cors.php         aturan CORS
  database/               migration dan seeder
  routes/api.php          seluruh route API
flipplay-frontend/
  index.html              katalog publik
  login.html, register.html
  koleksi.html            koleksi pribadi (wajib login)
  creator.html            Creator Studio (wajib role creator)
  css/style.css
  js/                     config, api (apiFetch), auth, ui, dan script tiap halaman
```

## Dokumentasi API

- Daftar endpoint: lihat [API.md](API.md)
- Postman Collection: `FlipPlay_API_Modul6.postman_collection.json` (import ke Postman, jalankan folder A sampai D berurutan)

## Data awal dan reset

`php artisan migrate --seed` mengisi 3 akun (tabel akun demo di atas) dan 20 konten (10 drama, 10 film) tanpa cover.
Cover diunggah sendiri lewat Creator Studio (login sebagai creator, lalu ubah konten dan pilih file gambar), sehingga
`php artisan storage:link` wajib sudah dijalankan.

Untuk mengembalikan database ke kondisi awal:

```
php artisan migrate:fresh --seed
```

Perintah ini menghapus semua tabel dan akun lain yang pernah dibuat. Jika hanya ingin memperbarui data konten tanpa
menghapus akun: `php artisan db:seed --class=MediaSeeder`.

Data konten (tahun, rating, jumlah episode, durasi) adalah data contoh untuk demo.
