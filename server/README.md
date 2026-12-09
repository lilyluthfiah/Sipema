# SIPEMA Backend

Backend API untuk **SIPEMA** (Sistem Pencatatan Meeting), dibangun terpisah
dari frontend Vite yang sudah ada di root repository.

## Teknologi

- **Next.js** (API Route Handlers, App Router)
- **TypeScript**
- **MySQL** dengan driver **mysql2**

## Struktur Folder

```
server/
├── app/                 # App Router Next.js
│   ├── api/             # Tempat route handler API (belum ada endpoint)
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

3. Salin environment lalu isi nilai database:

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

## Catatan

- Backend ini **belum** memiliki fitur Login maupun endpoint API lain.
  Endpoint dapat ditambahkan pada `app/api/<nama>/route.ts`.
- Koneksi database dibuka lewat connection pool di `lib/db.ts`.
- Backend berdiri sendiri dan **tidak mengubah** kode frontend yang sudah ada.
