<?php
// Конфигурация Telegram бота
$bot_token = '8598506038:AAHIXT4-5SufuxVF_Pr3w7DADGBNAPUd-f0';
$chat_id = '1222331975';

// Получаем данные из формы
$name = $_POST['name'] ?? '';
$phone = $_POST['phone'] ?? '';
$form_type = $_POST['form_type'] ?? 'quick';

// Проверяем, что данные не пустые
if (empty($name) || empty($phone)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Заполните все поля']);
    exit;
}

// Формируем сообщение
$message = "🌟 Новая заявка с сайта BlissWay!\n\n";
$message .= "📝 Тип: " . ($form_type === 'booking' ? 'Бронирование тура' : ($form_type === 'presentation' ? 'Получение презентации' : 'Быстрая заявка')) . "\n";
$message .= "👤 Имя: " . htmlspecialchars($name) . "\n";
$message .= "📞 Телефон: " . htmlspecialchars($phone) . "\n";
$message .= "🕐 Время: " . date('d.m.Y H:i') . "\n";
$message .= "🌐 Страница: " . ($_SERVER['HTTP_REFERER'] ?? 'Неизвестно');

// Отправляем в Telegram
$url = "https://api.telegram.org/bot{$bot_token}/sendMessage";
$data = [
    'chat_id' => $chat_id,
    'text' => $message,
    'parse_mode' => 'HTML'
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

// Проверяем результат
$result = json_decode($response, true);

if ($http_code === 200 && isset($result['ok']) && $result['ok']) {
    echo json_encode(['success' => true, 'message' => 'Заявка успешно отправлена!']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Ошибка отправки. Попробуйте позже.']);
}
?>
