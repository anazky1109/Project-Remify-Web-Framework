<?php

/**
 * Laravel Built-in Server Router
 * This file routes requests to the public/index.php file
 */

if (preg_match('/\.(?:png|jpg|jpeg|gif|ico|css|js|svg|woff|woff2|ttf|eot)$/', $_SERVER["REQUEST_URI"])) {
    return false;
}

// Force all requests to public/index.php
require __DIR__.'/public/index.php';

