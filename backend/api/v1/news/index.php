<?php
declare(strict_types=1);

use core\Request;
use core\Response;

require_once '/var/www/core/DB.php';
require_once '/var/www/core/Request.php';
require_once '/var/www/core/Response.php';
require_once '/var/www/core/models/AdminSession.php';
require_once '/var/www/core/models/News.php';

function newsText(mixed $value, string $label, int $maxLength): string
{
    $text = is_string($value) && !str_contains($value, "\0")
        ? preg_replace('/(*UCP)\A\s+|\s+\z/u', '', $value)
        : null;
    if ($text === null || preg_match('/\A.{1,' . $maxLength . '}\z/su', $text) !== 1) {
        Response::respond(['message' => "Заполните поле «{$label}» (до {$maxLength} символов)."], 400);
    }
    return $text;
}

$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['GET', 'POST', 'PUT', 'DELETE'], true)) {
    header('Allow: GET, POST, PUT, DELETE');
    Response::respond(['message' => 'Метод не поддерживается.'], 405);
}

try {
    $connection = DB::connect();
    $news = new News($connection);
    if ($method === 'GET') {
        Response::respond($news->getList());
    }

    $admin = new AdminSession($connection);
    $admin->requireWriteAccess();

    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 2147483647],
    ]);
    if (($method === 'POST' && $id !== null) || ($method !== 'POST' && !is_int($id))) {
        Response::respond(['message' => 'Проверьте идентификатор новости.'], 400);
    }

    if ($method === 'DELETE') {
        if (!$news->delete($id)) {
            Response::respond(['message' => 'Новость не найдена.'], 404);
        }
        Response::respond(['deleted' => true]);
    }

    $input = Request::readJson();
    $title = newsText($input['title'] ?? null, 'Заголовок', 120);
    $body = newsText($input['body'] ?? null, 'Текст новости', 4000);
    $entry = $news->save($id, $title, $body);
    if ($entry === null) {
        Response::respond(['message' => 'Новость не найдена.'], 404);
    }
    Response::respond($entry, $method === 'POST' ? 201 : 200);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    Response::respond(['message' => 'Не удалось выполнить операцию с новостями.'], 500);
}
