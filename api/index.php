<?php
declare(strict_types=1);


require __DIR__ . '/src/core.php';
foreach (['auth', 'registration', 'tenders', 'bids', 'profiles', 'editor', 'admin'] as $f) require __DIR__ . "/src/$f.php";

set_exception_handler(function (Throwable $e): void {
    if ($e instanceof ApiError) {
        respond(['error' => $e->getMessage()] + $e->extra, $e->status);
    }
    error_log('[huluchereta] ' . $e);
    $out = ['error' => 'Something went wrong on the server. Please try again.'];
    if (cfg('debug')) $out['debug'] = $e->getMessage() . ' @ ' . basename($e->getFile()) . ':' . $e->getLine();
    respond($out, 500);
});

cors();
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

$routes = [
    ['POST', '/send-verification-code',      'h_send_code'],
    ['POST', '/verify-code',                 'h_verify_code'],
    ['POST', '/register/:role',              'h_register'],
    ['POST', '/applications/resubmit',       'h_resubmit'],
    ['POST', '/auth/login',                  'h_login'],
    ['POST', '/auth/refresh',                'h_refresh'],
    ['POST', '/auth/logout',                 'h_logout'],
    ['POST', '/auth/password-reset',         'h_password_reset'],
    ['GET',  '/auth/me',                     'h_me'],
    ['PUT',  '/auth/password',               'h_change_password'],
    ['GET',  '/notifications',               'h_notifications'],
    ['POST', '/notifications/read-all',      'h_notifications_read_all'],
    ['POST', '/notifications/:id/read',      'h_notification_read'],
    ['GET',  '/settings/notifications',      'h_prefs_get'],
    ['PUT',  '/settings/notifications',      'h_prefs_put'],
    ['GET',  '/documents/:id',               'h_document'],
    ['GET',  '/tenders',                     'h_tenders_list'],
    ['GET',  '/tenders/:ref',                'h_tender_get'],
    ['GET',  '/contractors/:ref',            'h_contractor_get'],
    ['GET',  '/contractor/me',               'h_contractor_me'],
    ['PUT',  '/contractor/me',               'h_contractor_update'],
    ['POST', '/contractor/past-projects',    'h_past_project_add'],
    ['POST', '/tenders/:ref/bids',           'h_bid_submit'],
    ['GET',  '/bids/mine',                   'h_bids_mine'],
    ['POST', '/bids/:ref/withdraw',          'h_bid_withdraw'],
    ['GET',  '/client/me',                   'h_client_me'],
    ['GET',  '/contractors',                 'h_contractors_list'],
    ['POST', '/tenders',                     'h_tender_create'],
    ['PUT',  '/tenders/:ref',                'h_tender_update'],
    ['POST', '/tenders/:ref/publish',        'h_tender_publish'],
    ['DELETE', '/tenders/:ref',              'h_tender_delete'],
    ['POST', '/tenders/:ref/invitations',    'h_tender_invite'],
    ['GET',  '/tenders/:ref/bids',           'h_tender_bids'],
    ['POST', '/bids/:ref/shortlist',         'h_bid_shortlist'],
    ['POST', '/tenders/:ref/award',          'h_award'],
    ['GET',  '/editor/applications',         'h_editor_applications'],
    ['GET',  '/editor/applications/:ref',    'h_editor_application'],
    ['POST', '/editor/applications/:ref/decision', 'h_editor_decision'],
    ['GET',  '/admin/users',                 'h_admin_users'],
    ['POST', '/admin/users',                 'h_admin_user_create'],
    ['POST', '/admin/users/:id/status',      'h_admin_user_status'],
    ['GET',  '/admin/audit-logs',            'h_admin_audit'],
];

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = rawurldecode($path);
$pos = strpos($path, '/api/');
$path = $pos !== false ? substr($path, $pos + 4) : '/';
$path = '/' . trim($path, '/');
if ($path === '/index.php') $path = '/';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

$allowed = [];
foreach ($routes as [$m, $pattern, $handler]) {
    $rx = '#^' . preg_replace('#:([a-z]+)#', '(?P<$1>[^/]+)', $pattern) . '$#';
    if (!preg_match($rx, $path, $mm)) continue;
    if ($m !== $method) { $allowed[] = $m; continue; }
    $params = array_filter($mm, 'is_string', ARRAY_FILTER_USE_KEY);
    $handler($params);
    exit;
}
if ($path === '/') respond(['name' => 'Huluchereta API', 'status' => 'ok']);
if ($allowed) { header('Allow: ' . implode(', ', array_unique($allowed))); throw new ApiError('Method not allowed.', 405); }
throw new ApiError('Endpoint not found.', 404);
