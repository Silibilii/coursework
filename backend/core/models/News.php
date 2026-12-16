<?php
declare(strict_types=1);

final class News
{
    private const FIELDS = "id, title, body, to_char(published_on, 'YYYY-MM-DD') AS \"publishedOn\"";

    public function __construct(private readonly PDO $connection)
    {
    }

    // Загружает ленту новостей в порядке убывания даты публикации.
    public function getList(): array
    {
        return $this->connection
            ->query('SELECT ' . self::FIELDS . ' FROM news ORDER BY published_on DESC, id DESC')
            ->fetchAll();
    }

    // Возвращает сохранённую новость для обновления ленты.
    public function save(?int $id, string $title, string $body): ?array
    {
        $params = ['title' => $title, 'body' => $body];
        if ($id === null) {
            $sql = 'INSERT INTO news (title, body) VALUES (:title, :body)';
        } else {
            $sql = 'UPDATE news SET title = :title, body = :body WHERE id = :id';
            $params['id'] = $id;
        }

        $query = $this->connection->prepare($sql . ' RETURNING ' . self::FIELDS);
        $query->execute($params);
        $row = $query->fetch();
        return $row === false ? null : $row;
    }

    public function delete(int $id): bool
    {
        $query = $this->connection->prepare('DELETE FROM news WHERE id = :id');
        $query->execute(['id' => $id]);
        return $query->rowCount() === 1;
    }
}
