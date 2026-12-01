<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false, 'sentViaServer' => false, 'error' => 'POST required']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$to = filter_var($data['to'] ?? '', FILTER_VALIDATE_EMAIL);
$subject = trim($data['subject'] ?? '');
$body = trim($data['body'] ?? '');

if (!$to || !$subject || !$body) {
    echo json_encode(['ok' => false, 'sentViaServer' => false, 'error' => 'Missing email fields']);
    exit;
}

$headers = "From: AI Progres Houses Admin <noreply@aiprogres.ph>\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

$sent = @mail($to, $subject, $body, $headers);
echo json_encode([
    'ok' => true,
    'sentViaServer' => (bool)$sent,
    'to' => $to
]);
