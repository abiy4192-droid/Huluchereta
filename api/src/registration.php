<?php
declare(strict_types=1);


const CONTRACTOR_DOCS = [
    'commercialLicense'     => ['Commercial Business License', true],
    'tinCertificate'        => ['TIN Certificate', true],
    'vatCertificate'        => ['VAT Certificate', true],
    'taxClearance'          => ['Tax Clearance Certificate', true],
    'cocCertificate'        => ['Certificate of Competence (CoC)', true],
    'pastProjectsPortfolio' => ['Past Projects Portfolio', true],
];
const CLIENT_DOCS = [
    'government' => [
        'establishmentMandate'         => ['Establishment Mandate / Proclamation', true],
        'procurementDelegationLetter'  => ['Official Procurement Delegation Letter', true],
        'publicBodyTin'                => ['Public Body TIN Certificate', true],
        'budgetClearance'              => ['Approved Budget / Procurement Plan Clearance', true],
        'standardBiddingDoc'           => ['Standard Bidding Document (SBD)', true],
    ],
    'private' => [
        'renewedBusinessLicense'       => ['Renewed Business License', true],
        'taxClearanceCertificate'      => ['Tax Clearance Certificate', true],
        'vatRegistrationCertificate'   => ['VAT Registration Certificate', true],
        'investmentPermit'             => ['Investment Permit (If Applicable)', false],
        'constructionLicenseGrade'     => ['Construction License (Grade 1-10)', false],
        'landLeaseOwnership'           => ['Land Lease / Ownership Documents', true],
        'esiaClearance'                => ['Environmental & Social Impact Assessment (ESIA)', false],
    ],
];

function doc_label(string $key): string
{
    if (isset(CONTRACTOR_DOCS[$key])) return CONTRACTOR_DOCS[$key][0];
    foreach (CLIENT_DOCS as $group) if (isset($group[$key])) return $group[$key][0];
    return $key;
}

function incoming_documents(): array
{
    $out = [];
    $f = $_FILES['documents'] ?? null;
    if (!$f || !is_array($f['name'] ?? null)) return $out;
    foreach ($f['name'] as $key => $val) {
        if (!is_string($val)) continue;
        if (($f['error'][$key] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) continue;
        $out[(string)$key] = [
            'name' => $val, 'type' => $f['type'][$key], 'tmp_name' => $f['tmp_name'][$key],
            'error' => $f['error'][$key], 'size' => $f['size'][$key],
        ];
    }
    return $out;
}

function h_register(array $p): void
{
    $role = ['contractor' => 'Contractor', 'client' => 'Client'][$p['role'] ?? ''] ?? throw new ApiError('Endpoint not found.', 404);
    $b = body();

    $fullName = str($b['fullName'] ?? '', 150);
    $email = strtolower(str($b['email'] ?? '', 255));
    $phone = norm_phone(str($b['phone'] ?? '', 30));
    $password = (string)($b['password'] ?? '');
    if (!valid_name($fullName)) throw new ApiError('Enter a valid full name (it must contain letters).', 422);
    if (!valid_email($email))   throw new ApiError('Enter a valid email address.', 422);
    if ($phone === null)        throw new ApiError('Phone number must start with +251 followed by exactly 9 digits.', 422);
    if ($e = password_error($password)) throw new ApiError($e, 422);
    if ($password !== (string)($b['confirmPassword'] ?? $password)) throw new ApiError('Passwords do not match.', 422);
    if (!email_proof_ok($email, (string)($b['verificationToken'] ?? ''))) {
        throw new ApiError('Please verify your email address with the code we sent you.', 422);
    }
    if (q_val('SELECT 1 FROM users WHERE email = ?', [$email])) throw new ApiError('This email is already registered. Please log in.', 409);

    $legalName = str($b['legalName'] ?? '', 255);
    $tin = preg_replace('/\D/', '', (string)($b['tin'] ?? ''));
    $address = str($b['address'] ?? '', 255);
    if (!valid_name($legalName)) throw new ApiError('Enter the legal name of your organization.', 422);
    if (strlen($tin) !== 10) throw new ApiError('TIN must be exactly 10 digits.', 422);
    if (q_val('SELECT 1 FROM contractor_profiles WHERE tin = ?', [$tin]) || q_val('SELECT 1 FROM client_profiles WHERE tin = ?', [$tin])) {
        throw new ApiError('This TIN is already registered.', 409);
    }
    if ($address === '') throw new ApiError('Enter your address in Hossana City.', 422);

    $profile = [];
    if ($role === 'Contractor') {
        $licenseNo = str($b['businessLicenseNo'] ?? '', 80);
        $coc = str($b['cocNumber'] ?? '', 80);
        $authority = str($b['issuingAuthority'] ?? '', 255);
        $cats = array_values(array_unique(array_filter((array)($b['tradeCategories'] ?? []), 'is_string')));
        [$grade, $consultancy] = parse_grade(str($b['licenseGrade'] ?? '', 60));
        if ($licenseNo === '') throw new ApiError('Enter your Business License number.', 422);
        if ($coc === '') throw new ApiError('Enter your Certificate of Competence (CoC) number.', 422);
        if ($authority === '') throw new ApiError('Enter the issuing authority.', 422);
        if (!$cats || array_diff($cats, TRADE_CATEGORIES)) throw new ApiError('Select at least one valid trade category.', 422);
        $docRules = CONTRACTOR_DOCS;
        $profile = compact('licenseNo', 'coc', 'authority', 'cats', 'grade', 'consultancy');
    } else {
        $orgType = str($b['orgType'] ?? '', 60);
        $category = str($b['entityCategory'] ?? '', 20);
        $regNo = str($b['registrationNo'] ?? '', 80);
        $repName = str($b['repName'] ?? '', 150);
        $repTitle = str($b['repTitle'] ?? '', 150);
        $repPhone = norm_phone(str($b['repPhone'] ?? '', 30));
        if (!in_array($orgType, ['Governmental institution', 'Private developer'], true)) throw new ApiError('Choose a valid organization type.', 422);
        if (!isset(CLIENT_DOCS[$category])) throw new ApiError('Choose an entity category.', 422);
        if ($regNo === '') throw new ApiError('Enter your registration number.', 422);
        if (!valid_name($repName) || $repTitle === '') throw new ApiError("Enter the authorized representative's name and title.", 422);
        if ($repPhone === null) throw new ApiError("Representative phone must start with +251 followed by exactly 9 digits.", 422);
        $docRules = CLIENT_DOCS[$category];
        $profile = compact('orgType', 'category', 'regNo', 'repName', 'repTitle', 'repPhone');
    }

    $files = incoming_documents();
    foreach ($docRules as $key => [$label, $required]) {
        if ($required && !isset($files[$key])) throw new ApiError("Please upload: $label.", 422);
    }
    $files = array_intersect_key($files, $docRules);

    $stored = [];
    $pdo = db();
    $pdo->beginTransaction();
    try {
        foreach ($files as $key => $f) $stored[$key] = save_upload($f);

        q("INSERT INTO users (full_name, email, phone, password_hash, role, status) VALUES (?,?,?,?,?, 'Pending Review')",
          [$fullName, $email, $phone, password_hash($password, PASSWORD_DEFAULT), $role]);
        $uid = (int)$pdo->lastInsertId();

        if ($role === 'Contractor') {
            q('INSERT INTO contractor_profiles (user_id, reference, company_name, tin, business_license_no, coc_number, issuing_authority,
                                                license_grade, is_consultancy, trade_categories, address)
               VALUES (?,?,?,?,?,?,?,?,?,?,?)',
              [$uid, 'ctr-' . bin2hex(random_bytes(4)), $legalName, $tin, $profile['licenseNo'], $profile['coc'], $profile['authority'],
               $profile['grade'], $profile['consultancy'] ? 1 : 0, json_encode($profile['cats'], JSON_UNESCAPED_UNICODE), $address]);
        } else {
            q('INSERT INTO client_profiles (user_id, legal_name, org_type, entity_category, tin, registration_no, address, rep_name, rep_title, rep_phone)
               VALUES (?,?,?,?,?,?,?,?,?,?)',
              [$uid, $legalName, $profile['orgType'], $profile['category'], $tin, $profile['regNo'], $address,
               $profile['repName'], $profile['repTitle'], $profile['repPhone']]);
        }

        $ref = new_reference('APP-HOS', 'applications', 100, 999);
        q("INSERT INTO applications (reference, user_id, role, status) VALUES (?,?,?, 'Pending Review')", [$ref, $uid, $role]);
        $appId = (int)$pdo->lastInsertId();

        foreach ($stored as $key => $s) {
            q("INSERT INTO documents (owner_id, application_id, doc_type, original_name, storage_path, mime_type, size, status)
               VALUES (?,?,?,?,?,?,?, 'Uploaded')",
              [$uid, $appId, $key, $s['original_name'], $s['storage_path'], $s['mime_type'], $s['size']]);
        }
        audit($uid, 'APPLICATION_SUBMITTED', 'application', $appId, ['reference' => $ref, 'role' => $role]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        foreach ($stored as $s) @unlink(cfg('storage_dir') . '/' . $s['storage_path']);
        throw $e;
    }
    respond(['ok' => true, 'reference' => $ref, 'status' => 'Pending Review',
             'message' => 'Application submitted for editorial review.'], 201);
}

function h_resubmit(): void
{
    $b = body();
    $email = strtolower(str($b['email'] ?? ''));
    $pass = (string)($b['password'] ?? '');
    if ($email === '' || $pass === '') throw new ApiError('Enter your email and password.', 422);

    $u = q_one('SELECT * FROM users WHERE email = ?', [$email]);
    if (!$u || !password_verify($pass, $u['password_hash'])) throw new ApiError('Invalid email or password.', 401);
    if ($u['status'] !== 'Changes Requested') throw new ApiError('Resubmission is only available when changes have been requested.', 409);

    $app = q_one('SELECT * FROM applications WHERE user_id = ? ORDER BY id DESC LIMIT 1', [(int)$u['id']]);
    if (!$app) throw new ApiError('Registration application not found.', 404);

    $incoming = incoming_documents();
    if (!$incoming) throw new ApiError('Please select at least one replacement document to resubmit.', 422);

    $pdo = db();
    $pdo->beginTransaction();
    $stored = [];
    try {
        foreach ($incoming as $docKey => $fileInfo) {
            $saved = save_upload($fileInfo);
            $stored[] = $saved;
            $docKey = str((string)$docKey, 60);
            $existing = q_one('SELECT id FROM documents WHERE application_id = ? AND doc_type = ? ORDER BY id DESC LIMIT 1', [(int)$app['id'], $docKey]);
            if ($existing) {
                q("UPDATE documents SET original_name = ?, storage_path = ?, mime_type = ?, size = ?, status = 'Uploaded',
                          resend_requested = 0, resend_reason = NULL WHERE id = ?",
                  [$saved['original_name'], $saved['storage_path'], $saved['mime_type'], $saved['size'], (int)$existing['id']]);
            } else {
                q("INSERT INTO documents (owner_id, application_id, doc_type, original_name, storage_path, mime_type, size, status, resend_requested, resend_reason)
                   VALUES (?,?,?,?,?,?,?, 'Uploaded', 0, NULL)",
                  [(int)$u['id'], (int)$app['id'], $docKey, $saved['original_name'], $saved['storage_path'], $saved['mime_type'], $saved['size']]);
            }
        }
        q("UPDATE applications SET status = 'Pending Review', submitted_at = UTC_TIMESTAMP() WHERE id = ?", [(int)$app['id']]);
        q("UPDATE users SET status = 'Pending Review' WHERE id = ?", [(int)$u['id']]);
        audit((int)$u['id'], 'APPLICATION_RESUBMITTED', 'application', (int)$app['id'], ['documents' => array_keys($incoming)]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        foreach ($stored as $s) @unlink(cfg('storage_dir') . '/' . $s['storage_path']);
        throw $e;
    }
    respond(['ok' => true, 'status' => 'Pending Review', 'message' => 'Updated documents submitted for editor review.']);
}
