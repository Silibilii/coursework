<?php
declare(strict_types=1);

use core\Request;
use core\Response;

require_once '/var/www/core/DB.php';
require_once '/var/www/core/models/Products.php';
require_once '/var/www/core/Response.php';
require_once '/var/www/core/Request.php';
require_once '/var/www/core/models/AdminSession.php';

function textField(array $input, string $name, string $label, int $maxBytes, bool $required = true): string
{
    $value = $input[$name] ?? '';
    if (!is_string($value) || strlen($value) > $maxBytes || str_contains($value, "\0") || ($required && trim($value) === '')) {
        Response::respond(['message' => "Проверьте поле «{$label}»."], 400);
    }
    return trim($value);
}

function productFields(Products $products, array $input): array
{
    $categoryId = filter_var($input['categoryId'] ?? null, FILTER_VALIDATE_INT);
    $categoryIds = array_map('intval', array_column($products->getCategories(), 'id'));
    if (!in_array($categoryId, $categoryIds, true)) {
        Response::respond(['message' => 'Выберите категорию из списка.'], 400);
    }

    $title = textField($input, 'title', 'Название', 480);
    $image = textField($input, 'image', 'Фото', 200, false);
    if ($image !== '' && (!preg_match('~^/images/tools/[a-z0-9_-]+\.(?:jpe?g|png|webp)$~iD', $image)
        || !is_file($_SERVER['DOCUMENT_ROOT'] . $image))) {
        Response::respond(['message' => 'Укажите путь к существующему фото из /images/tools/.'], 400);
    }
    $imageAlt = textField($input, 'imageAlt', 'Подпись для фото', 480, false);
    $shortText = textField($input, 'shortText', 'Краткое описание', 1200);
    $description = textField($input, 'fullText', 'Полное описание', 16000);
    $fullText = preg_split('/(?:\r?\n[ \t]*){2,}/', $description);
    $price = textField($input, 'price', 'Цена', 11);
    if (!preg_match('/^\d{1,8}(?:\.\d{1,2})?$/D', $price)) {
        Response::respond(['message' => 'Цена должна быть неотрицательным числом, до двух знаков после точки.'], 400);
    }
    $inStock = $input['inStock'] ?? null;
    if (!is_bool($inStock)) {
        Response::respond(['message' => 'Выберите наличие из списка.'], 400);
    }

    return [
        'categoryId' => $categoryId,
        'title' => $title,
        'image' => $image,
        'imageAlt' => $imageAlt === '' ? $title : $imageAlt,
        'shortText' => $shortText,
        'fullText' => $fullText,
        'price' => $price,
        'inStock' => $inStock,
    ];
}

$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['GET', 'POST', 'PUT', 'DELETE'], true)) {
    header('Allow: GET, POST, PUT, DELETE');
    Response::respond(['message' => 'Метод не поддерживается.'], 405);
}
try {
    $connection = DB::connect();
    if ($method !== 'GET') {
        $admin = new AdminSession($connection);
        $admin->requireWriteAccess();
    }

    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 2147483647],
    ]);
    if ($id === false || ($id === null && in_array($method, ['PUT', 'DELETE'], true))) {
        Response::respond(['message' => 'Укажи целочисленный ID товара.'], 400);
    }
    if ($method === 'POST' && $id !== null) {
        Response::respond(['message' => 'Новый товар получает ID автоматически.'], 400);
    }

    $products = new Products($connection);
    if ($method === 'DELETE') {
        if (!$products->delete($id)) {
            Response::respond(['message' => 'Инструмент не найден.'], 404);
        }
        Response::respond(['deleted' => true]);
    }
    if ($method === 'POST' || $method === 'PUT') {
        $savedId = $products->save($id, productFields($products, Request::readJson()));
        if ($savedId === null) {
            Response::respond(['message' => 'Инструмент не найден.'], 404);
        }
        Response::respond(['id' => $savedId], $id === null ? 201 : 200);
    }
    if (isset($_GET['categories'])) {
        Response::respond($products->getCategories());
    }
    if ($id === null) {
        Response::respond($products->getList());
    }

    $product = $products->getById($id);
    if ($product === null) {
        Response::respond(['message' => 'Инструмент не найден.'], 404);
    }

    Response::respond($product);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    Response::respond(['message' => 'Не удалось выполнить операцию с каталогом.'], 500);
}
