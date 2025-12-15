# Remify - Laravel Backend Setup Guide

## Overview
Remify adalah aplikasi study planning yang dibangun dengan:
- **Backend**: Laravel 9 (PHP)
- **Frontend**: React 18 + Vite
- **Database**: MySQL
- **Authentication**: Laravel Sanctum

## Prerequisites
- PHP 8.0.2 atau lebih tinggi
- Composer
- MySQL/MariaDB
- Node.js & npm

## Installation

### 1. Setup Backend (Laravel)

#### Step 1: Install Dependencies
```bash
cd remify-backend
composer install
```

#### Step 2: Generate Application Key
```bash
php artisan key:generate
```

#### Step 3: Setup Database
```bash
# Buat database MySQL
mysql -u root -p
> CREATE DATABASE remify;
> EXIT;

# Jalankan migrations
php artisan migrate

# (Optional) Seed demo data
php artisan db:seed
```

#### Step 4: Install Sanctum (API Authentication)
```bash
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate
```

#### Step 5: Configure CORS
Edit `config/cors.php` dan pastikan frontend URLs ditambahkan:
```php
'allowed_origins' => [
    'http://localhost:5173',
    'http://localhost:5174',
],
```

#### Step 6: Start Laravel Server
```bash
php artisan serve
# Server akan berjalan di http://localhost:8000
```

### 2. Setup Frontend (React)

```bash
cd remify-frontend
npm install
npm run dev
# Frontend akan berjalan di http://localhost:5174
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Daftar user baru
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout (requires auth)
- `POST /api/auth/verify` - Verify token (requires auth)

### Events
- `GET /api/events` - List events (requires auth)
- `POST /api/events` - Create event (requires auth)
- `PUT /api/events/{id}` - Update event (requires auth)
- `DELETE /api/events/{id}` - Delete event (requires auth)

### Study Plans
- `GET /api/study-plans` - List study plans (requires auth)
- `POST /api/study-plans` - Create study plan (requires auth)
- `PUT /api/study-plans/{id}` - Update study plan (requires auth)
- `DELETE /api/study-plans/{id}` - Delete study plan (requires auth)

### Reminders
- `GET /api/reminders` - List reminders (requires auth)
- `POST /api/reminders` - Create reminder (requires auth)
- `PUT /api/reminders/{id}` - Update reminder (requires auth)
- `DELETE /api/reminders/{id}` - Delete reminder (requires auth)

## Demo Account
- Username: `demo`
- Password: `demo123`

Note: Demo account akan otomatis di-seed jika menggunakan `php artisan db:seed`

## Project Structure

```
remify-backend/
├── app/
│   ├── Http/
│   │   └── Controllers/Api/
│   │       ├── AuthController.php
│   │       ├── EventController.php
│   │       ├── StudyPlanController.php
│   │       └── ReminderController.php
│   └── Models/
│       ├── User.php
│       ├── Event.php
│       ├── StudyPlan.php
│       └── Reminder.php
├── database/
│   ├── migrations/
│   │   ├── create_users_table.php
│   │   ├── create_events_table.php
│   │   ├── create_study_plans_table.php
│   │   └── create_reminders_table.php
│   └── seeders/
└── routes/
    └── api.php

remify-frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── context/
│   ├── services/
│   ├── config/
│   └── App.jsx
```

## Troubleshooting

### 1. CORS Errors
- Pastikan frontend URLs ada di `config/cors.php`
- Pastikan CORS middleware aktif di `app/Http/Kernel.php`

### 2. Database Connection Error
- Check `.env` database credentials
- Pastikan MySQL service running
- Run `php artisan migrate` untuk create tables

### 3. Token Not Working
- Clear browser localStorage dan cache
- Pastikan token disimpan dengan header `Authorization: Bearer {token}`
- Check Sanctum configuration di `config/sanctum.php`

### 4. 401 Unauthorized
- Token mungkin expired atau invalid
- Login ulang untuk mendapatkan token baru
- Check Authorization header di API requests

## Development Tips

### Create New Model with Controller
```bash
php artisan make:model ModelName -c -m
```

### Run Database Seeds
```bash
php artisan db:seed
# atau specific seeder:
php artisan db:seed --class=UsersSeeder
```

### View Database Records
```bash
php artisan tinker
> App\Models\User::all();
```

### Clear Cache
```bash
php artisan cache:clear
php artisan config:clear
php artisan view:clear
```

## Next Steps

1. ✅ Backend setup dengan Laravel
2. ✅ Frontend setup dengan React
3. ✅ Database structure created
4. ✅ API endpoints defined
5. Deploy ke production (AWS, Heroku, DigitalOcean, dll)
