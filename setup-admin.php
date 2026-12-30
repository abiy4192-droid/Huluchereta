<?php
declare(strict_types=1);
require __DIR__ . '/api/src/core.php';

header('Content-Type: text/html; charset=utf-8');
$h = fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
$msg = '';
$done = false;

try {
    $exists = (int)q_val("SELECT COUNT(*) FROM users WHERE role = 'SuperAdmin'") > 0;
} catch (Throwable $e) {
    $exists = false;
    $msg = 'Cannot read the database. Import database/huluchereta.sql first. (' . $e->getMessage() . ')';
}

if (!$exists && $_SERVER['REQUEST_METHOD'] === 'POST' && $msg === '') {
    $name = str($_POST['fullName'] ?? '', 150);
    $email = strtolower(str($_POST['email'] ?? '', 255));
    $pass = (string)($_POST['password'] ?? '');
    $phoneRaw = str($_POST['phone'] ?? '', 30);
    $phone = ($phoneRaw === '' || $phoneRaw === '+251') ? null : norm_phone($phoneRaw);
    if (!valid_name($name)) $msg = 'Enter your full name.';
    elseif (!valid_email($email)) $msg = 'Enter a valid email address.';
    elseif ($phoneRaw !== '' && $phoneRaw !== '+251' && $phone === null) $msg = 'Phone must be +251 followed by 9 digits (or leave it empty).';
    elseif ($e = password_error($pass)) $msg = $e;
    elseif ($pass !== (string)($_POST['confirm'] ?? '')) $msg = 'The two passwords do not match.';
    elseif (q_val('SELECT 1 FROM users WHERE email = ?', [$email])) $msg = 'This email is already used by another account.';
    else {
        q("INSERT INTO users (full_name, email, phone, password_hash, role, status) VALUES (?,?,?,?, 'SuperAdmin', 'Active')",
          [$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT)]);
        audit((int)db()->lastInsertId(), 'SUPERADMIN_CREATED', 'user', (int)db()->lastInsertId(), ['email' => $email]);
        $done = true;
    }
}
?><!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Huluchereta - first-time setup</title>
<body style="font:15px system-ui;max-width:460px;margin:40px auto;padding:0 16px;color:#1a2433">
<h2>Huluchereta - create your Super Admin</h2>
<?php if ($done): ?>
  <p style="color:#0a7d2c"><b>Done.</b> Your Super Admin account was created.</p>
  <p>Next: <b>delete the file <code>setup-admin.php</code></b> from the project folder, then
     <a href="./">open the site</a> and log in. Create your Editor accounts from the Super Admin page.</p>
<?php elseif ($exists): ?>
  <p>A Super Admin already exists, so this page is switched off.</p>
  <p>You can delete <code>setup-admin.php</code>. <a href="./">Open the site</a>.</p>
<?php else: ?>
  <?php if ($msg): ?><p style="color:#c0261b"><b><?= $h($msg) ?></b></p><?php endif; ?>
  <form method="post" style="display:grid;gap:10px">
    <input name="fullName" required placeholder="Full name" value="<?= $h($_POST['fullName'] ?? '') ?>" style="padding:10px">
    <input name="email" type="email" required placeholder="Email (you will log in with this)" value="<?= $h($_POST['email'] ?? '') ?>" style="padding:10px">
    <input name="phone" placeholder="Phone (optional) +251..." value="<?= $h($_POST['phone'] ?? '') ?>" style="padding:10px">
    <input name="password" type="password" required placeholder="Password (6+ with A-Z, a-z, 0-9, symbol)" style="padding:10px">
    <input name="confirm" type="password" required placeholder="Repeat password" style="padding:10px">
    <button style="padding:11px;background:#10273A;color:#fff;border:0;border-radius:8px;font-weight:600">Create Super Admin</button>
  </form>
<?php endif; ?>
</body>
