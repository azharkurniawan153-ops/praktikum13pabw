# Panduan Step by Step: SiPustaka Web (ReactJS + REST API Laravel)

Tugas Praktikum Modul 12, nomor 1. Project: `sipustaka_web_nim` (ganti `nim` dengan NIM kamu).

## A. Gambaran Alur

```
Halaman (pages/*)  ->  useAuth() (AuthContext)  ->  apiRequest() (api/client.js)  ->  REST API Laravel
        ^                                                                                   |
        +------------------------------ JSON / error (401,403,404,409,422) ----------------+
```

| Fitur | Halaman React | Endpoint Laravel | Perlu login |
|---|---|---|---|
| Registrasi | `/register` | `POST /api/auth/register` | tidak |
| Login | `/login` | `POST /api/auth/login` | tidak |
| Cek sesi saat refresh | AuthContext | `GET /api/auth/me` | ya |
| Logout | Navbar | `POST /api/auth/logout` | ya |
| Daftar buku | `/` | `GET /api/books` | tidak |
| Detail buku | `/books/:id` | `GET /api/books/{id}` | tidak |
| Sampul buku | `<img>` | `GET /api/books/{id}/cover` | tidak |
| Tambah buku (+sampul) | `/books/new` | `POST /api/books` (FormData) | ya |
| Ubah buku (+sampul) | `/books/:id/edit` | `POST /api/books/{id}` + `_method=PATCH` | ya |
| Hapus buku | detail buku | `DELETE /api/books/{id}` | ya |
| Pinjam buku | detail buku | `POST /api/loans` | ya |
| Daftar peminjaman saya | `/loans` | `GET /api/loans` | ya |
| Detail peminjaman | `/loans/:id` | `GET /api/loans/{id}` | ya |
| Tandai dikembalikan | `/loans`, `/loans/:id` | `PATCH /api/loans/{id}` `{status:"Dikembalikan"}` | ya |
| Hapus peminjaman | `/loans`, `/loans/:id` | `DELETE /api/loans/{id}` | ya |

## B. Langkah Pengerjaan

### Langkah 1 - Jalankan backend Laravel SiPustaka
1. Buka XAMPP Control Panel, Start **MySQL**.
2. Pastikan database `db_sipustaka` sudah ada (phpMyAdmin) dan migrasi sudah dijalankan:
   ```bash
   cd sipustaka_api_nim
   php artisan migrate
   php artisan serve
   ```
3. Buka `http://localhost:8000/api/books`. Harus tampil JSON (`[]` jika belum ada buku).
4. Tambahkan baris ini di `.env` Laravel (file `.env` bawaan zip API belum memilikinya):
   ```
   FRONTEND_URL=http://localhost:5173
   ```
   lalu:
   ```bash
   php artisan config:clear
   ```
   Catatan: `config/cors.php` pada API sudah mengizinkan `localhost` di port mana pun, jadi CORS tetap aman walaupun Vite memakai port selain 5173.

### Langkah 2 - Buat project React (Vite)
Ada dua cara, pilih salah satu.

**Cara 1 (sesuai modul, dari nol):**
```bash
npm create vite@latest sipustaka_web_nim -- --template react
cd sipustaka_web_nim
npm install
npm install react-router-dom @tailwindcss/vite tailwindcss
```
Lalu ganti isi `vite.config.js` dengan versi di zip, hapus `src/App.css`, `src/assets`, dan salin seluruh isi folder `src/` dari zip (menimpa file bawaan).

**Cara 2 (langsung pakai zip):**
```bash
cd sipustaka_web_nim
npm install
```

Jalankan dan pastikan halaman tampil:
```bash
npm run dev
```
Buka `http://localhost:5173`. Jika port berbeda (misal 5174), ubah `FRONTEND_URL` seperti Langkah 1 nomor 4.

### Langkah 3 - Struktur folder `src`
```
src/
├── api/client.js
├── auth/AuthContext.jsx
├── components/ (Alert, BookCover, Navbar, StatusBadge)
├── lib/format.js
├── pages/ (BooksPage, BookDetailPage, BookFormPage, LoansPage,
│           LoanDetailPage, LoginPage, RegisterPage, NotFoundPage)
├── routes/ProtectedRoute.jsx
├── App.jsx
├── index.css
└── main.jsx
```

### Langkah 4 - Alamat backend (`.env`)
Buat `.env` sejajar `package.json`:
```
VITE_API_URL=http://localhost:8000/api
```
Setiap `.env` diubah, hentikan lalu jalankan ulang `npm run dev`. (Gambar bukti: screenshot lokasi dan isi `.env`.)

### Langkah 5 - API client (`src/api/client.js`)
Satu fungsi `apiRequest(path, options)` dipakai untuk semua request auth, books, dan loans. Isinya:
- Header `Accept: application/json` selalu dikirim.
- `Authorization: Bearer <token>` otomatis ditambahkan bila `access_token` ada di localStorage.
- Jika `body` adalah `FormData`, `Content-Type` tidak ditulis manual (browser menambahkan boundary).
- `fetch` gagal total menghasilkan pesan "Tidak dapat terhubung ke server...".
- Error 422 digabung dari objek `errors` Laravel. Error 401, 403, 404, 409 memakai `message` dari Laravel (ada pesan cadangan).
- 401 pada request bertoken menghapus sesi (event `auth:expired`). Request login sengaja dikecualikan agar salah password tidak menghapus sesi.

### Langkah 6 - AuthContext (`src/auth/AuthContext.jsx`)
Menyimpan `token` dan `user`, menyediakan `login()`, `logout()`, dan `useAuth()`. Setiap token tersedia (termasuk saat halaman dimuat ulang), `GET /auth/me` dipanggil agar pengguna tetap login dan token yang kedaluwarsa dibersihkan. `logout()` memanggil `POST /auth/logout` lalu menghapus localStorage.

### Langkah 7 - ProtectedRoute (`src/routes/ProtectedRoute.jsx`)
Tanpa token, pengguna diarahkan ke `/login` dengan `state.from`, sehingga setelah login kembali ke halaman semula.

### Langkah 8 - `main.jsx`
Membungkus `<App />` dengan `BrowserRouter` lalu `AuthProvider`.

### Langkah 9 - Navbar
Tamu: menu Buku, Log in, Register. Sudah login: Buku, Peminjaman Saya, sapaan nama, **+ Tambah Buku**, Logout.

### Langkah 10 - Routing (`App.jsx`)
- Publik: `/`, `/books/:id`, `/login`, `/register`.
- Dibungkus `ProtectedRoute`: `/books/new`, `/books/:id/edit`, `/loans`, `/loans/:id`.
- `*` menampilkan 404 frontend.

### Langkah 11 - Styling (`index.css`)
Tailwind CSS v4 (`@import "tailwindcss"`), tema warna `primary`, dan kelas komponen (`btn-primary`, `input`, `card`, dst.).

### Langkah 12 - Registrasi (`RegisterPage.jsx`)
Kirim `{name, email, password}` ke `POST /auth/register`. Sukses (201) pindah ke `/login` dengan pesan. Pesan 409 "Email sudah terdaftar" dan 422 ditampilkan dari backend. Form memakai `noValidate` supaya validasi 422 dari Laravel dapat dites.

### Langkah 13 - Login dan Logout (`LoginPage.jsx`, Navbar)
`POST /auth/login` mengembalikan `access_token` dan `user`, disimpan lewat `login()`. Password salah menampilkan "Error 401: Email atau password salah".

### Langkah 14 - Daftar buku (`BooksPage.jsx`)
`GET /books` tanpa token. Kartu menampilkan sampul, judul, penulis, penerbit, tahun, dan stok. Ada kolom pencarian. Tombol **+ Tambah Buku** hanya muncul jika `token` ada.

### Langkah 15 - Detail buku, pinjam, hapus (`BookDetailPage.jsx`)
- Detail dapat dibuka tanpa login. ID tidak ada menampilkan "Error 404: Buku tidak ditemukan".
- Setelah login muncul **Pinjam Buku** (`POST /loans` `{book_id}`), **Edit Buku**, **Hapus Buku** (`DELETE`).
- Stok 0 menonaktifkan tombol pinjam. Bila tetap ditolak server, pesan 422 "Stok buku habis" tampil.

### Langkah 16 - Form buku dan upload sampul (`BookFormPage.jsx`)
Satu halaman untuk tambah dan edit.
- Semua data dikirim sebagai `FormData` dengan field file bernama **`cover`** (sesuai `$request->file('cover')`).
- Edit: `POST /books/{id}` dengan `_method=PATCH` (method spoofing).
- Hapus sampul tanpa mengganti: centang "Hapus sampul saat ini" (`remove_cover=1`).
- Pratinjau sampul baru memakai `URL.createObjectURL`; di mode edit, sampul lama dari `cover_url` tampil.
- Pemeriksaan file di frontend (jpg/jpeg/png, maks 2 MB) dikontrol konstanta `VALIDASI_FILE_DI_FRONTEND` di bagian atas file.
  - `true`: file salah langsung ditolak di frontend.
  - `false`: file dikirim apa adanya sehingga pesan 422 dari Laravel yang tampil. Pakai ini untuk screenshot pengujian "terlalu besar" dan "format salah" dari server. Setelah itu boleh dikembalikan ke `true`.

### Langkah 17 - Peminjaman (`LoansPage.jsx`, `LoanDetailPage.jsx`)
Dilindungi `ProtectedRoute`.
- `/loans`: daftar peminjaman milik sendiri (`GET /loans`) dengan tombol **Dikembalikan** (`PATCH`), **Hapus** (`DELETE`), dan **Detail**.
- `/loans/:id`: detail satu peminjaman. Dipakai untuk menguji 403: login sebagai akun B lalu buka `/loans/{id milik akun A}`. Laravel membalas 403 dan pesannya tampil di layar.
- Semua error dari Laravel tampil sebagai "Error <kode>: <pesan>".

### Langkah 18 - Halaman 404 (`NotFoundPage.jsx`)
Untuk URL frontend yang tidak terdaftar, misalnya `/abc`. Berbeda dari 404 API (buku tidak ada).

### Langkah 19 - Pengujian di browser
Siapkan dua akun (misalnya Budi dan Andi). Buka DevTools -> Network. Screenshot tiap pengujian (tampilan layar + tab Network berisi status code).

| No | Pengujian | Cara | Hasil yang diharapkan |
|---|---|---|---|
| 1 | Registrasi berhasil | `/register` data baru | 201, pindah ke login |
| 2 | Registrasi email sama | email yang sudah ada | 409 "Email sudah terdaftar" |
| 3 | Validasi 422 registrasi | password kurang dari 8 karakter | 422, pesan validasi |
| 4 | Login gagal | password salah | 401 "Email atau password salah" |
| 5 | Login berhasil | data benar | 200, navbar menampilkan nama |
| 6 | Tetap login saat refresh | tekan F5 | `GET /auth/me` 200 |
| 7 | Daftar & detail tanpa login | logout lalu buka `/` dan `/books/1` | tampil, tombol kelola tersembunyi |
| 8 | Protected route | logout lalu buka `/loans` | diarahkan ke `/login` |
| 9 | Tambah buku tanpa sampul | `/books/new` | 201 |
| 10 | Tambah buku dengan sampul | pilih jpg/png <= 2 MB | 201, sampul dan pratinjau tampil |
| 11 | Validasi 422 buku | kosongkan judul / tahun 3 digit / stok huruf | 422, pesan validasi |
| 12 | Sampul terlalu besar | set `VALIDASI_FILE_DI_FRONTEND=false`, pilih > 2 MB | 422 "Ukuran sampul maksimal 2 MB." (bila PHP menolak lebih dulu: pesan "Sampul gagal diunggah...") |
| 13 | Sampul format salah | set `false`, pilih .pdf/.gif (pilih "All files" di dialog) | 422 "Sampul harus berformat jpg, jpeg, atau png." |
| 14 | Ubah buku + ganti sampul | edit lalu pilih sampul baru | 200, sampul berubah |
| 15 | Hapus sampul | centang "Hapus sampul saat ini" | 200, tampil "Tanpa sampul" |
| 16 | Hapus buku | tombol Hapus Buku | 200, kembali ke daftar |
| 17 | Detail buku tidak ada | buka `/books/99999999` | 404 "Buku tidak ditemukan" |
| 18 | Pinjam buku | tombol Pinjam Buku | 201, stok berkurang 1 |
| 19 | Stok habis | pinjam sampai stok 0 | tombol nonaktif / 422 "Stok buku habis" |
| 20 | Tandai dikembalikan | `/loans` -> Dikembalikan | 200, status berubah, stok +1 |
| 21 | Hapus peminjaman | tombol Hapus | 200, baris hilang |
| 22 | Hak akses 403 | login akun B, buka `/loans/{id akun A}` | 403 "Anda tidak memiliki izin untuk peminjaman ini" |
| 23 | Logout | tombol Logout | `POST /auth/logout` 200, kembali tamu |
| 24 | Token tidak berlaku | hapus baris token di tabel `personal_access_tokens`, lalu buka `/loans` | 401, sesi dihapus, ke login |
| 25 | Server mati | hentikan `php artisan serve`, buka `/` | "Tidak dapat terhubung ke server" |
| 26 | Halaman 404 frontend | buka `/abc` | halaman 404 |

### Langkah 20 - Build produksi
```bash
npm run build
npm run preview
```
Pastikan build tanpa error, lalu cek daftar buku dan login di alamat preview.

## C. Pemetaan ke Format Laporan
1. **Sampul**: judul praktikum, nama, NIM, kelas, mata kuliah, dosen, prodi, tahun akademik, logo.
2. **Tujuan**: tulis dengan kalimat sendiri.
3. **Alat dan bahan**: versi Node.js, npm, Vite, React, React Router, Tailwind, VS Code, browser, XAMPP, Laravel, Postman (cek dengan `node -v`, `npm ls`, `php artisan --version`).
4. **Langkah praktikum**: Langkah 1-20 di atas beserta potongan kode dari file `src/`.
5. **Hasil dan dokumentasi**: screenshot tabel pengujian No. 1-26 + tab Network, tiap gambar diberi nomor dan keterangan.
6. **Analisis**: alur halaman -> AuthContext -> `apiRequest()` -> Laravel; masalah yang ditemui (CORS, 401, upload FormData, `_method=PATCH`) dan solusinya.
7. **Kesimpulan**.
8. **Lampiran**: link GitHub React dan Laravel (jangan unggah `node_modules`, `dist`, `.env`).
9. **Presentasi**.

## D. Masalah Umum
| Gejala | Penyebab | Solusi |
|---|---|---|
| "Tidak dapat terhubung ke server" padahal Laravel jalan | `VITE_API_URL` salah / `.env` belum dimuat ulang | cek isi `.env`, restart `npm run dev` |
| Error CORS di Console | origin frontend tidak diizinkan | isi `FRONTEND_URL`, `php artisan config:clear`, restart `php artisan serve` |
| Sampul tidak tampil | `APP_URL` Laravel tidak sama dengan alamat server | pastikan `APP_URL=http://localhost:8000` |
| Sampul > 2 MB langsung "gagal diunggah" | batas `upload_max_filesize` PHP (XAMPP default 2M) | wajar, pesan dari API ditampilkan |
| Login lalu langsung logout sendiri | token tidak valid di database | login ulang |
