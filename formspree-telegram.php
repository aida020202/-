<?php
// Webhook для пересылки Formspree в Telegram
$bot_token = '8598506038:AAHIXT4-5SufuxVF_Pr3w7DADGBNAPUd-f0';
$chat_id = '1222331975';

// Получаем данные от Formspree
$json_data = file_get_contents('php://input');
$data = json_decode($json_data, true);

// Formspree отправляет данные в формате submission
if (isset($data['submission'])) {
    $submission = $data['submission'];
    $name = $submission['name'] ?? 'Не указано';
    $phone = $submission['phone'] ?? 'Не указано';
    $form_type = $submission['form_type'] ?? 'form';
    
    // Формируем сообщение для Telegram
    $message = "🌟 Новая заявка с сайта BlissWay!\n\n";
    $message .= "📝 Тип: " . ($form_type === 'booking' ? 'Бронирование тура' : ($form_type === 'presentation' ? 'Получение презентации' : 'Быстрая заявка')) . "\n";
    $message .= "👤 Имя: " . htmlspecialchars($name) . "\n";
    $message .= "📞 Телефон: " . htmlspecialchars($phone) . "\n";
    $message .= "🕐 Время: " . date('d.m.Y H:i') . "\n";
    $message .= "📧 Источник: Formspree";
    
    // Отправляем в Telegram
    $url = "https://api.telegram.org/bot{$bot_token}/sendMessage";
    $telegram_data = [
        'chat_id' => $chat_id,
        'text' => $message,
        'parse_mode' => 'HTML'
    ];
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $telegram_data);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    
    $response = curl_exec($ch);
    curl_close($ch);
    
    // Логируем для отладки
    file_put_contents('formspree-log.txt', date('Y-m-d H:i:s') . " - " . $json_data . "\n", FILE_APPEND);
}

// Возвращаем успешный ответ
header('Content-Type: application/json');
echo json_encode(['success' => true]);
?>
