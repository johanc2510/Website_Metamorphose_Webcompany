<?php
/**
 * Copie este arquivo para config.php (no mesmo diretório) e preencha.
 * O config.php não é versionado no git.
 */

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(404);
    exit;
}

return [
    // Quem recebe os contatos
    'to' => 'metamorphose.webcompany@gmail.com',

    // Remetente: use um endereço do PRÓPRIO domínio (melhora a entrega e evita spam)
    'from' => 'site@metamorphose-webcompany.com.br',
    'from_name' => 'Site Metamorphose',

    // SMTP autenticado (recomendado). Deixe 'host' vazio para usar mail() do PHP.
    // Exemplos: Zoho/Hostinger/Locaweb (porta 465 + ssl) ou Gmail/Workspace com senha de app (587 + tls).
    'smtp' => [
        'host' => '',
        'port' => 587,
        'secure' => 'tls', // 'tls' (STARTTLS) ou 'ssl'
        'user' => '',
        'pass' => '',
    ],

    // Só aceita envios vindos destes domínios
    'allowed_hosts' => ['metamorphose-webcompany.com.br', 'www.metamorphose-webcompany.com.br'],

    // Pasta FORA da pasta pública, com permissão de escrita para o PHP
    // (limite de envios e cópia dos contatos). Ex.: /var/lib/metamorphose
    'storage_dir' => '/var/lib/metamorphose',

    // Guardar uma cópia de cada contato em storage_dir/contatos.jsonl
    'save_copy' => true,

    // Limite: no máximo N envios por IP a cada X segundos
    'rate_limit' => 5,
    'rate_window' => 600,

    'timezone' => 'America/Sao_Paulo',

    // Texto aleatório usado para anonimizar IPs nos arquivos de limite
    'secret' => 'troque-por-um-texto-aleatorio-longo',
];
