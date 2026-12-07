<?php
declare(strict_types=1);

use core\Request;
use core\Response;

require_once '/var/www/core/DB.php';
require_once '/var/www/core/Response.php';
require_once '/var/www/core/Request.php';
require_once '/var/www/core/models/AdminSession.php';

try {
    $admin = new AdminSession(DB::connect());
    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            $csrf = $admin->checkToken();
            Response::respond(['authenticated' => $csrf !== null, 'csrfToken' => $csrf]);

        case 'POST':
            $input = Request::readJson();
            $username = $input['username'] ?? '';
            $password = $input['password'] ?? '';
            $state = is_string($username) && is_string($password) ? $admin->login($username, $password) : null;
            if ($state === null) {
                Response::respond(['message' => 'Неверный логин или пароль.'], 401);
            }
            Response::respond($state);

        case 'DELETE':
            $admin->logout();
            Response::respond(['authenticated' => false, 'csrfToken' => null]);

        default:
            header('Allow: GET, POST, DELETE');
            Response::respond(['message' => 'Метод не поддерживается.'], 405);
    }
} catch (Throwable $error) {
    error_log($error->getMessage());
    Response::respond(['message' => 'Не удалось проверить доступ администратора.'], 500);
}
