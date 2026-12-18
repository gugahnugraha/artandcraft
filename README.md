# artandcraft.id — Platform Jasa Cetak 3D & Custom Figurine

Platform web **API-first** untuk jasa printing 3D (`artandcraft.id`) menggunakan **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Neon Postgres** (metadata), dan **Object Storage S3-compatible / Cloudflare R2** (foto pelanggan, bukti bayar, dan thumbnail model). Dirancang agar siap dikembangkan ke **Android / iOS** (misalnya React Native / Expo) dengan memakai ulang endpoint `/api/...`.

## Fitur MVP
- **Beranda (`/`):** Showcase studio, jalur ganda (*Upload Foto Jadi Figurine* & *Galeri Model*), alur 4 langkah, dan panduan material.
- **Galeri Model (`/gallery` & `/gallery/[slug]`):** Filter kategori, pencarian, pilih ukuran (10/15/20 cm), material (PLA+ / Resin HD 8K / Resin Tough), dan finishing (Raw / Primer / Hand-Painted) dengan kalkulator harga real-time.
- **Custom Figurine dari Foto (`/custom`):** Upload 1–4 foto personal ke Object Storage (presigned PUT ke Cloudflare R2/S3 atau fallback lokal saat dev), pilih gaya (*Chibi, Stylized, Portrait Bust, Realistic*), ukuran, material, finishing, dan catatan.
- **Keranjang & Checkout (`/checkout`):** Validasi harga ulang otomatis di server, form alamat Indonesia, estimasi ongkir otomatis berdasarkan berat & zona provinsi.
- **Lacak Pesanan (`/orders` & `/orders/[code]`):** Timeline status cetak 3D dari pembayaran hingga nomor resi pengiriman, lengkap dengan upload bukti pembayaran.
- **Dashboard Admin (`/admin`):** Ringkasan KPI, verifikasi bukti bayar, lihat foto referensi pelanggan, ubah status produksi & input resi, serta kelola galeri model 3D.

## Menjalankan Secara Lokal (Zero Setup)
Secara default, jika `DATABASE_URL` dan kredensial `S3_*` belum diisi, aplikasi otomatis berjalan memakai:
- Metadata lokal: `.data/store.json`
- Upload file lokal: `.data/uploads/` (di-stream aman lewat `/api/files/...`)

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.
- **Demo Pesanan:** `/orders/AC-DEMO-2026`
- **Akun Admin Dev:** `admin@artandcraft.id` / `artandcraft123` (ubah lewat `.env.local` sebelum production!)

---

## Panduan Production: GitHub → Neon → Cloudflare R2 → Vercel → `artandcraft.id`

### 1. Simpan Repository ke GitHub
1. Buat repository baru di GitHub (misal `artandcraft`).
2. Hubungkan repo lokal lalu push:
   ```bash
   git remote add origin https://github.com/<username>/artandcraft.git
   git branch -M main
   git push -u origin main
   ```

### 2. Setup Neon Postgres (Metadata Database)
1. Buat proyek baru di [console.neon.tech](https://console.neon.tech).
2. Salin **pooled connection string** ke `DATABASE_URL` di `.env.local` (dan nanti di Vercel Environment Variables).
3. Jalankan migrasi skema & seed data awal:
   ```bash
   npm run db:push
   npm run db:seed
   ```

### 3. Setup Object Storage (Cloudflare R2 Direkomendasikan)
Cloudflare R2 kompatibel S3, **0 biaya egress**, dan satu ekosistem dengan DNS `artandcraft.id`.
1. Buat bucket di Cloudflare Dashboard → **R2** (misal `artandcraft-uploads`).
2. Atur **CORS Policy** agar browser dapat upload presigned PUT dari `https://artandcraft.id` (dan `http://localhost:3000` saat dev):
   ```json
   [
     {
       "AllowedOrigins": ["https://artandcraft.id", "https://www.artandcraft.id", "http://localhost:3000"],
       "AllowedMethods": ["GET", "PUT", "HEAD"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
3. Buat **R2 API Token** (Object Read & Write) dan isi variabel berikut:
   - `S3_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com`
   - `S3_REGION=auto`
   - `S3_BUCKET=artandcraft-uploads`
   - `S3_ACCESS_KEY_ID=...`
   - `S3_SECRET_ACCESS_KEY=...`
   - `S3_PUBLIC_BASE_URL=https://cdn.artandcraft.id` *(opsional jika memakai custom domain publik untuk thumbnail)*

### 4. Deploy ke Vercel
1. Import repository GitHub ke [vercel.com](https://vercel.com).
2. Isi semua Environment Variables sesuai `.env.example`:
   - `NEXT_PUBLIC_APP_URL=https://artandcraft.id`
   - `DATABASE_URL` (Neon Postgres)
   - `SESSION_SECRET` (generate acak min. 32 karakter)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`
   - `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
   - `BANK_NAME`, `BANK_ACCOUNT_NUMBER`, `BANK_ACCOUNT_HOLDER`, `WHATSAPP_ADMIN`
3. Deploy!

### 5. Hubungkan Custom Domain `artandcraft.id` lewat Cloudflare
1. Di Vercel → **Settings → Domains**, tambahkan `artandcraft.id` dan `www.artandcraft.id`.
2. Di Cloudflare → **DNS → Records**:
   - `A` record `@` → IP dari Vercel (biasanya `76.76.21.21` atau nilai yang ditampilkan Vercel)
   - `CNAME` record `www` → `cname.vercel-dns.com`
3. Atur SSL/TLS Cloudflare ke mode **Full (strict)** agar tidak terjadi redirect loop.

---

## Arsitektur Siap Ekspansi Android / iOS
Seluruh logika backend terekspos sebagai REST API JSON (`/api/models`, `/api/uploads/presign`, `/api/orders`, `/api/orders/[code]`, `/api/auth/login`). Endpoint auth juga mengembalikan `accessToken` JWT dan mendukung header `Authorization: Bearer <token>`, sehingga aplikasi mobile React Native / Expo di masa depan dapat langsung memakai backend yang sama tanpa refactor besar.

## Cek Status Konfigurasi
Akses `GET /api/health` untuk memverifikasi driver aktif (`database: "neon" | "local"`, `objectStorage: "s3" | "local"`).
