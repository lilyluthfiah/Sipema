# SIPEMA Backend

Backend API untuk **SIPEMA** (Sistem Informasi Pengelolaan Meeting dan Tindak Lanjut), dibangun terpisah
dari frontend Vite yang sudah ada di root repository.

## Teknologi

- **Next.js** (API Route Handlers, App Router)
- **TypeScript**
- **MySQL** dengan driver **mysql2**

## Struktur Folder

```
server/
├── app/                 # App Router Next.js
│   ├── api/             # Route handler autentikasi dan meeting
│   ├── layout.tsx       # Root layout minimal
│   └── page.tsx         # Halaman info server
├── lib/
│   └── db.ts            # Connection pool MySQL (mysql2/promise)
├── database/            # Tempat file SQL (schema/migration/seed)
├── types/               # Tipe TypeScript bersama
├── scripts/             # Script utilitas backend
├── .env.example         # Contoh variabel environment (tanpa kredensial asli)
├── next.config.ts
├── tsconfig.json
└── package.json
```

## Persiapan

1. Masuk ke folder backend:

   ```bash
   cd server
   ```

2. Install dependency:

   ```bash
   npm install
   ```

3. Salin environment lalu isi nilai database dan `SESSION_SECRET`:

   ```bash
   cp .env.example .env.local
   ```

   Variabel yang tersedia:

   | Variabel              | Keterangan                       |
   | --------------------- | -------------------------------- |
   | `DB_HOST`             | Host MySQL                       |
   | `DB_PORT`             | Port MySQL (default `3306`)      |
   | `DB_USER`             | User database                    |
   | `DB_PASSWORD`         | Password database                |
   | `DB_NAME`             | Nama database SIPEMA             |
   | `DB_CONNECTION_LIMIT` | Jumlah koneksi pool (default 10) |
   | `SESSION_SECRET`      | Secret acak panjang untuk session cookie |

4. Jalankan server development:

   ```bash
   npm run dev
   ```

   Server berjalan di `http://localhost:3000`.

## Perintah

| Perintah          | Fungsi                            |
| ----------------- | --------------------------------- |
| `npm run dev`     | Menjalankan server development    |
| `npm run build`   | Build produksi                    |
| `npm run start`   | Menjalankan hasil build           |
| `npm run typecheck` | Pengecekan tipe TypeScript      |

## Database meeting

Setelah tabel `roles` dan `users` dari `database/schema.sql` tersedia,
terapkan migrasi `database/user-management.sql` untuk menambahkan metadata
divisi pada tabel `users` yang sudah ada. Migrasi ini tidak membuat tabel baru.

Selanjutnya terapkan migrasi `database/meetings.sql` pada database yang sama. Migrasi ini
membuat `meetings` dan `meeting_participants`; peserta mereferensikan akun aktif
dengan role `Karyawan` dari tabel `users`. Migrasi tidak dijalankan otomatis.

Setelah migrasi meeting diterapkan, terapkan `database/follow-ups.sql`.
Tabel tindak lanjut mereferensikan meeting dan pengguna, dengan status
`belum_dimulai`, `proses`, atau `selesai`.

Untuk menyimpan konfigurasi hak akses Admin, terapkan migrasi
`database/role-permissions.sql` setelah tabel `roles` tersedia. Migrasi ini
menambah tabel konfigurasi dan mengisi nilai awal tanpa menimpa izin yang sudah
tersimpan.

## Endpoint meeting

Semua endpoint memakai session cookie SIPEMA. Frontend Vite di root meneruskan
path `/api` ke backend lokal di port 3000.

| Method | Path | Akses |
| ------ | ---- | ----- |
| `GET` | `/api/meetings` | Admin/Sekretaris: semua meeting; Karyawan: meeting yang diikutinya |
| `POST` | `/api/meetings` | Admin, Sekretaris |
| `GET` | `/api/meetings/:id` | Admin/Sekretaris; Karyawan peserta meeting |
| `PUT` | `/api/meetings/:id` | Admin, Sekretaris |
| `DELETE` | `/api/meetings/:id` | Admin |
| `GET` | `/api/meetings/:id/participants` | Role yang berhak melihat meeting |
| `GET` | `/api/employees` | Admin, Sekretaris; hanya karyawan aktif |
| `GET` | `/api/users` | Admin |
| `POST` | `/api/users` | Admin |
| `PUT` | `/api/users/:id` | Admin |
| `DELETE` | `/api/users/:id` | Admin; akun Admin tidak dapat dihapus |
| `GET` | `/api/follow-ups` | Admin/Sekretaris: semua; Karyawan: tugas yang ditugaskan kepadanya |
| `POST` | `/api/follow-ups` | Admin, Sekretaris |
| `GET` | `/api/follow-ups/:id` | Admin/Sekretaris; Karyawan PIC tugas tersebut |
| `PUT` | `/api/follow-ups/:id` | Admin, Sekretaris |
| `PATCH` | `/api/follow-ups/:id` | Karyawan PIC, hanya memperbarui status |
| `GET` | `/api/admin/dashboard-stats` | Admin |
| `GET` | `/api/admin/permissions` | Admin |
| `PUT` | `/api/admin/permissions` | Admin |

`GET /api/meetings` menerima filter `search`, `date` (`YYYY-MM-DD`), `status`
(`terjadwal`, `berlangsung`, `selesai`, `dibatalkan`), `month`, `year`, dan
`type` (`offline` atau `online`).

`GET /api/admin/dashboard-stats?month=YYYY-MM` menghitung meeting pada bulan
tersebut, tindak lanjut belum selesai, tindak lanjut selesai, dan seluruh akun
pengguna langsung dari database.

Koneksi database dibuka lewat connection pool di `lib/db.ts`. Jangan
menambahkan kredensial ke source control.
