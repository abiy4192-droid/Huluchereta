<?php

declare(strict_types=1);


function application_shape(array $a, bool $detail = false): array
{
    $uid = (int)$a['user_id'];
    $isC = $a['role'] === 'Contractor';
    $prof = $isC
        ? q_one('SELECT * FROM contractor_profiles WHERE user_id = ?', [$uid])
        : q_one('SELECT * FROM client_profiles WHERE user_id = ?', [$uid]);
    $u = q_one('SELECT full_name, email, phone FROM users WHERE id = ?', [$uid]);

    $docs = array_map(fn($d) => [
        'id'              => (int)$d['id'],
        'docKey'          => $d['doc_type'],
        'type'            => $d['doc_type'],
        'label'           => doc_label((string)$d['doc_type']),
        'name'            => $d['original_name'],
        'fileName'        => $d['original_name'],
        'mime'            => $d['mime_type'],
        'size'            => (int)$d['size'],
        'status'          => $d['status'],
        'resendRequested' => (bool)($d['resend_requested'] ?? 0),
        'resendReason'    => $d['resend_reason'] ?? '',
        'expiresAt'       => $d['expires_at'],
        'url'             => '/api/documents/' . $d['id'],
    ], q_all('SELECT * FROM documents WHERE application_id = ? ORDER BY id', [$a['id']]));

    $resendDocs = [];
    foreach ($docs as $d) {
        if ($d['resendRequested']) {
            $resendDocs[] = [
                'id'     => $d['id'],
                'docKey' => $d['docKey'],
                'label'  => $d['label'],
                'reason' => $d['resendReason'] !== '' ? $d['resendReason'] : 'Please upload an updated file.',
            ];
        }
    }

    $out = [
        'id'            => $a['reference'],
        'role'          => $a['role'],
        'applicantName' => $prof['company_name'] ?? $prof['legal_name'] ?? $u['full_name'],
        'email'         => $u['email'],
        'tin'           => $prof['tin'] ?? '',
        'licenseNo'     => $isC ? ($prof['business_license_no'] ?? '') : ($prof['registration_no'] ?? ''),
        'cocNo'         => $isC ? ($prof['coc_number'] ?? '') : 'N/A',
        'address'       => $prof['address'] ?? '',
        'phone'         => $u['phone'],
        'submittedDate' => substr($a['submitted_at'], 0, 10),
        'status'        => $a['status'],
        'note'          => $a['review_note'] ?? '',
        'resendDocs'    => $resendDocs,
        'documents'     => $docs,
    ];
    if ($detail) {
        $out['contactName'] = $u['full_name'];
        if ($isC) {
            $out['licenseGrade'] = grade_label($prof['license_grade'] !== null ? (int)$prof['license_grade'] : null, (bool)$prof['is_consultancy']);
            $out['tradeCategories'] = json_decode($prof['trade_categories'], true) ?: [];
            $out['issuingAuthority'] = $prof['issuing_authority'];
        } else {
            $out['orgType'] = $prof['org_type'];
            $out['entityCategory'] = $prof['entity_category'];
            $out['representative'] = ['name' => $prof['rep_name'], 'title' => $prof['rep_title'], 'phone' => $prof['rep_phone']];
        }
        $out['history'] = array_map(fn($r) => [
            'decision' => $r['decision'],
            'note' => $r['note'],
            'editor' => $r['editor_name'],
            'at' => iso($r['created_at']),
        ], q_all('SELECT ra.*, u.full_name AS editor_name FROM review_actions ra JOIN users u ON u.id = ra.editor_id
                  WHERE ra.application_id = ? ORDER BY ra.id DESC', [$a['id']]));
    }
    return $out;
}

function h_editor_applications(): void
{
    auth(['Editor', 'SuperAdmin']);
    $args = [];
    $sql = 'SELECT * FROM applications';
    if (!empty($_GET['status'])) {
        $sql .= ' WHERE status = ?';
        $args[] = $_GET['status'];
    }
    $rows = q_all($sql . " ORDER BY FIELD(status,'Pending Review','Changes Requested','Active','Rejected'), submitted_at DESC", $args);
    respond(['applications' => array_map(fn($a) => application_shape($a, true), $rows)]);
}

function h_editor_application(array $p): void
{
    auth(['Editor', 'SuperAdmin']);
    $a = q_one('SELECT * FROM applications WHERE reference = ?', [$p['ref']]);
    if (!$a) throw new ApiError('Application not found.', 404);
    respond(['application' => application_shape($a, true)]);
}

function opt_date($v, string $label): ?string
{
    $v = trim((string)($v ?? ''));
    if ($v === '' || strtolower($v) === 'permanent') return null;
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $v) || !checkdate((int)substr($v, 5, 2), (int)substr($v, 8, 2), (int)substr($v, 0, 4))) {
        throw new ApiError("$label must be a date like 2027-06-30.", 422);
    }
    return $v;
}

function h_editor_decision(array $p): void
{
    $ed = auth(['Editor', 'SuperAdmin']);
    $b = body();
    $map = [
        'Active' => 'Approve',
        'Approve' => 'Approve',
        'Changes Requested' => 'Request Changes',
        'Request Changes' => 'Request Changes',
        'Rejected' => 'Reject',
        'Reject' => 'Reject'
    ];
    $decision = $map[str($b['decision'] ?? '', 40)] ?? throw new ApiError('Unknown decision.', 422);
    $status = ['Approve' => 'Active', 'Request Changes' => 'Changes Requested', 'Reject' => 'Rejected'][$decision];
    $note = str($b['note'] ?? '', 5000);
    if ($note === '') $note = $decision === 'Approve' ? 'Approved & activated by Huluchereta editorial team.' : 'Please update requested details/documents.';

    $resendItems = [];
    if ($decision === 'Request Changes' && is_array($b['resendDocs'] ?? null)) {
        foreach ($b['resendDocs'] as $item) {
            if (!is_array($item)) continue;
            $key = str($item['docKey'] ?? ($item['type'] ?? ''), 60);
            $reason = str($item['reason'] ?? '', 1000);
            if ($key !== '') {
                $resendItems[$key] = $reason !== '' ? $reason : 'Please upload an updated file.';
            }
        }
    }

    $pdo = db();
    $pdo->beginTransaction();
    try {
        $a = q_one('SELECT * FROM applications WHERE reference = ? FOR UPDATE', [$p['ref']]);
        if (!$a) throw new ApiError('Application not found.', 404);
        if ($a['status'] === 'Active') throw new ApiError('This application is already approved.', 409);
        if ((int)$a['user_id'] === (int)$ed['id']) throw new ApiError('You cannot review your own application.', 403);
        $uid = (int)$a['user_id'];

        if ($decision === 'Approve' && $a['role'] === 'Contractor') {
            $x = is_array($b['expiry'] ?? null) ? $b['expiry'] : [];
            $bl  = opt_date($x['businessLicenseExpiry'] ?? null, 'Business license expiry');
            $coc = opt_date($x['cocExpiry'] ?? null, 'CoC expiry');
            $tc  = opt_date($x['taxClearanceExpiry'] ?? null, 'Tax clearance expiry');
            $vat = opt_date($x['vatExpiry'] ?? null, 'VAT expiry');
            if (!$bl || !$coc) throw new ApiError('Enter the Business License and CoC expiry dates from the uploaded documents before approving.', 422);
            q(
                'UPDATE contractor_profiles SET business_license_expiry = ?, coc_expiry = ?, tax_clearance_no = ?, tax_clearance_expiry = ?,
                    vat_no = ?, vat_expiry = ?, verified_at = UTC_TIMESTAMP() WHERE user_id = ?',
                [$bl, $coc, str($x['taxClearanceNo'] ?? '', 60) ?: null, $tc, str($x['vatNo'] ?? '', 60) ?: null, $vat, $uid]
            );
        }

        if ($decision === 'Approve') {
            q("UPDATE documents SET status = 'Verified', resend_requested = 0, resend_reason = NULL WHERE application_id = ? AND status = 'Uploaded'", [$a['id']]);
        } elseif ($decision === 'Request Changes') {
            q('UPDATE documents SET resend_requested = 0, resend_reason = NULL WHERE application_id = ?', [$a['id']]);
            foreach ($resendItems as $docKey => $reason) {
                q(
                    'UPDATE documents SET resend_requested = 1, resend_reason = ? WHERE application_id = ? AND doc_type = ?',
                    [$reason, $a['id'], $docKey]
                );
            }
        } else {
            q('UPDATE documents SET resend_requested = 0, resend_reason = NULL WHERE application_id = ?', [$a['id']]);
        }

        q(
            'UPDATE applications SET status = ?, review_note = ?, reviewed_at = UTC_TIMESTAMP(), reviewed_by = ? WHERE id = ?',
            [$status, $note, $ed['id'], $a['id']]
        );
        q('UPDATE users SET status = ? WHERE id = ?', [$status, $uid]);
        q(
            'INSERT INTO review_actions (application_id, editor_id, decision, note) VALUES (?,?,?,?)',
            [$a['id'], $ed['id'], $decision, $note]
        );
        audit(
            (int)$ed['id'],
            ['Approve' => 'APPLICATION_APPROVED', 'Request Changes' => 'APPLICATION_CHANGES_REQUESTED', 'Reject' => 'APPLICATION_REJECTED'][$decision],
            'application',
            (int)$a['id'],
            ['applicant' => $a['reference'], 'resendDocs' => array_keys($resendItems)]
        );
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }

    if ($decision === 'Approve') {
        notify(
            $uid,
            'Changes Requested',
            'Editorial Verification Active — Verified Badge Issued',
            'Huluchereta editorial team has verified your eligibility documents and activated your account.'
        );
    } elseif ($decision === 'Request Changes') {
        notify($uid, 'Changes Requested', 'Changes requested on your application', $note);
    } else {
        notify($uid, 'Status Changes', 'Your application was rejected', $note);
    }
    respond(['ok' => true, 'application' => application_shape(q_one('SELECT * FROM applications WHERE reference = ?', [$p['ref']]), true)]);
}
