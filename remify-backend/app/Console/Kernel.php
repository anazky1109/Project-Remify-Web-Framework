<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * The Artisan commands provided by your application.
     */
    protected $commands = [
        //
    ];

    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule)
    {
        // $schedule->command('inspire')->hourly();
    }

    /**
     * Register the commands for the application.
     */
    protected function commands()
    {
        $commandsPath = app_path('Console/Commands');
        if (is_dir($commandsPath)) {
            $this->load($commandsPath);
        }

        $routeFile = base_path('routes/console.php');
        if (file_exists($routeFile)) {
            require $routeFile;
        }
    }
}
