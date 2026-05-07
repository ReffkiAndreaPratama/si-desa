# 🏡 Sistem Informasi Desa (SI Desa)

Sistem informasi berbasis web untuk pengelolaan data dan layanan desa.

## 📋 Fitur

### Website Publik
- **Beranda** — Statistik penduduk, berita terbaru, layanan desa
- **Profil Desa** — Sejarah, visi misi, struktur organisasi
- **Berita & Pengumuman** — Informasi terkini desa
- **Layanan** — Persyaratan dan prosedur layanan administrasi

### Admin Panel
- **Dashboard** — Statistik penduduk dengan grafik visual
- **Data Penduduk** — CRUD lengkap, pencarian, filter, export CSV
- **Manajemen Berita** — Buat/edit/hapus berita dengan upload gambar
- **Surat Menyurat** — Generate surat keterangan + download PDF
- **Pengaturan Desa** — Profil, visi misi, struktur organisasi

## 🛠️ Tech Stack

- **Frontend**: React + Vite + Tailwind CSS + Recharts
- **Backend**: Node.js + Express
- **Database**: MySQL
- **Auth**: JWT

## 🚀 Cara Menjalankan

### Prasyarat
- Node.js v18+
- MySQL 5.7+ atau MariaDB
- npm

### 1. Setup Database

```sql
-- Buka MySQL dan jalankan:
mysql -u root -p < backend/src/config/init.sql
```

### 2. Konfigurasi Backend

Edit file `backend/.env`:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=si_desa
JWT_SECRET=your_secret_key
```

### 3. Install & Jalankan

**Windows:**
```
setup.bat   # Install dependencies
start.bat   # Jalankan aplikasi
```

**Manual:**
```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (terminal baru)
cd frontend
npm install
npm run dev
```

### 4. Akses Aplikasi

| URL | Keterangan |
|-----|-----------|
| http://localhost:3000 | Website Publik |
| http://localhost:3000/admin | Admin Panel |
| http://localhost:5000/api | API Backend |

## 🔐 Akun Default

| Username | Password | Role |
|----------|----------|------|
| admin | password | Admin |
| staff | password | Staff |

> ⚠️ **Ganti password setelah login pertama!**

## 📁 Struktur Proyek

```
si-desa/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── init.sql
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── index.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
├── setup.bat
├── start.bat
└── README.md
```

## 📊 API Endpoints

| Method | Endpoint | Keterangan |
|--------|----------|-----------|
| POST | /api/auth/login | Login |
| GET | /api/citizens | Daftar penduduk |
| POST | /api/citizens | Tambah penduduk |
| PUT | /api/citizens/:id | Edit penduduk |
| DELETE | /api/citizens/:id | Hapus penduduk |
| GET | /api/citizens/export | Export CSV |
| GET | /api/citizens/stats | Statistik |
| GET | /api/news | Daftar berita (publik) |
| POST | /api/news | Tambah berita |
| GET | /api/documents | Daftar surat |
| POST | /api/documents | Buat surat |
| GET | /api/documents/:id/pdf | Download PDF |
| GET | /api/village/profile | Profil desa |
| PUT | /api/village/profile | Update profil |
