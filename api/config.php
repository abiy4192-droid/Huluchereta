<?php
$DB_PORT            = 3306;
$DB_PASSWORD        = '';
$GMAIL_ADDRESS      = 'abiy4192@gmail.com';
$GMAIL_APP_PASSWORD = 'chhxutnnlblylmhc';
$JWT_SECRET         = 'change-this-to-any-long-random-text-of-40-or-more-characters-2026';

$SEND_REAL_EMAIL = $GMAIL_ADDRESS !== '' && $GMAIL_APP_PASSWORD !== '';

return [
    'db' => [
        'host' => '127.0.0.1',
        'port' => $DB_PORT,
        'name' => 'huluchereta',
        'user' => 'root',
        'pass' => $DB_PASSWORD,
    ],

    'jwt_secret'  => $JWT_SECRET,
    'access_ttl'  => 900,
    'refresh_ttl' => 604800,

    'cors_origins' => ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'],

    'debug' => true,

    'otp' => [
        'ttl'         => 120,
        'max_attempts' => 3,
        'resend_wait' => 30,
    ],

    'mail' => [
        'mode'      => $SEND_REAL_EMAIL ? 'smtp' : 'log',
        'from'      => $SEND_REAL_EMAIL ? $GMAIL_ADDRESS : 'no-reply@huluchereta.et',
        'from_name' => 'Huluchereta',
        'smtp' => [
            'host'   => 'smtp.gmail.com',
            'port'   => 587,
            'secure' => 'tls',
            'user'   => $GMAIL_ADDRESS,
            'pass'   => $GMAIL_APP_PASSWORD,
            'verify_tls' => true,
        ],
    ],

    'storage_dir' => __DIR__ . '/storage',
    'max_upload_bytes' => 5242880,

    'login_max_failures' => 5,
];
