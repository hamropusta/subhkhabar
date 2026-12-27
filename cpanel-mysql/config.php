<?php
/**
 * cPanel MySQL Database Configuration
 * Replace values below OR set environment variables in cPanel.
 */

$dbHost = getenv('DB_HOST') ?: 'localhost';
$dbName = getenv('DB_NAME') ?: 'YOUR_CPANEL_DB_NAME';
$dbUser = getenv('DB_USER') ?: 'YOUR_CPANEL_DB_USER';
$dbPass = getenv('DB_PASS') ?: 'YOUR_CPANEL_DB_PASSWORD';

// Set a strong random token in cPanel env or config for admin API writes
$adminApiToken = getenv('ADMIN_API_TOKEN') ?: 'CHANGE_THIS_TO_A_STRONG_RANDOM_SECRET';

function getPdo(): PDO {
    global $dbHost, $dbName, $dbUser, $dbPass;
    static $pdo = null;
    if ($pdo === null) {
        $dsn = "mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4";
        $pdo = new PDO($dsn, $dbUser, $dbPass, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}

function jsonOut($data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function requireAdmin(): void {
    global $adminApiToken;
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!preg_match('/Bearer\s+(.+)/i', $header, $m)) {
        jsonOut(['error' => 'Unauthorized'], 401);
    }
    if ($adminApiToken === 'CHANGE_THIS_TO_A_STRONG_RANDOM_SECRET' || !hash_equals($adminApiToken, trim($m[1]))) {
        jsonOut(['error' => 'Forbidden'], 403);
    }
}
