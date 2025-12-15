#!/usr/bin/env php
<?php

// Simple Laravel Setup Script for Windows
$backendPath = __DIR__ . '/remify-backend';
$frontendPath = __DIR__ . '/remify-frontend';

echo "====== REMIFY - Laravel Auto Setup ======\n\n";

// Check if we can run PHP commands
echo "[1] Checking PHP environment...\n";
$phpVersion = phpversion();
echo "✅ PHP Version: $phpVersion\n\n";

// Check composer
echo "[2] Checking Composer...\n";
$composerPath = 'composer --version';
$composerOutput = shell_exec($composerPath . ' 2>&1');
if (strpos($composerOutput, 'Composer') !== false) {
    echo "✅ Composer is installed\n";
    echo "   $composerOutput";
} else {
    echo "❌ Composer not found. Please install Composer first.\n";
    exit(1);
}

// Change to backend directory
echo "\n[3] Installing Laravel dependencies...\n";
chdir($backendPath);
echo "Current directory: " . getcwd() . "\n";

if (file_exists('composer.json')) {
    echo "✅ composer.json found\n";
    echo "Running: composer install\n";
    system('composer install --no-interaction');
    echo "✅ Dependencies installed\n";
} else {
    echo "❌ composer.json not found!\n";
    exit(1);
}

// Generate app key
echo "\n[4] Generating Laravel APP_KEY...\n";
if (file_exists('artisan')) {
    system('php artisan key:generate --force 2>&1');
    echo "✅ APP_KEY generated\n";
} else {
    echo "⚠️  artisan file not found\n";
}

// Run migrations
echo "\n[5] Setting up database...\n";
echo "Note: Make sure MySQL is running and database 'remify' exists\n";
echo "      Or create it with: mysql -u root -p -e 'CREATE DATABASE remify;'\n";

if (file_exists('.env')) {
    echo "✅ .env file exists\n";
    
    // Try to run migrations
    echo "Running migrations...\n";
    system('php artisan migrate --force 2>&1');
    echo "✅ Migrations completed\n";
} else {
    echo "⚠️  .env file not found\n";
}

// Setup Sanctum
echo "\n[6] Setting up Laravel Sanctum...\n";
system('php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider" --force 2>&1');
system('php artisan migrate --force 2>&1');
echo "✅ Sanctum setup completed\n";

echo "\n====== Setup Complete! ======\n";
echo "\nNext steps:\n";
echo "1. Start Laravel server:\n";
echo "   cd remify-backend\n";
echo "   php artisan serve\n\n";
echo "2. In another terminal, start React frontend:\n";
echo "   cd remify-frontend\n";
echo "   npm run dev\n\n";
echo "3. Access the application at:\n";
echo "   Backend API: http://localhost:8000/api\n";
echo "   Frontend: http://localhost:5174\n\n";
echo "Demo credentials:\n";
echo "   Username: demo\n";
echo "   Password: demo123\n";

?>
