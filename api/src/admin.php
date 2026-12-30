<?php
declare(strict_types=1);


function h_document(array $p): void
{
    $u = auth();
    $d = q_one('SELECT * FROM documents WHERE id = ?', [(int)$p['id']]);
    $isStaff = in_array($u['role'], ['Editor', 'SuperAdmin'], true);
    if (!$d || (!$isStaff && (int)$d['owner_id'] !== (int)$u['id'])) throw new ApiError('Document not found.', 404);

    $root = realpath(cfg('storage_dir'));
    $file = realpath($root . '/' . $d['storage_path']);
    if (!$root || !$file || strpos($file, $root . DIRECTORY_SEPARATOR) !== 0 || !is_file($file)) throw new ApiError('The file is missing on the server.', 404);

    header('Content-Type: ' . $d['mime_type']);
    header('Content-Length: ' . filesize($file));
    header('Content-Disposition: inline; filename="' . preg_replace('/[^A-Za-z0-9._-]/', '_', (string)$d['original_name']) . '"');
    header('Cache-Control: private, no-store');
    readfile($file);
    exit;
}

function h_admin_users(): void
{
    auth(['SuperAdmin']);
    $rows = q_all('SELECT id, full_name, email, phone, role, status, last_login_at, created_at FROM users ORDER BY id');
    respond(['users' => array_map(fn($r) => [
        'id' => (int)$r['id'], 'name' => $r['full_name'], 'email' => $r['email'], 'phone' => $r['phone'],
        'role' => $r['role'], 'status' => $r['status'], 'lastLoginAt' => iso($r['last_login_at']), 'createdAt' => iso($r['created_at']),
    ], $rows)]);
}

function h_admin_user_status(array $p): void
{
    $admin = auth(['SuperAdmin']);
    $status = str(body()['status'] ?? '', 30);
    if (!in_array($status, ['Active', 'Suspended'], true)) throw new ApiError('Status must be Active or Suspended.', 422);
    $id = (int)$p['id'];
    if ($id === (int)$admin['id']) throw new ApiError('You cannot change your own account status.', 403);
    $u = q_one('SELECT * FROM users WHERE id = ?', [$id]);
    if (!$u) throw new ApiError('User not found.', 404);
    if (in_array($u['status'], ['Pending Review', 'Changes Requested', 'Rejected'], true)) {
        throw new ApiError('This account is still in editorial review. Use the Editor console to decide on it.', 409);
    }
    q('UPDATE users SET status = ? WHERE id = ?', [$status, $id]);
    if ($status === 'Suspended') q('UPDATE refresh_tokens SET revoked_at = UTC_TIMESTAMP() WHERE user_id = ? AND revoked_at IS NULL', [$id]);
    audit((int)$admin['id'], $status === 'Suspended' ? 'USER_SUSPENDED' : 'USER_REACTIVATED', 'user', $id, ['email' => $u['email']]);
    respond(['ok' => true]);
}

function h_admin_user_create(): void
{
    $admin = auth(['SuperAdmin']);
    $b = body();
    $name = str($b['fullName'] ?? '', 150);
    $email = strtolower(str($b['email'] ?? '', 255));
    $password = (string)($b['password'] ?? '');
    $phoneRaw = str($b['phone'] ?? '', 30);
    $phone = $phoneRaw === '' ? null : (norm_phone($phoneRaw) ?? throw new ApiError('Phone number must start with +251 followed by exactly 9 digits.', 422));
    if (!valid_name($name)) throw new ApiError('Enter a valid full name.', 422);
    if (!valid_email($email)) throw new ApiError('Enter a valid email address.', 422);
    if ($e = password_error($password)) throw new ApiError($e, 422);
    if (q_val('SELECT 1 FROM users WHERE email = ?', [$email])) throw new ApiError('This email is already registered.', 409);
    q("INSERT INTO users (full_name, email, phone, password_hash, role, status) VALUES (?,?,?,?, 'Editor', 'Active')",
      [$name, $email, $phone, password_hash($password, PASSWORD_DEFAULT)]);
    $id = (int)db()->lastInsertId();
    audit((int)$admin['id'], 'EDITOR_CREATED', 'user', $id, ['email' => $email]);
    respond(['ok' => true, 'id' => $id], 201);
}

function h_admin_audit(): void
{
    auth(['SuperAdmin']);
    $limit = max(1, min(500, (int)($_GET['limit'] ?? 100)));
    $rows = q_all("SELECT a.*, u.full_name AS actor_name FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_id
                   ORDER BY a.id DESC LIMIT $limit");
    respond(['logs' => array_map(fn($r) => [
        'id' => (int)$r['id'], 'actor' => $r['actor_name'], 'action' => $r['action'], 'entity' => $r['entity'],
        'entityId' => $r['entity_id'] !== null ? (int)$r['entity_id'] : null,
        'details' => $r['details'] ? json_decode($r['details'], true) : null, 'at' => iso($r['created_at']),
    ], $rows)]);
}
