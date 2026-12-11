<?php
declare(strict_types=1);

use core\Response;

final class AdminSession
{
    private const COOKIE = 'masterskaya_token';

    public function __construct(private readonly PDO $connection)
    {
    }

    // После проверки пароля сохраняет хеш токена и выдаёт токен в cookie.
    public function login(string $username, string $password): ?array
    {
        $expected = getenv('ADMIN_PASSWORD');
        if ($username !== 'admin' || $expected === false || $expected === '' || !hash_equals($expected, $password)) {
            return null;
        }

        $token = bin2hex(random_bytes(32));
        $csrf = bin2hex(random_bytes(32));
        $expires = time() + 30 * 86400;

        $this->connection->beginTransaction();
        try {
            $cleanup = $this->connection->prepare('DELETE FROM tokens WHERE expires_at <= now() OR token_hash = :previous');
            $cleanup->execute(['previous' => $this->cookieHash()]);
            $insert = $this->connection->prepare('
                INSERT INTO tokens (token_hash, csrf_token, expires_at)
                VALUES (:hash, :csrf, to_timestamp(:expires))
            ');
            $insert->execute(['hash' => hash('sha256', $token), 'csrf' => $csrf, 'expires' => $expires]);
            $this->connection->commit();
        } catch (Throwable $error) {
            $this->connection->rollBack();
            throw $error;
        }

        $this->setCookie($token, $expires);
        return ['authenticated' => true, 'csrfToken' => $csrf];
    }

    public function checkToken(): ?string
    {
        $hash = $this->cookieHash();
        if ($hash === null) {
            return null;
        }
        $query = $this->connection->prepare('
            SELECT csrf_token FROM tokens WHERE token_hash = :hash AND expires_at > now()
        ');
        $query->execute(['hash' => $hash]);
        $csrf = $query->fetchColumn();
        return $csrf === false ? null : $csrf;
    }

    // Проверяет сессию и CSRF-токен перед изменением данных.
    public function requireWriteAccess(): void
    {
        $csrf = $this->checkToken();
        if ($csrf === null) {
            Response::respond(['message' => 'Войдите как администратор.'], 401);
        }
        if (!hash_equals($csrf, $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) {
            Response::respond(['message' => 'Обновите страницу и повторите действие.'], 403);
        }
    }

    public function logout(): void
    {
        $this->requireWriteAccess();
        $query = $this->connection->prepare('DELETE FROM tokens WHERE token_hash = :hash');
        $query->execute(['hash' => $this->cookieHash()]);
        $this->setCookie('', time() - 3600);
    }

    private function cookieHash(): ?string
    {
        $token = $_COOKIE[self::COOKIE] ?? null;
        if (!is_string($token) || !preg_match('/^[0-9a-f]{64}$/D', $token)) {
            return null;
        }
        return hash('sha256', $token);
    }

    private function setCookie(string $value, int $expires): void
    {
        setcookie(self::COOKIE, $value, [
            'expires' => $expires,
            'path' => '/api/v1/',
            'httponly' => true,
            'samesite' => 'Strict',
            'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        ]);
    }
}
