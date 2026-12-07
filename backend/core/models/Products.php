<?php
declare(strict_types=1);

final class Products
{
    private const FIELDS = '
        SELECT p.id, p.title, p.category_id AS "categoryId", c.name AS category,
               to_char(p.published_on, \'DD.MM.YYYY\') AS date,
               p.image_path AS image, p.image_alt AS "imageAlt",
               p.short_text AS "shortText", p.full_text AS "fullText",
               p.price, p.in_stock AS "inStock"
        FROM products p
        JOIN categories c ON c.id = p.category_id
        WHERE p.is_visible
    ';

    public function __construct(private readonly PDO $connection)
    {
    }

    public function getList(): array
    {
        $rows = $this->connection->query(self::FIELDS . ' ORDER BY p.id')->fetchAll();
        return array_map([$this, 'formatRow'], $rows);
    }

    public function getById(int $id): ?array
    {
        $query = $this->connection->prepare(self::FIELDS . ' AND p.id = :id');
        $query->bindValue(':id', $id, PDO::PARAM_INT);
        $query->execute();
        $row = $query->fetch();

        return $row === false ? null : $this->formatRow($row);
    }

    public function getCategories(): array
    {
        return $this->connection->query('SELECT id, name FROM categories ORDER BY name')->fetchAll();
    }

    public function save(?int $id, array $data): ?int
    {
        if ($id === null) {
            $query = $this->connection->prepare('
                INSERT INTO products (
                    category_id, title, published_on, image_path, image_alt,
                    short_text, full_text, price, in_stock
                ) VALUES (
                    :categoryId, :title, CURRENT_DATE, :image, :imageAlt,
                    :shortText, :fullText, :price, :inStock
                ) RETURNING id
            ');
        } else {
            $query = $this->connection->prepare('
                UPDATE products SET category_id = :categoryId, title = :title,
                    image_path = :image, image_alt = :imageAlt, short_text = :shortText,
                    full_text = :fullText, price = :price, in_stock = :inStock
                WHERE id = :id AND is_visible
                RETURNING id
            ');
            $data['id'] = $id;
        }

        $data['fullText'] = json_encode($data['fullText'], JSON_THROW_ON_ERROR);
        $data['inStock'] = $data['inStock'] ? 'true' : 'false';
        $query->execute($data);
        $savedId = $query->fetchColumn();
        return $savedId === false ? null : (int) $savedId;
    }

    public function delete(int $id): bool
    {
        $query = $this->connection->prepare('DELETE FROM products WHERE id = :id AND is_visible');
        $query->execute(['id' => $id]);
        return $query->rowCount() === 1;
    }

    private function formatRow(array $row): array
    {
        $row['id'] = (int) $row['id'];
        $row['categoryId'] = (int) $row['categoryId'];
        $row['fullText'] = json_decode($row['fullText'], true, 512, JSON_THROW_ON_ERROR);
        return $row;
    }
}
