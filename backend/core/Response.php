<?php
declare(strict_types=1);

namespace core;

final class Response
{
    // Отправляет JSON с кодом ответа и завершает обработку запроса.
    public static function respond(array $data, int $status = 200): never
    {
        $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo $json;
        exit;
    }
}
