<?php
if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) { http_response_code(403); exit('Local only'); }
header('Content-Type: text/html; charset=utf-8');
$cfg = require __DIR__ . '/api/config.php';
$rows = [];
$add = function (string $name, bool $ok, string $hint = '') use (&$rows) { $rows[] = [$name, $ok, $hint]; };

$add('PHP 8.0 or newer (now ' . PHP_VERSION . ')', PHP_VERSION_ID >= 80000, 'WAMP icon > PHP > Version');
foreach (['pdo_mysql', 'openssl', 'fileinfo', 'mbstring', 'json'] as $e)
    $add("PHP extension $e", extension_loaded($e), "WAMP icon > PHP > PHP extensions > $e");
$ini = php_ini_loaded_file() ?: '(none found)';
$add('php.ini used by Apache: ' . htmlspecialchars($ini), true);
$mods = function_exists('apache_get_modules') ? apache_get_modules() : null;
$add('Apache rewrite_module', $mods === null ? true : in_array('mod_rewrite', $mods, true), 'WAMP icon > Apache > Apache modules > rewrite_module, then restart');
$up = ini_get('upload_max_filesize'); $pm = ini_get('post_max_size');
$add("upload_max_filesize ($up) and post_max_size ($pm) allow 5 MB files",
     (int)$up >= 6 && (int)$pm >= 12, 'WAMP icon > PHP > PHP settings / php.ini: upload_max_filesize=6M, post_max_size=16M, then restart');
$st = $cfg['storage_dir'];
$add('Folder api/storage is writable', is_dir($st) && is_writable($st), 'Right-click api\\storage > Properties > Security: allow your user to write');
try {
    $d = $cfg['db'];
    $pdo = new PDO("mysql:host={$d['host']};port={$d['port']};dbname={$d['name']};charset=utf8mb4", $d['user'], $d['pass']);
    $add('Database "' . $d['name'] . '" connects', true);
    $n = $pdo->query("SHOW TABLES LIKE 'users'")->fetchColumn();
    $add('Table users exists (SQL imported)', (bool)$n, 'phpMyAdmin > huluchereta > Import database/huluchereta.sql');
} catch (Throwable $e) {
    $add('Database connects', false, htmlspecialchars($e->getMessage()) . ' - check host/port/user/password in api/config.php (WAMP MySQL is 3306, MariaDB 3307)');
}
try { $sa = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'SuperAdmin'")->fetchColumn(); $add('A Super Admin account exists', $sa > 0, 'Open setup-admin.php and create yours'); } catch (Throwable $e) {}
$add('jwt_secret changed', strpos($cfg['jwt_secret'], 'change-this') === false, 'Edit api/config.php');
?><!doctype html><meta charset="utf-8"><title>Huluchereta WAMP check</title>
<body style="font:15px system-ui;max-width:760px;margin:30px auto">
<h2>Huluchereta - WAMP check</h2>
<?php foreach ($rows as [$n, $ok, $h]): ?>
<p><b style="color:<?= $ok ? '#0a7d2c' : '#c0261b' ?>"><?= $ok ? 'OK' : 'FIX' ?></b> &nbsp;<?= htmlspecialchars($n) ?>
<?php if (!$ok && $h): ?><br><small style="color:#555"><?= $h ?></small><?php endif; ?></p>
<?php endforeach; ?>
</body>
