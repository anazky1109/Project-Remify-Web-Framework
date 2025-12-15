# MySQL Database Setup untuk Remify

## Langkah 1: Buat Database dan Tabel

Copy semua kode SQL dari `schema.sql` ke MySQL client atau MySQL Workbench:

1. Buka MySQL command line atau MySQL Workbench
2. Connect ke MySQL server (default: root, localhost)
3. Copy-paste seluruh isi file `schema.sql`
4. Execute

Atau gunakan command line:
```bash
mysql -u root -p < remify-backend/schema.sql
```

## Langkah 2: Verifikasi Database

Setelah setup, verifikasi dengan:

```bash
mysql -u root -p

mysql> USE remify;
mysql> SHOW TABLES;
mysql> SELECT * FROM users;
```

Anda harus melihat:
- users table
- events table
- study_plans table
- reminders table

## Demo User
- Username: `demo`
- Password: `demo123`

## Environment Variables

Backend `.env` file sudah configure:
- `DB_HOST=127.0.0.1`
- `DB_USERNAME=root` (sesuaikan jika beda)
- `DB_PASSWORD=` (kosong jika no password)
- `DB_DATABASE=remify`

Jika username/password berbeda, edit `.env` file di `remify-backend/`

## Jalankan Backend

```bash
cd remify-backend
node server.js
```

Output:
```
✅ Remify backend running on http://localhost:5000
🗄️  Database: remify
📝 Environment: development

📋 Demo credentials:
   Username: demo
   Password: demo123
```

## Jalankan Frontend

```bash
cd remify-frontend
npm run dev
```

## Test

1. Buka http://localhost:5174
2. Click "Create Account" atau gunakan demo account
3. Register dengan data baru, atau login dengan:
   - Username: `demo`
   - Password: `demo123`
4. Buat event/study plan - akan tersimpan di database
5. Logout dan login ulang - data akan tetap ada!
