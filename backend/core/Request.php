<?php
declare(strict_types=1);

namespace core;

use JsonException;

final class Request
{
    // Проверяет формат и размер запроса, затем декодирует JSON.
    public static function readJson(): array
    {
        $contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
        if ($contentType !== 'application/json') {
            Response::respond(['message' => 'Ожидается запрос в формате JSON.'], 415);
        }

        $body = file_get_contents('php://input', false, null, 0, 32769);
        if ($body === false || strlen($body) > 32768) {
            Response::respond(['message' => 'Запрос слишком большой.'], 413);
        }

        try {
            $data = json_decode($body, true, 32, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            Response::respond(['message' => 'Некорректные данные формы.'], 400);
        }
        if (!is_array($data)) {
            Response::respond(['message' => 'Некорректные данные формы.'], 400);
        }
        return $data;
    }
}
