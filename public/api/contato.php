<?php
/**
 * Metamorphose Webcompany — recebimento do formulário de contato.
 *
 * - Responde em JSON quando chamado via fetch (Accept: application/json)
 *   e redireciona quando o navegador envia o formulário sem JavaScript.
 * - Proteções: só POST, campo isca (honeypot), tempo mínimo de preenchimento,
 *   limite de envios por IP, validação e limpeza de todos os campos.
 * - Envio por SMTP autenticado (recomendado) ou pela função mail() do PHP.
 * - Opcionalmente guarda uma cópia de cada contato (JSON Lines) fora da pasta pública.
 *
 * Configuração: copie config.example.php para config.php e preencha.
 */

declare(strict_types=1);

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function respond(bool $ok, string $error = '', int $status = 200): never
{
    global $wantsJson;
    http_response_code($status);
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . ($ok ? '/contato/enviado' : '/contato?erro=' . rawurlencode($error)), true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Método não permitido', 405);
}

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    error_log('[contato] config.php ausente');
    respond(false, 'Formulário temporariamente indisponível', 503);
}
/** @var array<string,mixed> $config */
$config = require $configFile;
date_default_timezone_set((string)($config['timezone'] ?? 'America/Sao_Paulo'));

/* ---------- Origem ---------- */
$allowedHosts = $config['allowed_hosts'] ?? [];
$origin = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
if ($allowedHosts && $origin !== '') {
    $host = parse_url($origin, PHP_URL_HOST) ?: '';
    if (!in_array($host, $allowedHosts, true)) {
        respond(false, 'Origem não autorizada', 403);
    }
}

/* ---------- Anti-spam ---------- */
// Robôs costumam preencher todos os campos: o campo "website" é invisível para pessoas.
if (trim((string)($_POST['website'] ?? '')) !== '') {
    respond(true); // finge sucesso para não dar pistas ao robô
}

$ts = (int)($_POST['_ts'] ?? 0);
$elapsed = (int)(microtime(true) * 1000) - $ts;
if ($ts > 0 && $elapsed < 3000) {
    respond(true);
}

/* ---------- Limite por IP ---------- */
$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$limit = (int)($config['rate_limit'] ?? 5);
$window = (int)($config['rate_window'] ?? 600);
$rateDir = rtrim((string)($config['storage_dir'] ?? sys_get_temp_dir()), '/\\') . DIRECTORY_SEPARATOR . 'rate';
if (!is_dir($rateDir)) {
    @mkdir($rateDir, 0700, true);
}
$rateFile = $rateDir . DIRECTORY_SEPARATOR . hash('sha256', $ip . ($config['secret'] ?? '')) . '.json';
$now = time();
$hits = [];
if (is_file($rateFile)) {
    $hits = array_filter((array)json_decode((string)file_get_contents($rateFile), true), fn($t) => is_int($t) && $t > $now - $window);
}
if (count($hits) >= $limit) {
    respond(false, 'Muitos envios em pouco tempo. Aguarde alguns minutos', 429);
}

/* ---------- Validação ---------- */
function clean(string $key, int $max): string
{
    $v = $_POST[$key] ?? '';
    if (!is_string($v)) {
        return '';
    }
    $v = str_replace("\0", '', $v);
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
    $v = trim($v);
    return mb_substr($v, 0, $max);
}

function oneLine(string $v): string
{
    return trim(preg_replace('/\s+/u', ' ', $v) ?? '');
}

$nome = oneLine(clean('nome', 120));
$email = oneLine(clean('email', 160));
$telefone = oneLine(clean('telefone', 40));
$empresa = oneLine(clean('empresa', 160));
$mensagem = clean('mensagem', 5000);
$estagio = oneLine(clean('estagio', 80));
$prazo = oneLine(clean('prazo', 80));
$orcamento = oneLine(clean('orcamento', 80));
$origem = oneLine(clean('origem', 80));
$consent = ($_POST['consentimento'] ?? '') === 'sim';

$servicos = [];
foreach ((array)($_POST['servicos'] ?? []) as $s) {
    if (is_string($s) && count($servicos) < 10) {
        $servicos[] = oneLine(mb_substr($s, 0, 80));
    }
}

if (mb_strlen($nome) < 2) {
    respond(false, 'Indique o seu nome', 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Indique um e-mail válido', 422);
}
if (mb_strlen($mensagem) < 10) {
    respond(false, 'Conte-nos um pouco mais sobre o projeto', 422);
}
if (!$consent) {
    respond(false, 'É preciso aceitar a Política de Privacidade', 422);
}

/* ---------- Mensagem ---------- */
$linhas = [
    'Nome' => $nome,
    'E-mail' => $email,
    'Telefone' => $telefone,
    'Empresa' => $empresa,
    'Serviços' => implode(', ', $servicos),
    'Estágio' => $estagio,
    'Prazo' => $prazo,
    'Investimento' => $orcamento,
    'Origem' => $origem,
];

$body = "Novo contato pelo site metamorphose-webcompany.com.br\n\n";
foreach ($linhas as $k => $v) {
    if ($v !== '') {
        $body .= $k . ':' . str_repeat(' ', max(1, 13 - mb_strlen($k))) . $v . "\n";
    }
}
$body .= "\nMensagem:\n" . $mensagem . "\n\n---\nEnviado em " . date('d/m/Y H:i') . " · IP " . $ip . "\n";

$subject = 'Novo contato: ' . $nome . ($empresa !== '' ? ' (' . $empresa . ')' : '');

/* ---------- Cópia de segurança ---------- */
$saved = false;
if (!empty($config['save_copy']) && !empty($config['storage_dir'])) {
    $record = ['data' => date('c'), 'ip' => $ip] + $linhas + ['Mensagem' => $mensagem];
    $saved = false !== @file_put_contents(
        rtrim((string)$config['storage_dir'], '/\\') . DIRECTORY_SEPARATOR . 'contatos.jsonl',
        json_encode($record, JSON_UNESCAPED_UNICODE) . "\n",
        FILE_APPEND | LOCK_EX
    );
}

/* ---------- Envio ---------- */
require __DIR__ . '/lib/mailer.php';

try {
    send_mail($config, (string)$config['to'], $subject, $body, $email, $nome);
} catch (Throwable $e) {
    error_log('[contato] falha no envio: ' . $e->getMessage());
    // Se a cópia foi guardada, o contato não se perde: informamos sucesso ao visitante.
    if (!$saved) {
        respond(false, 'Não conseguimos enviar agora', 502);
    }
}

$hits[] = $now;
@file_put_contents($rateFile, json_encode(array_values($hits)), LOCK_EX);

respond(true);
