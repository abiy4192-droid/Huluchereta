<?php
declare(strict_types=1);


const TRADE_CATEGORIES = ['Building Construction', 'Road Infrastructure', 'Water & Sanitation', 'Consultancy'];

class ApiError extends Exception
{
    public int $status;
    public array $extra;
    public function __construct(string $message, int $status = 400, array $extra = [])
    {
        parent::__construct($message);
        $this->status = $status;
        $this->extra = $extra;
    }
}

function cfg(string $path = '', $default = null)
{
    static $c = null;
    if ($c === null) {
        $c = require __DIR__ . '/../config.php';
    }
    if ($path === '') return $c;
    $v = $c;
    foreach (explode('.', $path) as $k) {
        if (!is_array($v) || !array_key_exists($k, $v)) return $default;
        $v = $v[$k];
    }
    return $v;
}

function add_missing_tender_columns(PDO $pdo): void
{
    try {
        $have = array_column($pdo->query('SHOW COLUMNS FROM tenders')->fetchAll(), 'Field');
        foreach (['materials', 'specifications', 'other_requirements'] as $col) {
            if (!in_array($col, $have, true)) $pdo->exec("ALTER TABLE tenders ADD COLUMN $col TEXT NULL");
        }
    } catch (PDOException $e) {
        error_log('[huluchereta] could not update the tenders table: ' . $e->getMessage());
    }
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $d = cfg('db');
        $pdo = new PDO(
            "mysql:host={$d['host']};port={$d['port']};dbname={$d['name']};charset=utf8mb4",
            $d['user'],
            $d['pass'],
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]
        );
        $pdo->exec("SET time_zone = '+00:00'");
        add_missing_tender_columns($pdo);
    }
    return $pdo;
}

function q(string $sql, array $params = []): PDOStatement
{
    $st = db()->prepare($sql);
    $st->execute($params);
    return $st;
}
function q_all(string $sql, array $params = []): array { return q($sql, $params)->fetchAll(); }
function q_one(string $sql, array $params = []): ?array
{
    $r = q($sql, $params)->fetch();
    return $r === false ? null : $r;
}
function q_val(string $sql, array $params = [])
{
    $r = q($sql, $params)->fetchColumn();
    return $r === false ? null : $r;
}


function body(): array
{
    static $b = null;
    if ($b !== null) return $b;
    $ct = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($ct, 'application/json') !== false) {
        $raw = file_get_contents('php://input');
        $j = json_decode($raw ?: '[]', true);
        if (!is_array($j)) throw new ApiError('Request body is not valid JSON.', 400);
        return $b = $j;
    }
    if (stripos($ct, 'multipart/form-data') !== false && !$_POST && !$_FILES && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
        throw new ApiError('The files you selected are too large for the server (limit ' . ini_get('post_max_size')
            . ' in total). Use smaller files, or raise post_max_size and upload_max_filesize in php.ini (WAMP icon > PHP > php.ini) and restart.', 413);
    }
    if (isset($_POST['data'])) {
        $j = json_decode((string)$_POST['data'], true);
        if (!is_array($j)) throw new ApiError('Field "data" must contain valid JSON.', 400);
        return $b = $j;
    }
    return $b = $_POST;
}

function respond($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION);
    exit;
}

function cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && in_array($origin, cfg('cors_origins', []), true)) {
        header("Access-Control-Allow-Origin: $origin");
        header('Vary: Origin');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Max-Age: 600');
    }
    header('X-Content-Type-Options: nosniff');
}


function str($v, int $max = 255): string
{
    return mb_substr(trim((string)($v ?? '')), 0, $max);
}
function iso(?string $mysqlUtc): ?string
{
    return $mysqlUtc ? str_replace(' ', 'T', $mysqlUtc) . 'Z' : null;
}
function nice_date(?string $mysqlUtc): ?string
{
    return $mysqlUtc ? date('M d, Y', strtotime($mysqlUtc . ' UTC')) : null;
}
function time_ago(?string $mysqlUtc): string
{
    if (!$mysqlUtc) return '';
    $d = time() - strtotime($mysqlUtc . ' UTC');
    if ($d < 60) return 'Just now';
    if ($d < 3600) return floor($d / 60) . ' minutes ago';
    if ($d < 86400) { $h = (int)floor($d / 3600); return $h . ($h === 1 ? ' hour ago' : ' hours ago'); }
    $n = (int)floor($d / 86400);
    return $n . ($n === 1 ? ' day ago' : ' days ago');
}
function utc_now(): string { return gmdate('Y-m-d H:i:s'); }

function new_reference(string $prefix, string $table, int $min = 200, int $max = 999): string
{
    for ($i = 0; $i < 30; $i++) {
        $ref = sprintf('%s-%s-%d', $prefix, gmdate('Y'), random_int($min, $max));
        if (!q_val("SELECT 1 FROM `$table` WHERE reference = ?", [$ref])) return $ref;
    }
    return sprintf('%s-%s-%d', $prefix, gmdate('Y'), random_int($max, $max * 10));
}


function valid_name(string $v): bool { return $v !== '' && (bool)preg_match('/\p{L}/u', $v); }

function norm_phone(string $v): ?string
{
    $s = preg_replace('/[\s-]/', '', trim($v));
    return preg_match('/^\+251[1-9][0-9]{8}$/', (string)$s) ? $s : null;
}
function valid_email(string $v): bool { return (bool)filter_var($v, FILTER_VALIDATE_EMAIL) && mb_strlen($v) <= 255; }

function password_error(string $p): string
{
    if (strlen($p) < 6)               return 'Password must be at least 6 characters long.';
    if (!preg_match('/[A-Z]/', $p))   return 'Password must include at least one uppercase letter (A-Z).';
    if (!preg_match('/[a-z]/', $p))   return 'Password must include at least one lowercase letter (a-z).';
    if (!preg_match('/[0-9]/', $p))   return 'Password must include at least one number (0-9).';
    if (!preg_match('/[^A-Za-z0-9]/', $p)) return 'Password must include at least one special character (e.g., !@#$%^&*).';
    return '';
}

function parse_grade(string $label): array
{
    if (stripos($label, 'consultancy') !== false) return [null, true];
    if (preg_match('/([1-5])/', $label, $m)) return [(int)$m[1], false];
    throw new ApiError('License grade must be Grade 1 to Grade 5 or Category I Consultancy.', 422);
}
function grade_label(?int $g, bool $consultancy): string
{
    return $consultancy ? 'Category I Consultancy' : ($g ? "Grade $g" : '');
}


function b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64ud(string $s): string { return (string)base64_decode(strtr($s, '-_', '+/')); }

function jwt_encode(array $payload): string
{
    $h = b64u(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $p = b64u(json_encode($payload));
    $s = b64u(hash_hmac('sha256', "$h.$p", cfg('jwt_secret'), true));
    return "$h.$p.$s";
}
function jwt_decode(string $t): ?array
{
    $parts = explode('.', $t);
    if (count($parts) !== 3) return null;
    [$h, $p, $s] = $parts;
    $calc = b64u(hash_hmac('sha256', "$h.$p", cfg('jwt_secret'), true));
    if (!hash_equals($calc, $s)) return null;
    $pl = json_decode(b64ud($p), true);
    if (!is_array($pl) || ($pl['exp'] ?? 0) < time()) return null;
    return $pl;
}


function bearer(): ?string
{
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($h === '' && function_exists('getallheaders')) {
        foreach (getallheaders() as $k => $v) if (strtolower($k) === 'authorization') $h = $v;
    }
    return preg_match('/^Bearer\s+(.+)$/i', $h, $m) ? trim($m[1]) : null;
}

function auth(?array $roles = null): array
{
    $t = bearer();
    $pl = $t ? jwt_decode($t) : null;
    if (!$pl || ($pl['typ'] ?? '') !== 'access') throw new ApiError('Please log in.', 401);
    $u = q_one('SELECT * FROM users WHERE id = ?', [(int)$pl['sub']]);
    if (!$u) throw new ApiError('Please log in.', 401);
    if ($u['status'] !== 'Active') throw new ApiError("Your account is {$u['status']}.", 403, ['status' => $u['status']]);
    if ($roles !== null && !in_array($u['role'], $roles, true)) throw new ApiError('You do not have permission for this action.', 403);
    return $u;
}

function issue_tokens(array $u): array
{
    $ttl = (int)cfg('access_ttl');
    $access = jwt_encode(['sub' => (int)$u['id'], 'role' => $u['role'], 'typ' => 'access', 'exp' => time() + $ttl]);
    $refresh = bin2hex(random_bytes(32));
    q('INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?,?,?)', [
        $u['id'], hash('sha256', $refresh), gmdate('Y-m-d H:i:s', time() + (int)cfg('refresh_ttl')),
    ]);
    return ['accessToken' => $access, 'refreshToken' => $refresh, 'expiresIn' => $ttl];
}

function public_user(array $u): array
{
    $cid = null;
    if ($u['role'] === 'Contractor') {
        $cid = q_val('SELECT reference FROM contractor_profiles WHERE user_id = ?', [$u['id']]);
    }
    return [
        'id'            => (int)$u['id'],
        'name'          => $u['full_name'],
        'email'         => $u['email'],
        'phone'         => $u['phone'],
        'role'          => $u['role'],
        'accountStatus' => $u['status'],
        'contractorId'  => $cid,
    ];
}


function audit(?int $actor, string $action, string $entity, ?int $entityId = null, array $details = []): void
{
    q('INSERT INTO audit_logs (actor_id, action, entity, entity_id, details) VALUES (?,?,?,?,?)', [
        $actor, $action, $entity, $entityId, $details ? json_encode($details, JSON_UNESCAPED_UNICODE) : null,
    ]);
}

function notify(int $userId, string $category, string $title, string $body): void
{
    q('INSERT INTO notifications (user_id, category, title, body) VALUES (?,?,?,?)', [$userId, $category, $title, $body]);
    $pref = q_one('SELECT email_alerts FROM notification_preferences WHERE user_id = ?', [$userId]);
    if ($pref && (int)$pref['email_alerts'] === 1) {
        $email = q_val('SELECT email FROM users WHERE id = ?', [$userId]);
        if ($email) { try { send_mail($email, $title, $body); } catch (Throwable $e) { error_log('mail: ' . $e->getMessage()); } }
    }
}


function send_mail(string $to, string $subject, string $text): void
{
    require_once __DIR__ . '/amharic.php';
    $text = am_bilingual($text);
    $mode = cfg('mail.mode', 'log');
    $from = cfg('mail.from');
    $fromName = cfg('mail.from_name');

    if ($mode === 'log') {
        $line = '[' . gmdate('c') . "] TO: $to | SUBJECT: $subject\n$text\n" . str_repeat('-', 60) . "\n";
        file_put_contents(cfg('storage_dir') . '/mail.log', $line, FILE_APPEND | LOCK_EX);
        return;
    }
    if ($mode === 'mail') {
        $headers = "From: $fromName <$from>\r\nContent-Type: text/plain; charset=UTF-8\r\n";
        if (!mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $text, $headers)) throw new RuntimeException('mail() failed');
        return;
    }
    smtp_send($to, $subject, $text);
}

function smtp_send(string $to, string $subject, string $text): void
{
    $c = cfg('mail.smtp');
    $remote = ($c['secure'] === 'ssl' ? 'ssl://' : '') . $c['host'] . ':' . $c['port'];
    $verify = (bool)($c['verify_tls'] ?? true);
    $ctx = stream_context_create(['ssl' => ['verify_peer' => $verify, 'verify_peer_name' => $verify]]);
    $fp = stream_socket_client($remote, $en, $es, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) throw new RuntimeException("SMTP connect failed: $es");
    stream_set_timeout($fp, 15);
    $read = function () use ($fp): string {
        $out = '';
        while (($l = fgets($fp, 515)) !== false) { $out .= $l; if (isset($l[3]) && $l[3] === ' ') break; }
        return $out;
    };
    $cmd = function (string $line, string $expect) use ($fp, $read): void {
        fwrite($fp, $line . "\r\n");
        $r = $read();
        if (strpos($r, $expect) !== 0) throw new RuntimeException("SMTP error after [$line]: $r");
    };
    $r = $read();
    if (strpos($r, '220') !== 0) throw new RuntimeException("SMTP greeting: $r");
    $cmd('EHLO localhost', '250');
    if ($c['secure'] === 'tls') {
        $cmd('STARTTLS', '220');
        if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) throw new RuntimeException('TLS failed');
        $cmd('EHLO localhost', '250');
    }
    $cmd('AUTH LOGIN', '334');
    $cmd(base64_encode($c['user']), '334');
    $cmd(base64_encode($c['pass']), '235');
    $cmd('MAIL FROM:<' . cfg('mail.from') . '>', '250');
    $cmd("RCPT TO:<$to>", '250');
    $cmd('DATA', '354');
    $msg = 'From: ' . cfg('mail.from_name') . ' <' . cfg('mail.from') . ">\r\n"
         . "To: <$to>\r\n"
         . 'Subject: =?UTF-8?B?' . base64_encode($subject) . "?=\r\n"
         . "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
         . chunk_split(base64_encode($text));
    fwrite($fp, $msg . "\r\n.\r\n");
    $r = $read();
    if (strpos($r, '250') !== 0) throw new RuntimeException("SMTP DATA: $r");
    fwrite($fp, "QUIT\r\n");
    fclose($fp);
}


function otp_send(string $email, string $purpose, string $fullName = ''): array
{
    $email = strtolower(trim($email));
    if (!valid_email($email)) throw new ApiError('Enter a valid email address.', 422);
    if (!in_array($purpose, ['registration', 'password-reset'], true)) throw new ApiError('Unknown purpose.', 422);

    $user = q_one('SELECT id, full_name FROM users WHERE email = ?', [$email]);
    if ($purpose === 'registration' && $user) throw new ApiError('This email is already registered. Please log in.', 409);

    $last = q_one('SELECT created_at FROM otp_codes WHERE email = ? AND purpose = ? ORDER BY id DESC LIMIT 1', [$email, $purpose]);
    $wait = (int)cfg('otp.resend_wait');
    if ($last && time() - strtotime($last['created_at'] . ' UTC') < $wait) {
        throw new ApiError("Please wait $wait seconds before requesting another code.", 429);
    }

    $dev = null;
    if ($purpose === 'registration' || $user) {
        q('UPDATE otp_codes SET used_at = UTC_TIMESTAMP() WHERE email = ? AND purpose = ? AND used_at IS NULL', [$email, $purpose]);
        $code = (string)random_int(100000, 999999);
        q('INSERT INTO otp_codes (email, code_hash, purpose, expires_at) VALUES (?,?,?,?)', [
            $email, password_hash($code, PASSWORD_DEFAULT), $purpose, gmdate('Y-m-d H:i:s', time() + (int)cfg('otp.ttl')),
        ]);
        $name = $fullName !== '' ? $fullName : ($user['full_name'] ?? '');
        $what = $purpose === 'registration' ? 'verify your email address' : 'reset your password';
        $minutes = (int)(cfg('otp.ttl') / 60);
        send_mail($email, 'Your Huluchereta verification code',
            ($name ? "Hello $name,\n\n" : "Hello,\n\n") . "Use this code to $what: $code\n\nIt expires in $minutes minutes and works once. If you did not ask for it, ignore this email.");
        if (cfg('debug') && cfg('mail.mode') === 'log') $dev = $code;
    }
    return ['ok' => true, 'message' => "Verification code sent to $email.", 'expiresIn' => (int)cfg('otp.ttl')] + ($dev ? ['devCode' => $dev] : []);
}

function otp_check(string $email, string $purpose, string $code, bool $consume = true): void
{
    $email = strtolower(trim($email));
    if (!preg_match('/^\d{6}$/', $code)) throw new ApiError('Enter the 6-digit verification code sent to your email.', 422);
    $row = q_one('SELECT * FROM otp_codes WHERE email = ? AND purpose = ? AND used_at IS NULL ORDER BY id DESC LIMIT 1', [$email, $purpose]);
    if (!$row || strtotime($row['expires_at'] . ' UTC') < time()) throw new ApiError('The code has expired. Please request a new one.', 400);
    if ((int)$row['attempts'] >= (int)cfg('otp.max_attempts')) throw new ApiError('Too many wrong attempts. Please request a new code.', 429);
    if (!password_verify($code, $row['code_hash'])) {
        q('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?', [$row['id']]);
        throw new ApiError('The verification code does not match the code sent to your email.', 400);
    }
    if ($consume) q('UPDATE otp_codes SET used_at = UTC_TIMESTAMP() WHERE id = ?', [$row['id']]);
}

function email_proof(string $email): string
{
    return jwt_encode(['typ' => 'email-verified', 'email' => strtolower(trim($email)), 'exp' => time() + 1800]);
}
function email_proof_ok(string $email, string $token): bool
{
    $p = jwt_decode($token);
    return $p && ($p['typ'] ?? '') === 'email-verified' && ($p['email'] ?? '') === strtolower(trim($email));
}


function save_upload(array $f): array
{
    if (($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new ApiError('A file failed to upload (error code ' . ($f['error'] ?? '?') . ').', 422);
    }
    if ($f['size'] > (int)cfg('max_upload_bytes')) throw new ApiError('Each file must be 5 MB or smaller.', 422);
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    $ext = ['application/pdf' => 'pdf', 'image/jpeg' => 'jpg', 'image/png' => 'png'][$mime] ?? null;
    if (!$ext) throw new ApiError('Only PDF, JPG or PNG files are accepted.', 422);

    $sub = 'uploads/' . gmdate('Y/m');
    $dir = cfg('storage_dir') . '/' . $sub;
    if (!is_dir($dir) && !mkdir($dir, 0775, true)) throw new RuntimeException('Cannot create upload folder.');
    $name = bin2hex(random_bytes(16)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], "$dir/$name")) throw new RuntimeException('Cannot store the uploaded file.');

    return [
        'original_name' => mb_substr(basename((string)$f['name']), 0, 255),
        'storage_path'  => "$sub/$name",
        'mime_type'     => $mime,
        'size'          => (int)$f['size'],
    ];
}
