<?php
declare(strict_types=1);


const BIDDING_MODES = ['Public Open Bidding', 'Restricted Bidding', 'Request for Quotations'];

const TENDER_SELECT = "SELECT t.*, COALESCE(cp.legal_name, u.full_name) AS client_name,
        (SELECT COUNT(*) FROM bids b WHERE b.tender_id = t.id AND b.status <> 'Withdrawn') AS bid_count
     FROM tenders t
     JOIN users u ON u.id = t.client_id
     LEFT JOIN client_profiles cp ON cp.user_id = u.id";

function close_expired_tenders(): void
{
    q("UPDATE tenders SET status = 'Closed' WHERE status = 'Open' AND deadline IS NOT NULL AND deadline <= UTC_TIMESTAMP()");
}

function fmt_months($m): ?string
{
    if ($m === null) return null;
    $s = rtrim(rtrim(number_format((float)$m, 1, '.', ''), '0'), '.');
    return $s . ' Months';
}
function parse_months($v): ?float
{
    if ($v === null || $v === '') return null;
    if (is_numeric($v)) return (float)$v;
    if (preg_match('/(\d+(?:\.\d+)?)/', (string)$v, $m)) return (float)$m[1];
    return null;
}

function parse_deadline($v): ?string
{
    $v = trim((string)($v ?? ''));
    if ($v === '') return null;
    if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $v)) {
        return checkdate((int)substr($v, 5, 2), (int)substr($v, 8, 2), (int)substr($v, 0, 4)) ? "$v 21:00:00" : null;
    }
    try { return (new DateTime($v))->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s'); }
    catch (Throwable $e) { return null; }
}

function tender_shape(array $t, ?array $elig = null): array
{
    $now = time();
    $dl = $t['deadline'] ? strtotime($t['deadline'] . ' UTC') : null;
    $status = $t['status'];
    $label = null;
    $dateLabel = null;
    if ($dl) {
        $eat = (new DateTime('@' . ($dl - 1)))->setTimezone(new DateTimeZone('Africa/Addis_Ababa'));
        $dateLabel = $eat->format('Y-m-d');
        $label = $dateLabel;
        if ($status === 'Open') {
            $days = (int)ceil(($dl - $now) / 86400);
            if ($days >= 0 && $days <= 7) { $status = 'Closing Soon'; $label = "{$days}d left"; }
        }
    }
    $out = [
        'id'          => $t['reference'],
        'title'       => $t['title'],
        'category'    => $t['category'],
        'budgetETB'   => $t['budget_etb'] !== null ? (float)$t['budget_etb'] : null,
        'deadline'    => $dateLabel,
        'deadlineAt'  => iso($t['deadline']),
        'daysLeftLabel' => $label,
        'status'      => $status,
        'rawStatus'   => $t['status'],
        'clientName'  => $t['client_name'],
        'location'    => $t['location'],
        'description' => $t['description'],
        'materials'   => $t['materials'] ?? null,
        'specifications' => $t['specifications'] ?? null,
        'otherRequirements' => $t['other_requirements'] ?? null,
        'biddingMode' => $t['bidding_mode'],
        'requiredGrade' => $t['min_grade'] ? 'Grade ' . $t['min_grade'] . '+' : null,
        'minGrade'    => $t['min_grade'] !== null ? (int)$t['min_grade'] : null,
        'duration'    => fmt_months($t['duration_months']),
        'requirements'=> $t['requirements'] ? json_decode($t['requirements'], true) : null,
        'bidCount'    => isset($t['bid_count']) ? (int)$t['bid_count'] : null,
        'publishedAt' => iso($t['published_at']),
    ];
    if ($elig !== null) $out['eligibility'] = $elig;
    return $out;
}

function eligibility(array $t, array $c): array
{
    $no = fn(string $r) => ['status' => 'NOT_ELIGIBLE', 'reason' => $r];
    if (!$c['verified_at']) return $no('Your company is not editorially verified yet.');
    $cats = json_decode($c['trade_categories'], true) ?: [];
    if ($t['category'] && !in_array($t['category'], $cats, true)) return $no("Your trade categories do not include {$t['category']}.");

    if ($t['min_grade'] !== null) {
        if ($t['category'] === 'Consultancy' && (int)$c['is_consultancy'] === 1) {
        } elseif ($c['license_grade'] === null) {
            return $no("This tender requires Grade {$t['min_grade']} or better.");
        } elseif ((int)$c['license_grade'] > (int)$t['min_grade']) {
            return $no("This tender requires Grade {$t['min_grade']} or better; your license is Grade {$c['license_grade']}.");
        }
    }
    $today = gmdate('Y-m-d');
    foreach (['business_license_expiry' => 'business license', 'coc_expiry' => 'Certificate of Competence', 'tax_clearance_expiry' => 'tax clearance'] as $col => $name) {
        if ($c[$col] && $c[$col] < $today) return $no("Your $name has expired. Renew it and ask the editor to update your profile.");
    }
    if ($t['bidding_mode'] === 'Restricted Bidding'
        && !q_val('SELECT 1 FROM tender_invitations WHERE tender_id = ? AND contractor_id = ?', [$t['id'], $c['user_id']])) {
        return $no('This is a restricted tender; only invited contractors may bid.');
    }
    return ['status' => 'ELIGIBLE', 'reason' => null];
}

function my_contractor_row(array $u): ?array
{
    return q_one('SELECT * FROM contractor_profiles WHERE user_id = ?', [$u['id']]);
}

function find_tender(string $ref): array
{
    close_expired_tenders();
    $t = q_one(TENDER_SELECT . ' WHERE t.reference = ?', [$ref]);
    if (!$t) throw new ApiError('Tender not found.', 404);
    return $t;
}


function h_tenders_list(): void
{
    $u = auth();
    close_expired_tenders();
    $where = [];
    $args = [];

    if ($u['role'] === 'Client' && !empty($_GET['mine'])) {
        $where[] = 't.client_id = ?';
        $args[] = $u['id'];
    } else {
        $where[] = "t.status IN ('Open','Closed','Awarded')";
    }
    if (!empty($_GET['category'])) {
        $cats = array_filter(array_map('trim', explode(',', (string)$_GET['category'])));
        if ($cats) {
            $where[] = 't.category IN (' . implode(',', array_fill(0, count($cats), '?')) . ')';
            array_push($args, ...$cats);
        }
    }
    if (isset($_GET['maxBudget']) && is_numeric($_GET['maxBudget'])) { $where[] = 't.budget_etb <= ?'; $args[] = $_GET['maxBudget']; }
    if (!empty($_GET['deadlineBefore']) && ($d = parse_deadline($_GET['deadlineBefore']))) { $where[] = 't.deadline <= ?'; $args[] = $d; }
    if (!empty($_GET['status']) && in_array($_GET['status'], ['Draft', 'Open', 'Closed', 'Awarded', 'Cancelled'], true)) {
        $where[] = 't.status = ?'; $args[] = $_GET['status'];
    }
    if (!empty($_GET['q'])) { $where[] = '(t.title LIKE ? OR t.reference LIKE ?)'; $args[] = '%' . $_GET['q'] . '%'; $args[] = '%' . $_GET['q'] . '%'; }

    $rows = q_all(TENDER_SELECT . ' WHERE ' . implode(' AND ', $where) . ' ORDER BY COALESCE(t.published_at, t.created_at) DESC, t.id DESC', $args);

    $c = $u['role'] === 'Contractor' ? my_contractor_row($u) : null;
    respond(['projects' => array_map(fn($t) => tender_shape($t, $c ? eligibility($t, $c) : null), $rows)]);
}

function h_tender_get(array $p): void
{
    $u = auth();
    $t = find_tender($p['ref']);
    if ($t['status'] === 'Draft' && (int)$t['client_id'] !== (int)$u['id']) throw new ApiError('Tender not found.', 404);
    $c = $u['role'] === 'Contractor' ? my_contractor_row($u) : null;
    respond(['project' => tender_shape($t, $c ? eligibility($t, $c) : null)]);
}

function tender_fields(array $b, ?array $old, bool $publish): array
{
    $has = fn(string $k) => array_key_exists($k, $b);
    $f = [
        'title'        => $has('title') ? str($b['title'], 500) : ($old['title'] ?? ''),
        'category'     => $has('category') ? str($b['category'], 60) : ($old['category'] ?? ''),
        'location'     => $has('location') ? str($b['location']) : ($old['location'] ?? ''),
        'description'  => $has('description') ? str($b['description'], 20000) : ($old['description'] ?? ''),
        'materials'    => $has('materials') ? str($b['materials'], 20000) : ($old['materials'] ?? ''),
        'specifications' => $has('specifications') ? str($b['specifications'], 20000) : ($old['specifications'] ?? ''),
        'other_requirements' => $has('otherRequirements') ? str($b['otherRequirements'], 20000) : ($old['other_requirements'] ?? ''),
        'bidding_mode' => $has('biddingMode') ? str($b['biddingMode'], 40) : ($old['bidding_mode'] ?? 'Public Open Bidding'),
        'budget_etb'   => $old['budget_etb'] ?? null,
        'deadline'     => $old['deadline'] ?? null,
        'min_grade'    => $old['min_grade'] ?? null,
        'duration_months' => $old['duration_months'] ?? null,
        'requirements' => $old['requirements'] ?? null,
    ];
    if ($has('budgetETB')) {
        $n = str_replace(',', '', (string)$b['budgetETB']);
        $f['budget_etb'] = $n === '' ? null : (is_numeric($n) ? (float)$n : null);
    }
    if ($has('deadline')) $f['deadline'] = parse_deadline($b['deadline']);
    if ($has('durationMonths') || $has('duration')) $f['duration_months'] = parse_months($b['durationMonths'] ?? $b['duration']);
    if ($has('requirements')) {
        $f['requirements'] = $b['requirements'] === null ? null : json_encode($b['requirements'], JSON_UNESCAPED_UNICODE);
        if (!$has('minGrade') && is_array($b['requirements']) && array_key_exists('grade5Plus', $b['requirements'])) {
            $f['min_grade'] = $b['requirements']['grade5Plus'] ? 5 : 3;
        }
    }
    if ($has('minGrade')) {
        $g = $b['minGrade'];
        $f['min_grade'] = ($g === null || $g === '') ? null : (int)$g;
    }

    if ($f['category'] !== '' && !in_array($f['category'], TRADE_CATEGORIES, true)) throw new ApiError('Choose a valid category.', 422);
    if (!in_array($f['bidding_mode'], BIDDING_MODES, true)) throw new ApiError('Choose a valid bidding mode.', 422);
    if ($f['min_grade'] !== null && ($f['min_grade'] < 1 || $f['min_grade'] > 5)) throw new ApiError('Minimum grade must be between 1 and 5.', 422);
    if ($f['budget_etb'] !== null && $f['budget_etb'] <= 0) throw new ApiError('Please enter a valid Budget (ETB) greater than 0.', 422);

    if ($publish) {
        if ($f['title'] === '')       throw new ApiError('Please enter a Project Title before publishing.', 422);
        if ($f['category'] === '')    throw new ApiError('Please choose a Category.', 422);
        if (!$f['budget_etb'])        throw new ApiError('Please enter a valid Budget (ETB) greater than 0.', 422);
        if (!$f['deadline'])          throw new ApiError('Please select a submission Deadline.', 422);
        if (strtotime($f['deadline'] . ' UTC') <= time()) throw new ApiError('The deadline must be in the future.', 422);
        if ($f['location'] === '')    throw new ApiError('Please enter a Location in Hossana City.', 422);
        if (mb_strlen((string)$f['description']) < 20) throw new ApiError('Please describe the work needed (at least a short paragraph) in the Description.', 422);
    }
    foreach (['title', 'category', 'location', 'description', 'materials', 'specifications', 'other_requirements'] as $k) if ($f[$k] === '') $f[$k] = null;
    return $f;
}

function h_tender_create(): void
{
    $u = auth(['Client']);
    $b = body();
    $publish = !empty($b['publish']);
    $f = tender_fields($b, null, $publish);
    $ref = new_reference('PRJ-HSN', 'tenders');
    q('INSERT INTO tenders (reference, client_id, title, category, budget_etb, deadline, location, description, materials, specifications, other_requirements,
                            bidding_mode, min_grade, duration_months, requirements, status, published_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [$ref, $u['id'], $f['title'], $f['category'], $f['budget_etb'], $f['deadline'], $f['location'], $f['description'], $f['materials'], $f['specifications'], $f['other_requirements'],
       $f['bidding_mode'], $f['min_grade'], $f['duration_months'], $f['requirements'],
       $publish ? 'Open' : 'Draft', $publish ? utc_now() : null]);
    audit((int)$u['id'], $publish ? 'TENDER_PUBLISHED' : 'TENDER_DRAFT_SAVED', 'tender', (int)db()->lastInsertId(), ['reference' => $ref]);
    respond(['project' => tender_shape(find_tender($ref))], 201);
}

function owned_draft(array $u, string $ref): array
{
    $t = find_tender($ref);
    if ((int)$t['client_id'] !== (int)$u['id']) throw new ApiError('You do not have permission for this action.', 403);
    if ($t['status'] !== 'Draft') throw new ApiError('Only drafts can be edited or deleted.', 409);
    return $t;
}

function h_tender_update(array $p): void
{
    $u = auth(['Client']);
    $t = owned_draft($u, $p['ref']);
    $f = tender_fields(body(), $t, false);
    q('UPDATE tenders SET title=?, category=?, budget_etb=?, deadline=?, location=?, description=?, materials=?, specifications=?, other_requirements=?, bidding_mode=?,
              min_grade=?, duration_months=?, requirements=? WHERE id=?',
      [$f['title'], $f['category'], $f['budget_etb'], $f['deadline'], $f['location'], $f['description'], $f['materials'], $f['specifications'], $f['other_requirements'], $f['bidding_mode'],
       $f['min_grade'], $f['duration_months'], $f['requirements'], $t['id']]);
    respond(['project' => tender_shape(find_tender($p['ref']))]);
}

function h_tender_publish(array $p): void
{
    $u = auth(['Client']);
    $t = owned_draft($u, $p['ref']);
    $f = tender_fields(body(), $t, true);
    q("UPDATE tenders SET title=?, category=?, budget_etb=?, deadline=?, location=?, description=?, materials=?, specifications=?, other_requirements=?, bidding_mode=?,
              min_grade=?, duration_months=?, requirements=?, status='Open', published_at=UTC_TIMESTAMP() WHERE id=?",
      [$f['title'], $f['category'], $f['budget_etb'], $f['deadline'], $f['location'], $f['description'], $f['materials'], $f['specifications'], $f['other_requirements'], $f['bidding_mode'],
       $f['min_grade'], $f['duration_months'], $f['requirements'], $t['id']]);
    audit((int)$u['id'], 'TENDER_PUBLISHED', 'tender', (int)$t['id'], ['reference' => $t['reference']]);
    respond(['project' => tender_shape(find_tender($p['ref']))]);
}

function h_tender_delete(array $p): void
{
    $u = auth(['Client']);
    $t = owned_draft($u, $p['ref']);
    q('DELETE FROM tenders WHERE id = ?', [$t['id']]);
    respond(['ok' => true]);
}

function h_tender_invite(array $p): void
{
    $u = auth(['Client']);
    $t = find_tender($p['ref']);
    if ((int)$t['client_id'] !== (int)$u['id']) throw new ApiError('You do not have permission for this action.', 403);
    if ($t['bidding_mode'] !== 'Restricted Bidding') throw new ApiError('Invitations are only for Restricted Bidding tenders.', 409);
    if (!in_array($t['status'], ['Draft', 'Open'], true)) throw new ApiError('This tender is no longer accepting changes.', 409);

    $refs = array_filter((array)(body()['contractorIds'] ?? []), 'is_string');
    $added = 0;
    foreach ($refs as $r) {
        $c = q_one("SELECT cp.user_id FROM contractor_profiles cp JOIN users u ON u.id = cp.user_id
                    WHERE cp.reference = ? AND u.status = 'Active' AND cp.verified_at IS NOT NULL", [$r]);
        if (!$c) continue;
        $ins = q('INSERT IGNORE INTO tender_invitations (tender_id, contractor_id) VALUES (?,?)', [$t['id'], $c['user_id']]);
        if ($ins->rowCount() && $t['status'] === 'Open') {
            notify((int)$c['user_id'], 'Status Changes', "You are invited to bid: {$t['reference']}", (string)$t['title']);
        }
        $added += $ins->rowCount();
    }
    respond(['ok' => true, 'invited' => $added]);
}
