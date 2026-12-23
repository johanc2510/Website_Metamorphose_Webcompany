<?php
/**
 * config.php do servidor próprio: os valores vêm do /opt/metamorphose/.env (ver .env.example).
 * O atualizar.sh copia este arquivo para www/api/config.php. Não guarde senhas aqui.
 */

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(404);
    exit;
}

$env = static fn(string $key, string $default = ''): string => (string)(getenv($key) ?: $default);

return [
    'to' => $env('CONTATO_PARA', 'metamorphose.webcompany@gmail.com'),
    'from' => $env('CONTATO_DE', 'site@metamorphose-webcompany.com.br'),
    'from_name' => 'Site Metamorphose',

    'smtp' => [
        'host' => $env('SMTP_HOST'),
        'port' => (int)$env('SMTP_PORT', '587'),
        'secure' => $env('SMTP_SECURE', 'tls'),
        'user' => $env('SMTP_USER'),
        'pass' => $env('SMTP_PASS'),
    ],

    'allowed_hosts' => ['metamorphose-webcompany.com.br', 'www.metamorphose-webcompany.com.br'],
    'storage_dir' => '/var/lib/metamorphose',
    'save_copy' => true,
    'rate_limit' => 5,
    'rate_window' => 600,
    'timezone' => 'America/Sao_Paulo',
    'secret' => $env('CONTATO_SECRET'),
];
