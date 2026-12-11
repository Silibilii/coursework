<?php
declare(strict_types=1);

use core\Request;
use core\Response;

require_once '/var/www/core/DB.php';
require_once '/var/www/core/Request.php';
require_once '/var/www/core/Response.php';
require_once '/var/www/core/models/AdminSession.php';
require_once '/var/www/core/models/Reviews.php';

$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['GET', 'POST', 'DELETE'], true)) {
    header('Allow: GET, POST, DELETE');
    Response::respond(['message' => 'Метод не поддерживается.'], 405);
}

$idRange = [
    'options' => ['min_range' => 1, 'max_range' => 2147483647],
];
$productId = filter_input(INPUT_GET, 'productId', FILTER_VALIDATE_INT, $idRange);
if ($productId === false) {
    Response::respond(['message' => 'Укажите целочисленный ID товара.'], 400);
}

try {
    $connection = DB::connect();
    $reviews = new Reviews($connection);
    if ($method === 'DELETE') {
        $admin = new AdminSession($connection);
        $admin->requireWriteAccess();
        $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, $idRange);
        if (!is_int($id)) {
            Response::respond(['message' => 'Укажите целочисленный ID отзыва.'], 400);
        }
        if (!$reviews->delete($productId, $id)) {
            Response::respond(['message' => 'Отзыв не найден.'], 404);
        }
        Response::respond(['deleted' => true]);
    }

    if ($method === 'GET') {
        $result = $reviews->getList($productId);
    } else {
        $body = Request::readJson()['body'] ?? '';
        $body = is_string($body) && !str_contains($body, "\0")
            ? preg_replace('/(*UCP)\A\s+|\s+\z/u', '', $body)
            : null;
        if ($body === null || preg_match('/\A.{1,1000}\z/su', $body) !== 1) {
            Response::respond(['message' => 'Введите текст отзыва длиной до 1000 символов.'], 400);
        }
        $result = $reviews->add($productId, $body);
    }

    if ($result === null) {
        Response::respond(['message' => 'Инструмент не найден.'], 404);
    }
    Response::respond($result, $method === 'POST' ? 201 : 200);
} catch (Throwable $error) {
    error_log($error->getMessage());
    Response::respond(['message' => 'Не удалось выполнить операцию с отзывами.'], 500);
}
