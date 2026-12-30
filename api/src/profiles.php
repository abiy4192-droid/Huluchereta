<?php
declare(strict_types=1);


function contractor_shape(array $c, bool $withStats = true): array
{
    $uid = (int)$c['user_id'];
    $user = q_one('SELECT email, phone FROM users WHERE id = ?', [$uid]);
    $past = q_all('SELECT * FROM past_projects WHERE contractor_profile_id = ? ORDER BY year DESC, id DESC', [$c['id']]);
    $note = q_val("SELECT ra.note FROM review_actions ra JOIN applications a ON a.id = ra.application_id
                    WHERE a.user_id = ? AND ra.decision = 'Approve' ORDER BY ra.id DESC LIMIT 1", [$uid]);
    $out = [
        'id'              => $c['reference'],
        'companyName'     => $c['company_name'],
        'licenseGrade'    => grade_label($c['license_grade'] !== null ? (int)$c['license_grade'] : null, (bool)$c['is_consultancy']),
        'tradeCategories' => json_decode($c['trade_categories'], true) ?: [],
        'cocNumber'       => $c['coc_number'],
        'cocExpiry'       => $c['coc_expiry'],
        'businessLicenseNo'     => $c['business_license_no'],
        'businessLicenseExpiry' => $c['business_license_expiry'],
        'taxClearanceNo'     => $c['tax_clearance_no'],
        'taxClearanceExpiry' => $c['tax_clearance_expiry'],
        'vatNo'           => $c['vat_no'],
        'vatExpiry'       => $c['vat_no'] ? ($c['vat_expiry'] ?: 'Permanent') : null,
        'verified'        => $c['verified_at'] !== null,
        'editorialApprovedAt' => nice_date($c['verified_at']),
        'publicReviewNote'    => $note,
        'maskedTin'       => '***-**-' . substr((string)$c['tin'], -4),
        'address'         => $c['address'],
        'phone'           => $user['phone'] ?? '',
        'email'           => $user['email'] ?? '',
        'pastProjects'    => array_map(fn($r) => [
            'title' => $r['title'], 'client' => $r['client'], 'year' => (string)$r['year'],
            'valueETB' => (float)$r['value_etb'], 'verified' => (bool)$r['verified'],
        ], $past),
    ];
    if ($withStats) {
        $won = (int)q_val("SELECT COUNT(*) FROM bids WHERE contractor_id = ? AND status = 'Won'", [$uid]);
        $lost = (int)q_val("SELECT COUNT(*) FROM bids WHERE contractor_id = ? AND status = 'Lost'", [$uid]);
        $cats = json_decode($c['trade_categories'], true) ?: [''];
        $in = implode(',', array_fill(0, count($cats), '?'));
        $out['projectsWon'] = $won;
        $out['winRate'] = ($won + $lost) > 0 ? (int)round($won * 100 / ($won + $lost)) : 0;
        $out['activeBids'] = (int)q_val("SELECT COUNT(*) FROM bids b JOIN tenders t ON t.id = b.tender_id
                                         WHERE b.contractor_id = ? AND b.status IN ('Under Review','Shortlisted')", [$uid]);
        $out['deadlinesThisWeek'] = (int)q_val(
            "SELECT COUNT(*) FROM tenders WHERE status = 'Open' AND category IN ($in)
               AND deadline > UTC_TIMESTAMP() AND deadline <= (UTC_TIMESTAMP() + INTERVAL 7 DAY)", $cats);
    }
    return $out;
}

function h_contractor_me(): void
{
    $u = auth(['Contractor']);
    $c = my_contractor_row($u);
    if (!$c) throw new ApiError('Contractor profile not found.', 404);
    respond(['contractor' => contractor_shape($c)]);
}

function h_contractor_update(): void
{
    $u = auth(['Contractor']);
    $b = body();
    if (isset($b['address'])) {
        $a = str($b['address']);
        if ($a === '') throw new ApiError('Address cannot be empty.', 422);
        q('UPDATE contractor_profiles SET address = ? WHERE user_id = ?', [$a, $u['id']]);
    }
    if (isset($b['phone'])) {
        $ph = norm_phone(str($b['phone'], 30)) ?? throw new ApiError('Phone number must start with +251 followed by exactly 9 digits.', 422);
        q('UPDATE users SET phone = ? WHERE id = ?', [$ph, $u['id']]);
    }
    respond(['contractor' => contractor_shape(my_contractor_row($u))]);
}

function h_past_project_add(): void
{
    $u = auth(['Contractor']);
    $c = my_contractor_row($u);
    $b = body();
    $title = str($b['title'] ?? '', 500);
    $client = str($b['client'] ?? '');
    $year = (int)($b['year'] ?? 0);
    $value = str_replace(',', '', (string)($b['valueETB'] ?? ''));
    if ($title === '' || $client === '') throw new ApiError('Enter the project title and client.', 422);
    if ($year < 1990 || $year > (int)gmdate('Y')) throw new ApiError('Enter a valid year.', 422);
    if (!is_numeric($value) || (float)$value <= 0) throw new ApiError('Enter a valid project value in ETB.', 422);
    q('INSERT INTO past_projects (contractor_profile_id, title, client, year, value_etb, verified) VALUES (?,?,?,?,?,0)',
      [$c['id'], $title, $client, $year, (float)$value]);
    respond(['contractor' => contractor_shape($c)], 201);
}

function h_contractor_get(array $p): void
{
    auth();
    $c = q_one("SELECT cp.* FROM contractor_profiles cp JOIN users u ON u.id = cp.user_id
                WHERE cp.reference = ? AND u.status = 'Active' AND cp.verified_at IS NOT NULL", [$p['ref']]);
    if (!$c) throw new ApiError('Contractor not found.', 404);
    respond(['contractor' => contractor_shape($c, false)]);
}

function h_contractors_list(): void
{
    auth(['Client', 'Editor', 'SuperAdmin']);
    $rows = q_all("SELECT cp.* FROM contractor_profiles cp JOIN users u ON u.id = cp.user_id
                   WHERE u.status = 'Active' AND cp.verified_at IS NOT NULL ORDER BY cp.company_name");
    respond(['contractors' => array_map(fn($c) => contractor_shape($c, false), $rows)]);
}

function h_client_me(): void
{
    $u = auth(['Client']);
    $c = q_one('SELECT * FROM client_profiles WHERE user_id = ?', [$u['id']]);
    if (!$c) throw new ApiError('Client profile not found.', 404);
    respond(['client' => [
        'name' => $c['legal_name'], 'email' => $u['email'], 'phone' => $u['phone'],
        'orgType' => $c['org_type'], 'entityCategory' => $c['entity_category'],
        'registrationNo' => $c['registration_no'], 'address' => $c['address'],
        'maskedTin' => '***-**-' . substr((string)$c['tin'], -4),
        'representative' => ['name' => $c['rep_name'], 'title' => $c['rep_title'], 'phone' => $c['rep_phone']],
        'activeTenders' => (int)q_val("SELECT COUNT(*) FROM tenders WHERE client_id = ? AND status = 'Open'", [$u['id']]),
        'verified' => true,
    ]]);
}


function notification_shape(array $n): array
{
    return ['id' => (int)$n['id'], 'category' => $n['category'], 'title' => $n['title'], 'body' => $n['body'],
            'timeAgo' => time_ago($n['created_at']), 'createdAt' => iso($n['created_at']), 'unread' => $n['read_at'] === null];
}

function h_notifications(): void
{
    $u = auth();
    $args = [$u['id']];
    $sql = 'SELECT * FROM notifications WHERE user_id = ?';
    if (!empty($_GET['category'])) { $sql .= ' AND category = ?'; $args[] = $_GET['category']; }
    $rows = q_all($sql . ' ORDER BY created_at DESC, id DESC LIMIT 200', $args);
    respond([
        'notifications' => array_map('notification_shape', $rows),
        'unreadCount' => (int)q_val('SELECT COUNT(*) FROM notifications WHERE user_id = ? AND read_at IS NULL', [$u['id']]),
    ]);
}
function h_notification_read(array $p): void
{
    $u = auth();
    q('UPDATE notifications SET read_at = UTC_TIMESTAMP() WHERE id = ? AND user_id = ? AND read_at IS NULL', [(int)$p['id'], $u['id']]);
    respond(['ok' => true]);
}
function h_notifications_read_all(): void
{
    $u = auth();
    q('UPDATE notifications SET read_at = UTC_TIMESTAMP() WHERE user_id = ? AND read_at IS NULL', [$u['id']]);
    respond(['ok' => true]);
}

function h_prefs_get(): void
{
    $u = auth();
    $r = q_one('SELECT email_alerts, deadline_reminders FROM notification_preferences WHERE user_id = ?', [$u['id']]);
    respond(['emailAlerts' => (bool)($r['email_alerts'] ?? 1), 'deadlineReminders' => (bool)($r['deadline_reminders'] ?? 1)]);
}
function h_prefs_put(): void
{
    $u = auth();
    $b = body();
    q('INSERT INTO notification_preferences (user_id, email_alerts, deadline_reminders) VALUES (?,?,?)
       ON DUPLICATE KEY UPDATE email_alerts = VALUES(email_alerts), deadline_reminders = VALUES(deadline_reminders)',
      [$u['id'], !empty($b['emailAlerts']) ? 1 : 0, !empty($b['deadlineReminders']) ? 1 : 0]);
    respond(['ok' => true]);
}
