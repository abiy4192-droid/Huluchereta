<?php
declare(strict_types=1);


const BID_SELECT = "SELECT b.*, t.reference AS tender_ref, t.title AS tender_title, t.deadline AS tender_deadline,
        t.status AS tender_status, t.client_id, cp.reference AS contractor_ref, cp.company_name
     FROM bids b
     JOIN tenders t ON t.id = b.tender_id
     JOIN contractor_profiles cp ON cp.user_id = b.contractor_id";

function bid_shape(array $b, bool $showAmount = true): array
{
    $when = strtotime($b['submitted_at'] . ' UTC');
    return [
        'id'           => $b['reference'],
        'projectId'    => $b['tender_ref'],
        'projectTitle' => $b['tender_title'],
        'contractorId' => $b['contractor_ref'],
        'contractorName' => $b['company_name'],
        'amountETB'    => $showAmount ? (float)$b['amount_etb'] : null,
        'sealed'       => !$showAmount,
        'duration'     => fmt_months($b['duration_months']),
        'submittedAt'  => (new DateTime('@' . $when))->setTimezone(new DateTimeZone('Africa/Addis_Ababa'))->format('Y-m-d H:i') . ' EAT',
        'submittedAtIso' => iso($b['submitted_at']),
        'status'       => $b['status'],
    ];
}

function tender_deadline_passed(array $t): bool
{
    return $t['deadline'] !== null && strtotime($t['deadline'] . ' UTC') <= time();
}

function h_bid_submit(array $p): void
{
    $u = auth(['Contractor']);
    $t = find_tender($p['ref']);
    $c = my_contractor_row($u);
    if (!$c) throw new ApiError('Contractor profile not found.', 404);

    if ($t['status'] !== 'Open' || tender_deadline_passed($t)) throw new ApiError('This tender is closed for bidding.', 409);
    $el = eligibility($t, $c);
    if ($el['status'] !== 'ELIGIBLE') throw new ApiError($el['reason'], 403, ['eligibility' => $el]);

    $b = body();
    $amountRaw = str_replace(',', '', (string)($b['amountETB'] ?? ''));
    if (!is_numeric($amountRaw) || (float)$amountRaw <= 0) throw new ApiError('Enter a valid bid amount in ETB.', 422);
    $amount = round((float)$amountRaw, 2);
    if ($amount >= 1.0E16) throw new ApiError('Bid amount is too large.', 422);
    $months = parse_months($b['duration'] ?? ($b['durationMonths'] ?? null)) ?? 0.0;
    if ($months <= 0 || $months > 240) throw new ApiError('Enter a valid completion duration (e.g., 9 Months).', 422);

    if (q_val('SELECT 1 FROM bids WHERE tender_id = ? AND contractor_id = ?', [$t['id'], $u['id']])) {
        throw new ApiError('You have already submitted a bid for this tender.', 409);
    }
    $ref = new_reference('BID-HSN', 'bids', 420, 9999);
    try {
        q('INSERT INTO bids (reference, tender_id, contractor_id, amount_etb, duration_months) VALUES (?,?,?,?,?)',
          [$ref, $t['id'], $u['id'], $amount, $months]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') throw new ApiError('You have already submitted a bid for this tender.', 409);
        throw $e;
    }
    $bidId = (int)db()->lastInsertId();
    audit((int)$u['id'], 'BID_SUBMITTED', 'bid', $bidId, ['reference' => $ref, 'tender' => $t['reference']]);
    notify((int)$u['id'], 'Status Changes', "Bid $ref Submitted & Under Evaluation",
        'Your sealed bid of ETB ' . number_format($amount, 2) . " for {$t['title']} has been recorded.");
    notify((int)$t['client_id'], 'Status Changes', "New sealed bid on {$t['reference']}",
        'A verified contractor submitted a bid. Amounts stay sealed until the deadline.');
    respond(['bid' => bid_shape(q_one(BID_SELECT . ' WHERE b.id = ?', [$bidId]))], 201);
}

function h_bids_mine(): void
{
    $u = auth(['Contractor']);
    close_expired_tenders();
    $rows = q_all(BID_SELECT . ' WHERE b.contractor_id = ? ORDER BY b.submitted_at DESC, b.id DESC', [$u['id']]);
    respond(['bids' => array_map('bid_shape', $rows)]);
}

function h_bid_withdraw(array $p): void
{
    $u = auth(['Contractor']);
    close_expired_tenders();
    $b = q_one(BID_SELECT . ' WHERE b.reference = ? AND b.contractor_id = ?', [$p['ref'], $u['id']]);
    if (!$b) throw new ApiError('Bid not found.', 404);
    if ($b['tender_status'] !== 'Open' || strtotime($b['tender_deadline'] . ' UTC') <= time()) throw new ApiError('Bids cannot be withdrawn after the deadline.', 409);
    if ($b['status'] === 'Withdrawn') throw new ApiError('Bid is already withdrawn.', 409);
    q("UPDATE bids SET status = 'Withdrawn' WHERE id = ?", [$b['id']]);
    audit((int)$u['id'], 'BID_WITHDRAWN', 'bid', (int)$b['id'], ['reference' => $b['reference']]);
    respond(['ok' => true]);
}

function h_tender_bids(array $p): void
{
    $u = auth(['Client', 'Editor', 'SuperAdmin']);
    $t = find_tender($p['ref']);
    if ($u['role'] === 'Client' && (int)$t['client_id'] !== (int)$u['id']) throw new ApiError('You do not have permission for this action.', 403);

    $open = !tender_deadline_passed($t) && $t['status'] === 'Open';
    $rows = q_all(BID_SELECT . " WHERE b.tender_id = ? AND b.status <> 'Withdrawn' ORDER BY b.amount_etb ASC, b.id ASC", [$t['id']]);
    $out = [];
    foreach ($rows as $r) {
        $s = bid_shape($r, !$open);
        $cr = q_one('SELECT * FROM contractor_profiles WHERE reference = ?', [$r['contractor_ref']]);
        $s['contractor'] = $cr ? contractor_shape($cr, false) : null;
        $out[] = $s;
    }
    if ($open) {
        usort($out, fn($a, $b) => strcmp($a['id'], $b['id']));
    }
    respond(['project' => tender_shape($t), 'sealed' => $open, 'bids' => $out]);
}

function h_bid_shortlist(array $p): void
{
    $u = auth(['Client']);
    close_expired_tenders();
    $b = q_one(BID_SELECT . ' WHERE b.reference = ?', [$p['ref']]);
    if (!$b || (int)$b['client_id'] !== (int)$u['id']) throw new ApiError('Bid not found.', 404);
    if (!tender_deadline_passed(['deadline' => $b['tender_deadline']])) throw new ApiError('Bids are sealed until the deadline.', 409);
    if (!in_array($b['status'], ['Under Review', 'Shortlisted'], true)) throw new ApiError('This bid cannot be shortlisted.', 409);
    q("UPDATE bids SET status = 'Shortlisted' WHERE id = ?", [$b['id']]);
    notify((int)$b['contractor_id'], 'Status Changes', "Bid {$b['reference']} Shortlisted", "Your bid for {$b['tender_title']} was shortlisted.");
    respond(['ok' => true]);
}

function h_award(array $p): void
{
    $u = auth(['Client']);
    $b = body();
    $pdo = db();
    $pdo->beginTransaction();
    try {
        close_expired_tenders();
        $t = q_one('SELECT * FROM tenders WHERE reference = ? FOR UPDATE', [$p['ref']]);
        if (!$t || (int)$t['client_id'] !== (int)$u['id']) throw new ApiError('Tender not found.', 404);
        if ($t['status'] === 'Awarded') throw new ApiError('This tender has already been awarded.', 409);
        if ($t['status'] !== 'Closed') throw new ApiError('A tender can only be awarded after its deadline has passed.', 409);

        $win = q_one("SELECT * FROM bids WHERE reference = ? AND tender_id = ? AND status IN ('Under Review','Shortlisted')",
                     [str($b['bidId'] ?? '', 40), $t['id']]);
        if (!$win) throw new ApiError('Choose one of the bids submitted for this tender.', 422);

        q('INSERT INTO awards (tender_id, bid_id, client_id, note) VALUES (?,?,?,?)', [$t['id'], $win['id'], $u['id'], str($b['note'] ?? '', 5000) ?: null]);
        q("UPDATE bids SET status = 'Won' WHERE id = ?", [$win['id']]);
        q("UPDATE bids SET status = 'Lost' WHERE tender_id = ? AND id <> ? AND status IN ('Under Review','Shortlisted')", [$t['id'], $win['id']]);
        q("UPDATE tenders SET status = 'Awarded' WHERE id = ?", [$t['id']]);
        audit((int)$u['id'], 'TENDER_AWARDED', 'tender', (int)$t['id'], ['reference' => $t['reference'], 'bid' => $win['reference']]);

        $bidders = q_all("SELECT contractor_id, id FROM bids WHERE tender_id = ? AND status IN ('Won','Lost')", [$t['id']]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        if ($e instanceof PDOException && $e->getCode() === '23000') throw new ApiError('This tender has already been awarded.', 409);
        throw $e;
    }
    foreach ($bidders as $r) {
        $won = (int)$r['id'] === (int)$win['id'];
        notify((int)$r['contractor_id'], 'Award Result',
            $won ? "Congratulations! You won {$t['reference']}" : "Tender {$t['reference']} was awarded to another bidder",
            $won ? "Your bid was selected for: {$t['title']}." : "Thank you for bidding on: {$t['title']}.");
    }
    respond(['ok' => true, 'message' => 'Award confirmed and notifications sent to all bidders.']);
}
