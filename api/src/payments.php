<?php
declare(strict_types=1);

function pay_cfg(): array { static $c; return $c ??= require __DIR__ . '/../config.payment.php'; }

function pay_table(): void
{
    db()->exec("CREATE TABLE IF NOT EXISTS membership_payments (
        tx_ref VARCHAR(50) PRIMARY KEY, user_id INT UNSIGNED NOT NULL, method VARCHAR(20) NOT NULL,
        amount DECIMAL(10,2) NOT NULL, status VARCHAR(10) NOT NULL DEFAULT 'pending',
        created_at DATETIME NOT NULL, expires_at DATETIME NULL, KEY (user_id)) ENGINE=InnoDB");
}

function chapa(string $url, ?array $post = null): array
{
    $key = pay_cfg()['chapa_secret'];
    if ($key === '') throw new ApiError('Payments are not set up yet (no Chapa key).', 503);
    $ch = curl_init('https://api.chapa.co/v1' . $url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 30,
        CURLOPT_HTTPHEADER => ["Authorization: Bearer $key"]]);
    if ($post !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $post);
    $raw = curl_exec($ch);
    if ($raw === false) { error_log('[chapa] ' . curl_error($ch)); throw new ApiError('Could not reach the payment service.', 502); }
    return json_decode($raw, true) ?: [];
}

function pay_settle(array $row): string
{
    if ($row['status'] === 'pending') {
        $d = chapa('/transaction/verify/' . rawurlencode($row['tx_ref']))['data'] ?? [];
        $s = $d['status'] ?? '';
        if ($s === 'success' && ($d['currency'] ?? '') === 'ETB' && (float)($d['amount'] ?? 0) >= (float)$row['amount']) {
            $last = q_val("SELECT MAX(expires_at) FROM membership_payments WHERE user_id=? AND status='paid'", [$row['user_id']]);
            $from = max(time(), $last ? strtotime($last . ' UTC') : 0);
            q("UPDATE membership_payments SET status='paid', expires_at=? WHERE tx_ref=? AND status='pending'",
              [gmdate('Y-m-d H:i:s', $from + 86400 * pay_cfg()['days']), $row['tx_ref']]);
            $row['status'] = 'paid';
        } elseif (str_starts_with($s, 'failed')) {
            q("UPDATE membership_payments SET status='failed' WHERE tx_ref=?", [$row['tx_ref']]);
            $row['status'] = 'failed';
        }
    }
    return $row['status'];
}

function h_membership(): void
{
    $u = auth(['Contractor', 'Client']);
    pay_table();
    $pending = db()->prepare("SELECT * FROM membership_payments WHERE user_id=? AND status='pending' ORDER BY created_at DESC LIMIT 3");
    $pending->execute([$u['id']]);
    foreach ($pending->fetchAll(PDO::FETCH_ASSOC) as $row) {
        try { pay_settle($row); } catch (ApiError $e) { error_log('[chapa] ' . $e->getMessage()); }
    }
    $until = q_val("SELECT MAX(expires_at) FROM membership_payments WHERE user_id=? AND status='paid' AND expires_at > ?", [$u['id'], utc_now()]);
    respond(['price' => pay_cfg()['price_etb'], 'until' => $until ?: null]);
}

function h_membership_pay(): void
{
    $u = auth(['Contractor', 'Client']);
    pay_table();
    $method = (string)(body()['method'] ?? '');
    $phone = preg_replace('/\D/', '', (string)(body()['phone'] ?? ''));
    if (!in_array($method, ['telebirr', 'cbebirr'], true)) throw new ApiError('Choose telebirr or CBE Birr.', 422);
    if (!preg_match('/^(251|0)?([79]\d{8})$/', $phone, $m)) throw new ApiError('Enter a valid Ethiopian mobile number.', 422);
    $ref = 'HLC-' . bin2hex(random_bytes(10));
    $amount = pay_cfg()['price_etb'];
    q('INSERT INTO membership_payments (tx_ref,user_id,method,amount,created_at) VALUES (?,?,?,?,?)', [$ref, $u['id'], $method, $amount, utc_now()]);
    $r = chapa("/charges?type=$method", ['amount' => $amount, 'currency' => 'ETB', 'tx_ref' => $ref, 'mobile' => '0' . $m[2]]);
    if (($r['status'] ?? '') !== 'success') {
        error_log('[chapa] ' . json_encode($r));
        throw new ApiError('The payment request was not accepted. Check the number and try again.', 502);
    }
    respond(['ref' => $ref]);
}

function h_membership_status(array $p): void
{
    $u = auth(['Contractor', 'Client']);
    pay_table();
    $row = q_one('SELECT * FROM membership_payments WHERE tx_ref=? AND user_id=?', [$p['ref'], $u['id']]);
    if (!$row) throw new ApiError('Payment not found.', 404);
    $row['status'] = pay_settle($row);
    respond(['status' => $row['status']]);
}
