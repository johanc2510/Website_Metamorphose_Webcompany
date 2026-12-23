<?php
/**
 * Cliente SMTP mínimo (SSL/465 ou STARTTLS/587, AUTH LOGIN), sem dependências.
 * Quando $config['smtp']['host'] está vazio, usa a função mail() do PHP.
 */

declare(strict_types=1);

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(404);
    exit;
}

function encode_header(string $text): string
{
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

/**
 * @param array<string,mixed> $config
 */
function send_mail(array $config, string $to, string $subject, string $body, string $replyTo, string $replyName): void
{
    $from = (string)$config['from'];
    $fromName = (string)($config['from_name'] ?? 'Site Metamorphose');

    $headers = [
        'Date: ' . date('r'),
        'From: ' . encode_header($fromName) . " <{$from}>",
        'To: <' . $to . '>',
        'Reply-To: ' . encode_header($replyName) . " <{$replyTo}>",
        'Subject: ' . encode_header($subject),
        'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . (explode('@', $from)[1] ?? 'localhost') . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];
    $encodedBody = chunk_split(base64_encode($body));

    $smtp = $config['smtp'] ?? [];
    if (empty($smtp['host'])) {
        // mail() recebe To e Subject separadamente
        $extra = array_filter($headers, fn($h) => !str_starts_with($h, 'To:') && !str_starts_with($h, 'Subject:'));
        if (!mail($to, encode_header($subject), $encodedBody, implode("\r\n", $extra), '-f' . $from)) {
            throw new RuntimeException('mail() falhou');
        }
        return;
    }

    $host = (string)$smtp['host'];
    $port = (int)($smtp['port'] ?? 587);
    $secure = (string)($smtp['secure'] ?? 'tls'); // 'ssl' (465) ou 'tls' (STARTTLS, 587)
    $timeout = 15;

    $remote = ($secure === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $host]]);
    $fp = @stream_socket_client($remote, $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) {
        throw new RuntimeException("Ligação SMTP falhou: {$errstr} ({$errno})");
    }
    stream_set_timeout($fp, $timeout);

    $read = function () use ($fp): string {
        $data = '';
        while (($line = fgets($fp, 515)) !== false) {
            $data .= $line;
            if (isset($line[3]) && $line[3] === ' ') {
                break;
            }
        }
        return $data;
    };
    $cmd = function (string $command, array $expect) use ($fp, $read): string {
        if ($command !== '') {
            fwrite($fp, $command . "\r\n");
        }
        $res = $read();
        $code = (int)substr($res, 0, 3);
        if (!in_array($code, $expect, true)) {
            $shown = str_starts_with($command, 'AUTH') || strlen($command) > 60 ? '[oculto]' : $command;
            throw new RuntimeException("SMTP inesperado após {$shown}: " . trim($res));
        }
        return $res;
    };

    $ehloHost = $_SERVER['SERVER_NAME'] ?? 'localhost';
    $cmd('', [220]);
    $cmd('EHLO ' . $ehloHost, [250]);

    if ($secure === 'tls') {
        $cmd('STARTTLS', [220]);
        if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)) {
            throw new RuntimeException('Falha ao iniciar TLS');
        }
        $cmd('EHLO ' . $ehloHost, [250]);
    }

    if (!empty($smtp['user'])) {
        $cmd('AUTH LOGIN', [334]);
        $cmd(base64_encode((string)$smtp['user']), [334]);
        $cmd(base64_encode((string)$smtp['pass']), [235]);
    }

    $cmd('MAIL FROM:<' . $from . '>', [250]);
    $cmd('RCPT TO:<' . $to . '>', [250, 251]);
    $cmd('DATA', [354]);

    // "dot-stuffing": linhas que começam com ponto recebem outro ponto
    $data = implode("\r\n", $headers) . "\r\n\r\n" . str_replace("\n.", "\n..", str_replace("\r\n", "\n", $encodedBody));
    $data = str_replace("\n", "\r\n", $data);
    $cmd($data . "\r\n.", [250]);
    $cmd('QUIT', [221]);
    fclose($fp);
}
