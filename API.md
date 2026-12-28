# Dokumentasi Endpoint FlipPlay API

Base URL: `http://127.0.0.1:8000/api`

Kirim header `Accept: application/json`. Untuk endpoint yang butuh token, tambahkan `Authorization: Bearer <token>`.

## Daftar endpoint

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | /api/auth/register | Tidak | - | Mendaftarkan akun baru (role otomatis `user`) |
| POST | /api/auth/login | Tidak | - | Login, mengembalikan token JWT |
| GET | /api/auth/me | Bearer | user, creator | Profil pengguna yang sedang login |
| POST | /api/auth/logout | Bearer | user, creator | Logout, token masuk blacklist |
| GET | /api/media | Tidak | - | Daftar media, terbaru dulu, 10 per halaman. Query: `search`, `type`, `page` |
| GET | /api/media/{id} | Tidak | - | Detail satu media |
| GET | /api/users | Bearer | user, creator | Daftar pengguna beserta jumlah koleksi |
| GET | /api/users/{id} | Bearer | user, creator | Detail pengguna beserta koleksinya |
| GET | /api/me/collection | Bearer | user, creator | Koleksi milik pengguna yang login |
| POST | /api/me/collection | Bearer | user, creator | Menambah media ke koleksi (`media_id`) |
| DELETE | /api/me/collection/{id} | Bearer | user, creator | Menghapus media dari koleksi |
| GET | /api/creator/media | Bearer | creator | Daftar konten Creator Studio |
| GET | /api/creator/media/{id} | Bearer | creator | Detail konten |
| POST | /api/creator/media | Bearer | creator | Menambah konten (form-data, mendukung upload `thumbnail`) |
| PATCH | /api/creator/media/{id} | Bearer | creator | Mengubah konten (JSON tanpa file) |
| POST | /api/creator/media/{id} | Bearer | creator | Mengubah konten dengan file: kirim form-data dengan field `_method` bernilai `PATCH` |
| DELETE | /api/creator/media/{id} | Bearer | creator | Menghapus konten beserta file thumbnail |

## Body request

Register (JSON):

```json
{ "name": "Citra", "email": "citra@flipplay.test", "password": "password123" }
```

Login (JSON):

```json
{ "email": "alice@flipplay.test", "password": "password" }
```

Respons login (200):

```json
{
  "message": "Login berhasil",
  "user": { "id": 1, "name": "Alice", "email": "alice@flipplay.test", "role": "user" },
  "token": "eyJ0eXAiOiJKV1Qi...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

Tambah konten (form-data):

| Field | Wajib | Aturan |
|---|---|---|
| title | Ya | teks, maksimal 255, unik |
| type | Ya | `Drama` atau `Film` |
| genre | Ya | teks, maksimal 100 |
| year | Ya | angka 1900 sampai 2100 |
| rating | Ya | angka 0 sampai 10 |
| episodes | Ya jika Drama | bilangan bulat minimal 1 |
| duration | Ya jika Film | bilangan bulat minimal 1 (menit) |
| thumbnail | Tidak | gambar jpg, jpeg, png, atau webp, maksimal 10 MB |

Respons konten (201 atau 200):

```json
{
  "data": {
    "id": 6,
    "title": "Squid Game",
    "type": "Drama",
    "genre": "Thriller",
    "year": 2021,
    "rating": 8,
    "episodes": 9,
    "thumbnail_path": "thumbnails/abc123.jpg",
    "thumbnail_url": "http://127.0.0.1:8000/storage/thumbnails/abc123.jpg",
    "users": []
  }
}
```

## Kode status

| Status | Arti | Contoh |
|---|---|---|
| 200 | Berhasil | Login, lihat data, ubah, hapus |
| 201 | Data dibuat | Register, tambah konten, tambah koleksi |
| 401 | Belum login atau token tidak valid | Tanpa token, token kedaluwarsa, token sudah logout, password salah |
| 403 | Role tidak berhak | User biasa membuka `/api/creator/media` |
| 404 | Data tidak ditemukan | ID media tidak ada |
| 409 | Bentrok data | Media sudah ada di koleksi |
| 422 | Validasi gagal | Respons berisi `errors` per field |

Contoh respons 422:

```json
{
  "message": "Judul media wajib diisi",
  "errors": { "title": ["Judul media wajib diisi"] }
}
```
