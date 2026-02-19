<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

// Telegram конфигурация
$bot_token = '8598506038:AAHIXT4-5SufuxVF_Pr3w7DADGBNAPUd-f0';
$chat_id = '1222331975';

// Получаем данные из формы
$name = $_POST['name'] ?? '';
$phone = $_POST['phone'] ?? '';
$form_type = $_POST['form_type'] ?? 'form';

// Валидация
if (empty($name) || empty($phone)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Заполните имя и телефон']);
    exit;
}

// Формируем сообщение
$message = "🌟 Новая заявка с сайта BlissWay!\n\n";
$message .= "📝 Тип: " . ($form_type === 'booking' ? 'Бронирование тура' : ($form_type === 'presentation' ? 'Получение презентации' : 'Быстрая заявка')) . "\n";
$message .= "👤 Имя: " . htmlspecialchars($name) . "\n";
$message .= "📞 Телефон: " . htmlspecialchars($phone) . "\n";
$message .= "🕐 Время: " . date('d.m.Y H:i') . "\n";
$message .= "🌐 IP: " . ($_SERVER['REMOTE_ADDR'] ?? 'Неизвестно');

// Отправляем в Telegram
$telegram_url = "https://api.telegram.org/bot{$bot_token}/sendMessage";
$post_data = [
    'chat_id' => $chat_id,
    'text' => $message,
    'parse_mode' => 'HTML'
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $telegram_url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $post_data);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
curl_setopt($ch, CURLOPT_TIMEOUT, 10);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

// Проверяем результат
if ($http_code === 200) {
    echo json_encode(['success' => true, 'message' => 'Заявка отправлена в Telegram!']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Ошибка отправки в Telegram']);
}
?>
