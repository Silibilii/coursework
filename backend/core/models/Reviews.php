<?php
declare(strict_types=1);

final class Reviews
{
    public function __construct(private readonly PDO $connection)
    {
    }

    // Без идентификатора товара загружает отзывы о магазине.
    public function getList(?int $productId): ?array
    {
        if ($productId === null) {
            return $this->connection->query('SELECT id, body FROM reviews WHERE product_id IS NULL ORDER BY id DESC')->fetchAll();
        }

        $query = $this->connection->prepare('
            SELECT r.id, r.body
            FROM products p
            LEFT JOIN reviews r ON r.product_id = p.id
            WHERE p.id = :productId AND p.is_visible
            ORDER BY r.id DESC
        ');
        $query->execute(['productId' => $productId]);
        $rows = $query->fetchAll();
        if ($rows === []) {
            return null;
        }
        return $rows[0]['id'] === null ? [] : $rows;
    }

    // Сохраняет отзыв в выбранном разделе и возвращает запись для вывода.
    public function add(?int $productId, string $body): ?array
    {
        $values = $productId === null ? 'VALUES (NULL, :body)' : '
            SELECT id, :body FROM products
            WHERE id = :productId AND is_visible
            FOR KEY SHARE
        ';
        $params = $productId === null ? ['body' => $body] : ['productId' => $productId, 'body' => $body];
        $query = $this->connection->prepare('INSERT INTO reviews (product_id, body) ' . $values . ' RETURNING id, body');
        $query->execute($params);
        $row = $query->fetch();

        return $row === false ? null : $row;
    }

    public function delete(?int $productId, int $id): bool
    {
        $condition = $productId === null ? 'product_id IS NULL' : 'product_id = :productId';
        $params = $productId === null ? ['id' => $id] : ['productId' => $productId, 'id' => $id];
        $query = $this->connection->prepare('DELETE FROM reviews WHERE id = :id AND ' . $condition);
        $query->execute($params);
        return $query->rowCount() === 1;
    }
}
