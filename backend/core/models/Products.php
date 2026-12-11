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
    ';

    private const VISIBLE_PRODUCTS = '
        FROM products p
        JOIN categories c ON c.id = p.category_id
        WHERE p.is_visible
    ';

    public function __construct(private readonly PDO $connection)
    {
    }

    // Загружает видимые товары вместе с названиями категорий.
    public function getList(): array
    {
        $rows = $this->connection->query(self::FIELDS . self::VISIBLE_PRODUCTS . ' ORDER BY p.id')->fetchAll();
        return array_map([$this, 'formatRow'], $rows);
    }

    // Загружает карточку товара и её характеристики по идентификатору.
    public function getById(int $id): ?array
    {
        $query = $this->connection->prepare(self::FIELDS . ', (
            SELECT COALESCE(json_agg(json_build_object(\'name\', c.name, \'value\', c.value) ORDER BY c.id), \'[]\'::json)
            FROM product_characteristics c WHERE c.product_id = p.id
        ) AS characteristics' . self::VISIBLE_PRODUCTS . ' AND p.id = :id');
        $query->bindValue(':id', $id, PDO::PARAM_INT);
        $query->execute();
        $row = $query->fetch();

        if ($row === false) {
            return null;
        }
        $row['characteristics'] = json_decode($row['characteristics'], true, 512, JSON_THROW_ON_ERROR);
        return $this->formatRow($row);
    }

    public function getCategories(): array
    {
        return $this->connection->query('SELECT id, name FROM categories ORDER BY name')->fetchAll();
    }

    // Сохраняет товар и характеристики в одной транзакции.
    public function save(?int $id, array $data, ?array $characteristics = null): ?int
    {
        $this->connection->beginTransaction();
        try {
            $savedId = $this->saveProduct($id, $data);
            if ($savedId !== null && $characteristics !== null) {
                $this->replaceCharacteristics($savedId, $characteristics);
            }
            $this->connection->commit();
            return $savedId;
        } catch (Throwable $error) {
            if ($this->connection->inTransaction()) {
                $this->connection->rollBack();
            }
            throw $error;
        }
    }

    private function saveProduct(?int $id, array $data): ?int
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

    private function replaceCharacteristics(int $productId, array $characteristics): void
    {
        $delete = $this->connection->prepare('DELETE FROM product_characteristics WHERE product_id = :productId');
        $delete->execute(['productId' => $productId]);

        $insert = $this->connection->prepare('
            INSERT INTO product_characteristics (product_id, name, value)
            VALUES (:productId, :name, :value)
        ');
        foreach ($characteristics as $item) {
            $insert->execute(['productId' => $productId, 'name' => $item['name'], 'value' => $item['value']]);
        }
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
