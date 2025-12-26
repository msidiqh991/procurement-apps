# Procurement System

Sistem Procurement berbasis web dengan backend Go (Fiber) dan frontend jQuery. Aplikasi ini memungkinkan manajemen pembelian, supplier, dan item dengan autentikasi JWT.

## 🛠️ Teknologi

### Backend
- **Go 1.25.5**
- **Fiber v2** - Web framework
- **GORM** - ORM untuk database
- **PostgreSQL** - Database
- **JWT** - Autentikasi

### Frontend
- **HTML5**
- **jQuery** - DOM manipulation dan AJAX
- **Bootstrap** - UI framework

## 📦 Prasyarat

Pastikan sudah terinstall:
- [Go](https://golang.org/dl/) (versi 1.25.5 atau lebih baru)
- [PostgreSQL](https://www.postgresql.org/download/) (versi 12 atau lebih baru)
- Browser modern (Chrome, Firefox, Edge, dll)

## 🚀 Cara Menjalankan Aplikasi

### 1. Setup Database

Buat database PostgreSQL baru:

```bash
# Masuk ke PostgreSQL
psql -U postgres

# Buat database
CREATE DATABASE procurement_db;

# Keluar dari PostgreSQL
\q
```

### 2. Setup Backend

```bash
# Masuk ke folder backend
cd backend

# Install dependencies
go mod download

# Salin file .env.example (jika ada) atau buat file .env baru
# Edit file .env sesuai konfigurasi Anda
```

**Konfigurasi file `.env`:**

```env
APP_PORT=8080
APP_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_NAME=procurement_db

JWT_SECRET=your_secret_key_here
WEBHOOK_URL=https://webhook.site/your-webhook-id
```

> ⚠️ **Penting**: Ganti `DB_PASSWORD` dengan password PostgreSQL Anda dan `JWT_SECRET` dengan string rahasia yang kuat.

**Jalankan backend:**

```bash
# Dari folder backend
go run main.go
```

Backend akan berjalan di `http://localhost:8080`

### 3. Setup Frontend

Frontend menggunakan HTML + jQuery murni, **tidak memerlukan instalasi atau build process**.

**Cara menjalankan:**

**Opsi 1: Buka langsung di browser (Paling Mudah)**
```bash
# Cukup buka file login.html di browser
# Klik kanan pada file frontend/login.html -> Open with -> Browser pilihan Anda
```

**Opsi 2: Menggunakan Live Server (Recommended untuk development)**
- Jika menggunakan VS Code, install extension "Live Server"
- Klik kanan pada `login.html` -> "Open with Live Server"

### 4. Akses Aplikasi

1. Buka `login.html` di browser (atau akses `http://localhost:3000/login.html` jika menggunakan server)
2. Login dengan kredensial default (akan dibuat otomatis saat migrasi database)
3. Mulai menggunakan aplikasi!

### Migrasi Database
Database akan otomatis di-migrate saat aplikasi pertama kali dijalankan. Model yang akan dibuat:
- `users` - Data pengguna
- `items` - Data item/produk
- `suppliers` - Data supplier
- `purchasings` - Header transaksi pembelian
- `purchasing_details` - Detail item dalam pembelian


**Happy Coding! 🚀**
