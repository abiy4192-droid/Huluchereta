<?php

declare(strict_types=1);


function h_send_code(): void
{
    $b = body();
    $purpose = str($b['purpose'] ?? 'registration', 30);
    respond(otp_send(str($b['email'] ?? ''), $purpose, str($b['fullName'] ?? '')));
}

function h_verify_code(): void
{
    $b = body();
    $email = str($b['email'] ?? '');
    otp_check($email, 'registration', str($b['code'] ?? '', 10), true);
    respond(['ok' => true, 'verificationToken' => email_proof($email)]);
}

function h_login(): void
{
    $b = body();
    $email = strtolower(str($b['email'] ?? ''));
    $pass = (string)($b['password'] ?? '');
    if ($email === '' || $pass === '') throw new ApiError('Enter your email and password.', 422);

    $fails = (int)q_val(
        "SELECT COUNT(*) FROM audit_logs WHERE action = 'LOGIN_FAILED'
           AND created_at > (UTC_TIMESTAMP() - INTERVAL 15 MINUTE)
           AND JSON_UNQUOTE(JSON_EXTRACT(details, '$.email')) = ?",
        [$email]
    );
    if ($fails >= (int)cfg('login_max_failures')) {
        throw new ApiError('Too many failed attempts. Try again in 15 minutes or reset your password.', 429);
    }

    $u = q_one('SELECT * FROM users WHERE email = ?', [$email]);
    if (!$u || !password_verify($pass, $u['password_hash'])) {
        audit(null, 'LOGIN_FAILED', 'user', $u ? (int)$u['id'] : null, ['email' => $email]);
        throw new ApiError('Invalid email or password. Register first or check credentials.', 401);
    }
    if ($u['status'] !== 'Active') {
        $extra = ['status' => $u['status']];
        $message = "Your application is currently \"{$u['status']}\". Please wait until the editor accepts and activates your account.";

        if ($u['status'] === 'Changes Requested') {
            $app = q_one(
                'SELECT id, review_note FROM applications WHERE user_id = ? ORDER BY id DESC LIMIT 1',
                [(int)$u['id']]
            );
            $note = trim((string)($app['review_note'] ?? ''));
            $resendDocs = [];

            if ($app) {
                $docRows = q_all(
                    'SELECT id, doc_type, original_name, resend_reason FROM documents WHERE application_id = ? AND resend_requested = 1 ORDER BY id',
                    [(int)$app['id']]
                );
                foreach ($docRows as $dr) {
                    $resendDocs[] = [
                        'id'     => (int)$dr['id'],
                        'docKey' => $dr['doc_type'],
                        'label'  => doc_label((string)$dr['doc_type']),
                        'fileName' => $dr['original_name'],
                        'reason' => $dr['resend_reason'] ?? 'Please upload an updated file.',
                    ];
                }
            }

            if ($note !== '') {
                $extra['note'] = $note;
            }
            if ($resendDocs) {
                $extra['resendDocs'] = $resendDocs;
            }

            $parts = ["This account cannot sign in yet (status: Changes Requested)."];
            if ($note !== '') $parts[] = "Editor comment: {$note}";
            if ($resendDocs) {
                $labels = array_map(fn($d) => $d['label'] . ': ' . $d['reason'], $resendDocs);
                $parts[] = 'Requested to resend: ' . implode('; ', $labels);
            }
            $message = implode(' — ', $parts);
        }

        throw new ApiError($message, 403, $extra);
    }
    if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT)) {
        q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
    }
    q('UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?', [$u['id']]);
    respond(['user' => public_user($u)] + issue_tokens($u));
}

function h_refresh(): void
{
    $rt = (string)(body()['refreshToken'] ?? '');
    $hash = hash('sha256', $rt);
    $row = q_one('SELECT * FROM refresh_tokens WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > UTC_TIMESTAMP()', [$hash]);
    if (!$row) throw new ApiError('Session expired. Please log in again.', 401);
    $u = q_one('SELECT * FROM users WHERE id = ?', [$row['user_id']]);
    if (!$u || $u['status'] !== 'Active') throw new ApiError('Session expired. Please log in again.', 401);
    q('UPDATE refresh_tokens SET revoked_at = UTC_TIMESTAMP() WHERE id = ?', [$row['id']]);
    respond(['user' => public_user($u)] + issue_tokens($u));
}

function h_logout(): void
{
    $rt = (string)(body()['refreshToken'] ?? '');
    if ($rt !== '') q('UPDATE refresh_tokens SET revoked_at = UTC_TIMESTAMP() WHERE token_hash = ?', [hash('sha256', $rt)]);
    respond(['ok' => true]);
}

function h_me(): void
{
    respond(['user' => public_user(auth())]);
}

function h_password_reset(): void
{
    $b = body();
    $email = strtolower(str($b['email'] ?? ''));
    $new = (string)($b['newPassword'] ?? '');
    if ($e = password_error($new)) throw new ApiError($e, 422);

    otp_check($email, 'password-reset', str($b['code'] ?? '', 10), true);
    $u = q_one('SELECT id FROM users WHERE email = ?', [$email]);
    if (!$u) throw new ApiError('The verification code does not match the code sent to your email.', 400);

    q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $u['id']]);
    q('UPDATE refresh_tokens SET revoked_at = UTC_TIMESTAMP() WHERE user_id = ? AND revoked_at IS NULL', [$u['id']]);
    audit((int)$u['id'], 'PASSWORD_RESET', 'user', (int)$u['id']);
    respond(['ok' => true, 'message' => 'Password updated successfully. You can now log in with your new password.']);
}

function h_change_password(): void
{
    $u = auth();
    $b = body();
    if (!password_verify((string)($b['currentPassword'] ?? ''), $u['password_hash'])) {
        throw new ApiError('Current password is incorrect.', 422);
    }
    $new = (string)($b['newPassword'] ?? '');
    if ($e = password_error($new)) throw new ApiError($e, 422);
    q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $u['id']]);
    audit((int)$u['id'], 'PASSWORD_CHANGED', 'user', (int)$u['id']);
    respond(['ok' => true]);
}
