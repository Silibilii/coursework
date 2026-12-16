BEGIN;

DO $$
BEGIN
    IF to_regclass('products') IS NOT NULL THEN
        RETURN;
    END IF;

    CREATE TABLE IF NOT EXISTS categories (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name text NOT NULL UNIQUE
    );

    CREATE TABLE products (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        category_id integer NOT NULL REFERENCES categories (id),
        title text NOT NULL,
        published_on date NOT NULL,
        image_path text NOT NULL,
        image_alt text NOT NULL,
        short_text text NOT NULL,
        full_text jsonb NOT NULL CHECK (jsonb_typeof(full_text) = 'array'),
        is_visible boolean NOT NULL DEFAULT true,
        price numeric(10, 2) NOT NULL CHECK (price >= 0),
        in_stock boolean NOT NULL
    );

    INSERT INTO categories (name) VALUES
        ('Электроинструмент'),
        ('Ручной инструмент'),
        ('Строительное оборудование'),
        ('Измерительный инструмент'),
        ('Оснастка и расходники')
    ON CONFLICT (name) DO NOTHING;

    INSERT INTO products (
        category_id, title, published_on, image_path, image_alt,
        short_text, full_text, price, in_stock
    ) VALUES
        ((SELECT id FROM categories WHERE name = 'Электроинструмент'),
         'Дрель-шуруповёрт', '2026-11-12',
         '/images/tools/drill-catalog.jpg', 'Жёлто-чёрная аккумуляторная дрель-шуруповёрт DeWalt',
         'Сверление и работа с крепежом. Аккумуляторный инструмент для сборки мебели и небольшого ремонта.',
         '["Дрель-шуруповёрт объединяет две задачи: сверление отверстий и заворачивание крепежа. Сменные свёрла и биты устанавливаются в патрон.","Аккумулятор позволяет работать без подключения к розетке во время использования. Инструмент пригодится при сборке мебели, установке полок и других монтажных работах."]',
         11990.00, true),
        ((SELECT id FROM categories WHERE name = 'Ручной инструмент'),
         'Молоток-гвоздодёр', '2026-11-12',
         '/images/tools/hammer-catalog.jpg', 'Столярный молоток Stanley с гвоздодёром',
         'Простой помощник для столярных работ: забивает гвозди и помогает извлекать крепёж.',
         '["Молоток-гвоздодёр используют в столярных и монтажных работах. Плоская сторона головки предназначена для ударов, а раздвоенная изогнутая часть — для извлечения гвоздей.","Рукоятка с рельефной накладкой помогает удерживать инструмент. Это один из базовых инструментов домашней мастерской."]',
         1290.00, true),
        ((SELECT id FROM categories WHERE name = 'Ручной инструмент'),
         'Ножовка по дереву', '2026-11-12',
         '/images/tools/saw-catalog.jpg', 'Ручная ножовка Stanley по дереву с жёлто-чёрной рукояткой',
         'Для ручного распила деревянных заготовок. Подходит для небольших столярных проектов.',
         '["Ручная ножовка состоит из зубчатого металлического полотна и рукоятки. Она позволяет распиливать деревянные заготовки без электричества.","Размер и форма зубьев определяют характер реза. Для конкретной работы подбирают полотно с учётом материала и требуемой чистоты распила."]',
         1790.00, true),
        ((SELECT id FROM categories WHERE name = 'Строительное оборудование'),
         'Бетономешалка', '2026-11-12',
         '/images/tools/mixer-catalog.jpg', 'Бетономешалка с оранжевым барабаном на колёсной раме',
         'Для приготовления бетонных и растворных смесей при строительстве и ремонте.',
         '["Бетономешалка перемешивает компоненты во вращающемся барабане. Она помогает готовить смесь для заливки небольших площадок и других строительных работ.","Колёсная рама упрощает перемещение оборудования по участку. Наклон барабана позволяет загружать компоненты и выгружать готовую смесь."]',
         19990.00, false),
        ((SELECT id FROM categories WHERE name = 'Ручной инструмент'),
         'Набор отвёрток', '2026-11-12',
         '/images/tools/screwdrivers-catalog.jpg', 'Шесть отвёрток Stanley с жёлто-чёрными рукоятками',
         'Отвёртки разных размеров для сборки мебели, работы с крепежом и повседневного ремонта.',
         '["В наборе собраны отвёртки с разными рабочими наконечниками. Можно подобрать инструмент под форму шлица и размер крепежа.","Рукоятки помогают удобно удерживать инструмент при работе. Набор пригодится в домашней мастерской для сборки и разборки конструкций."]',
         1590.00, true),
        ((SELECT id FROM categories WHERE name = 'Измерительный инструмент'),
         'Электронный лазерный уровень', '2026-11-12',
         '/images/tools/laser-level-catalog.jpg', 'Зелёный лазерный уровень Procraft на опорной площадке',
         'Для разметки горизонтальных и вертикальных линий при монтаже и отделочных работах.',
         '["Лазерный уровень проецирует линии на рабочие поверхности. По ним удобно выравнивать плитку, крепления, полки и элементы отделки.","Прибор размещают на устойчивой поверхности или подходящем креплении. Он помогает перенести разметку на несколько участков стены и проверить расположение элементов."]',
         6990.00, true),
        ((SELECT id FROM categories WHERE name = 'Измерительный инструмент'),
         'Измерительная рулетка', '2026-11-26',
         '/images/tools/tape-measure.jpg', 'Измерительная рулетка Stanley в жёлтом корпусе',
         'Для замеров помещения, мебели и заготовок.',
         '["Гибкая лента выдвигается из корпуса и сматывается обратно. Зацеп на конце помогает снимать размеры от края детали."]',
         490.00, true),
        ((SELECT id FROM categories WHERE name = 'Электроинструмент'),
         'Сетевая дрель Bosch 550 Вт', '2026-11-26',
         '/images/tools/drill-corded.jpg', 'Сетевая дрель Bosch с дополнительной рукояткой',
         'Для сверления дерева и металла в мастерской.',
         '["Дрель питается от сети и подходит для работы на верстаке. Для каждого материала подбирают сверло нужного типа и диаметра."]',
         3890.00, false),
        ((SELECT id FROM categories WHERE name = 'Электроинструмент'),
         'Аккумуляторная дрель Black+Decker', '2026-11-26',
         '/images/tools/drill-black-decker.jpg', 'Аккумуляторная дрель Black+Decker',
         'Для сборки мебели, работы с крепежом и сверления дерева.',
         '["Аккумуляторная модель удобна там, где нет розетки. В патрон можно поставить сверло для отверстий или биту для крепежа."]',
         4990.00, true),
        ((SELECT id FROM categories WHERE name = 'Ручной инструмент'),
         'Разводной ключ', '2026-11-26',
         '/images/tools/wrench-adjustable.jpg', 'Разводной ключ Kraftool с зелёной рукояткой',
         'Для болтов и гаек разных размеров.',
         '["Подвижная губка позволяет подогнать ключ под крепёж. Винт регулировки удобно вращать большим пальцем."]',
         790.00, true),
        ((SELECT id FROM categories WHERE name = 'Измерительный инструмент'),
         'Пузырьковый уровень', '2026-11-26',
         '/images/tools/bubble-level.jpg', 'Жёлтый пузырьковый уровень Stanley с двумя ампулами',
         'Для проверки горизонтали при установке полок и отделке.',
         '["Уровень прикладывают к поверхности и смотрят, находится ли пузырёк между отметками на ампуле."]',
         890.00, true),
        ((SELECT id FROM categories WHERE name = 'Строительное оборудование'),
         'Стремянка с четырьмя ступенями', '2026-11-26',
         '/images/tools/step-ladder.jpg', 'Складная стремянка с четырьмя широкими ступенями',
         'Для доступа к верхним полкам и работ на небольшой высоте.',
         '["Широкие ступени и верхняя ручка удобны при подъёме. После работы стремянку можно сложить для хранения."]',
         3490.00, true),
        ((SELECT id FROM categories WHERE name = 'Оснастка и расходники'),
         'Набор свёрл', '2026-11-26',
         '/images/tools/drill-bits.jpg', 'Шесть спиральных свёрл FIT в держателе',
         'Свёрла для отверстий разных размеров в металле.',
         '["В наборе шесть свёрл диаметром от 2 до 8 мм. Подберите сверло по требуемому диаметру отверстия."]',
         690.00, true),
        ((SELECT id FROM categories WHERE name = 'Оснастка и расходники'),
         'Сверло Форстнера 35 мм', '2026-11-26',
         '/images/tools/forstner-bit.jpg', 'Сверло Форстнера с режущим ободом',
         'Для глухих отверстий под чашечные мебельные петли.',
         '["Центральный наконечник помогает начать сверление по разметке. Перед работой сверяйте диаметр и глубину отверстия с крепежом."]',
         550.00, false);
END;
$$;

CREATE TABLE IF NOT EXISTS tokens (
    token_hash text PRIMARY KEY,
    csrf_token text NOT NULL,
    expires_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id integer REFERENCES products (id) ON DELETE CASCADE,
    body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000)
);

ALTER TABLE reviews ALTER COLUMN product_id DROP NOT NULL;

CREATE INDEX IF NOT EXISTS reviews_product_id_id_idx ON reviews (product_id, id DESC);

DO $$
BEGIN
    IF to_regclass('product_characteristics') IS NULL THEN
        CREATE TABLE product_characteristics (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            product_id integer NOT NULL REFERENCES products (id) ON DELETE CASCADE,
            name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
            value text NOT NULL CHECK (char_length(value) BETWEEN 1 AND 120),
            UNIQUE (product_id, name)
        );

        INSERT INTO product_characteristics (product_id, name, value)
        SELECT p.id, defaults.name, defaults.value
        FROM products p
        JOIN (VALUES
            ('Дрель-шуруповёрт', 1, 'Питание', 'Аккумулятор'),
            ('Дрель-шуруповёрт', 2, 'Ёмкость аккумулятора', '2,0 А·ч'),
            ('Молоток-гвоздодёр', 1, 'Гвоздодёр', 'Изогнутый'),
            ('Молоток-гвоздодёр', 2, 'Рукоятка', 'С рельефной накладкой'),
            ('Ножовка по дереву', 1, 'Материал обработки', 'Дерево'),
            ('Ножовка по дереву', 2, 'Длина полотна', '550 мм'),
            ('Бетономешалка', 1, 'Барабан', 'Наклоняемый'),
            ('Бетономешалка', 2, 'Рама', 'На колёсах'),
            ('Набор отвёрток', 1, 'Количество в наборе', '6 шт.'),
            ('Набор отвёрток', 2, 'Наконечники', 'Шлицевые и крестовые'),
            ('Электронный лазерный уровень', 1, 'Разметка', 'Горизонтальные и вертикальные линии'),
            ('Электронный лазерный уровень', 2, 'Установка', 'На опорную площадку'),
            ('Измерительная рулетка', 1, 'Длина ленты', '5 м'),
            ('Измерительная рулетка', 2, 'Ширина ленты', '25 мм'),
            ('Сетевая дрель Bosch 550 Вт', 1, 'Потребляемая мощность', '550 Вт'),
            ('Сетевая дрель Bosch 550 Вт', 2, 'Питание', 'От сети'),
            ('Аккумуляторная дрель Black+Decker', 1, 'Напряжение аккумулятора', '18 В'),
            ('Аккумуляторная дрель Black+Decker', 2, 'Ёмкость аккумулятора', '1,5 А·ч'),
            ('Разводной ключ', 1, 'Губка', 'Подвижная'),
            ('Разводной ключ', 2, 'Регулировка', 'Винтовая'),
            ('Пузырьковый уровень', 1, 'Количество ампул', '2 шт.'),
            ('Пузырьковый уровень', 2, 'Проверка', 'Горизонталь и вертикаль'),
            ('Стремянка с четырьмя ступенями', 1, 'Количество ступеней', '4 шт.'),
            ('Стремянка с четырьмя ступенями', 2, 'Конструкция', 'Складная'),
            ('Набор свёрл', 1, 'Количество в наборе', '6 шт.'),
            ('Набор свёрл', 2, 'Материал обработки', 'Металл'),
            ('Сверло Форстнера 35 мм', 1, 'Диаметр', '35 мм'),
            ('Сверло Форстнера 35 мм', 2, 'Назначение', 'Глухие отверстия под мебельные петли')
        ) AS defaults(title, position, name, value) ON p.title = defaults.title
        ORDER BY p.id, defaults.position;
    END IF;
END $$;

UPDATE products AS p
SET image_alt = corrections.new_alt
FROM (VALUES
    ('/images/tools/laser-level-catalog.jpg', 'Зелёный лазерный уровень Procraft на регулируемом основании', 'Зелёный лазерный уровень Procraft на опорной площадке'),
    ('/images/tools/bubble-level.jpg', 'Жёлтый пузырьковый уровень Stanley с тремя ампулами', 'Жёлтый пузырьковый уровень Stanley с двумя ампулами')
) AS corrections(image_path, old_alt, new_alt)
WHERE p.image_path = corrections.image_path AND p.image_alt = corrections.old_alt;

UPDATE product_characteristics AS c
SET name = corrections.new_name, value = corrections.new_value
FROM (VALUES
    ('Дрель-шуруповёрт', '/images/tools/drill-catalog.jpg', 'Назначение', 'Сверление и работа с крепежом', 'Ёмкость аккумулятора', '2,0 А·ч'),
    ('Молоток-гвоздодёр', '/images/tools/hammer-catalog.jpg', 'Тип головки', 'С гвоздодёром', 'Гвоздодёр', 'Изогнутый'),
    ('Ножовка по дереву', '/images/tools/saw-catalog.jpg', 'Тип привода', 'Ручной', 'Длина полотна', '550 мм'),
    ('Бетономешалка', '/images/tools/mixer-catalog.jpg', 'Конструкция', 'Вращающийся барабан', 'Барабан', 'Наклоняемый'),
    ('Набор отвёрток', '/images/tools/screwdrivers-catalog.jpg', 'Назначение', 'Работа с крепежом', 'Наконечники', 'Шлицевые и крестовые'),
    ('Электронный лазерный уровень', '/images/tools/laser-level-catalog.jpg', 'Основание', 'Регулируемое', 'Установка', 'На опорную площадку'),
    ('Измерительная рулетка', '/images/tools/tape-measure.jpg', 'Лента', 'Гибкая, с зацепом', 'Длина ленты', '5 м'),
    ('Измерительная рулетка', '/images/tools/tape-measure.jpg', 'Измерение', 'От края детали', 'Ширина ленты', '25 мм'),
    ('Сетевая дрель Bosch 550 Вт', '/images/tools/drill-corded.jpg', 'Мощность', '550 Вт', 'Потребляемая мощность', '550 Вт'),
    ('Аккумуляторная дрель Black+Decker', '/images/tools/drill-black-decker.jpg', 'Питание', 'Аккумулятор', 'Напряжение аккумулятора', '18 В'),
    ('Аккумуляторная дрель Black+Decker', '/images/tools/drill-black-decker.jpg', 'Оснастка', 'Свёрла и биты', 'Ёмкость аккумулятора', '1,5 А·ч'),
    ('Пузырьковый уровень', '/images/tools/bubble-level.jpg', 'Количество ампул', '3 шт.', 'Количество ампул', '2 шт.'),
    ('Пузырьковый уровень', '/images/tools/bubble-level.jpg', 'Тип измерения', 'Пузырьковый', 'Проверка', 'Горизонталь и вертикаль')
) AS corrections(title, image_path, old_name, old_value, new_name, new_value)
JOIN products AS p ON p.title = corrections.title AND p.image_path = corrections.image_path
WHERE c.product_id = p.id AND c.name = corrections.old_name AND c.value = corrections.old_value
    AND NOT EXISTS (
        SELECT 1 FROM product_characteristics AS existing
        WHERE existing.product_id = c.product_id AND existing.name = corrections.new_name AND existing.id <> c.id
    );

DO $$
DECLARE
    fresh_news boolean := to_regclass('news') IS NULL;
BEGIN
    IF fresh_news THEN
        CREATE TABLE news (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
            body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
            published_on date NOT NULL DEFAULT CURRENT_DATE
        );
    END IF;

    WITH starter(legacy_id, legacy_title, legacy_body, previous_title, previous_body, title, body, days_before_latest) AS (
        VALUES
            (1, 'Открылась онлайн-витрина «Мастерская»',
             'На сайте можно посмотреть ассортимент строительных инструментов, узнать цены и проверить наличие товаров.',
             'Мы открылись!',
             '«Мастерская» открылась! Ждём вас по адресу: Муром, Ремесленный проезд, 12. Если едете за конкретным инструментом, загляните в каталог перед выездом — там можно проверить цену и наличие.',
             'Мы открылись!',
             'Ждём вас в «Мастерской»! Наш адрес - Муром, Ремесленный проезд, 12. Если едете за конкретным инструментом, загляните в каталог и проверьте, есть ли он в наличии.', 2),
            (2, 'В каталоге появилась оснастка',
             'В разделе «Оснастка и расходники» доступны набор спиральных свёрл и сверло Форстнера для работы по дереву.',
             'Пополнение в оснастке',
             'Добавили в каталог набор спиральных свёрл и сверло Форстнера на 35 мм. Если собираете шкаф и нужно сделать углубления под мебельные петли, присмотритесь к сверлу Форстнера.',
             'Новые свёрла в каталоге',
             'В разделе «Оснастка и расходники» появились набор спиральных свёрл и сверло Форстнера диаметром 35 мм. Спиральные свёрла подходят для работы с металлом, а сверло Форстнера - для глухих отверстий в дереве.', 1),
            (NULL, NULL, NULL,
             'Рулетки и уровни уже в каталоге',
             'Начали наполнять раздел измерительных инструментов. Положили туда рулетку для замеров, пузырьковый уровень для полок и лазерный уровень, если нужно разметить сразу всю стену.',
             'Пополнение в разделе «Измерительный инструмент»!',
             'Добавили в каталог рулетку, пузырьковый и лазерный уровни. Они пригодятся для замеров, разметки и выравнивания при ремонте.', 0)
    ),
    matching_news AS (
        SELECT news.id, news.published_on, news.title AS old_title, news.body AS old_body,
            starter.title, starter.body, starter.days_before_latest,
            COALESCE(news.title = starter.legacy_title, false) AS first_edition,
            news.title = starter.title AND news.body = starter.body AS current_text
        FROM news
        JOIN starter ON (news.id = starter.legacy_id
            AND news.title = starter.legacy_title AND news.body = starter.legacy_body
        ) OR (news.id BETWEEN 1 AND 3
            AND ((news.title = starter.previous_title AND news.body = starter.previous_body)
                OR (news.title = starter.title AND news.body = starter.body))
        )
    ),
    reversed_dates AS (
        SELECT max(earlier.published_on + 2 - earlier.days_before_latest) AS latest_date
        FROM matching_news AS earlier
        JOIN matching_news AS later ON earlier.days_before_latest > later.days_before_latest
            AND earlier.published_on - later.published_on = earlier.days_before_latest - later.days_before_latest
        WHERE earlier.current_text AND later.current_text
    ),
    dates AS (
        SELECT COALESCE((SELECT latest_date FROM reversed_dates),
            max(published_on) FILTER (WHERE NOT current_text), CURRENT_DATE) AS latest_date
        FROM matching_news
    ),
    updated AS (
        UPDATE news
        SET title = matching_news.title, body = matching_news.body,
            published_on = dates.latest_date - matching_news.days_before_latest
        FROM matching_news CROSS JOIN dates CROSS JOIN reversed_dates
        WHERE news.id = matching_news.id AND news.title = matching_news.old_title AND news.body = matching_news.old_body
            AND (NOT matching_news.current_text
                OR news.published_on = reversed_dates.latest_date - 2 + matching_news.days_before_latest)
        RETURNING matching_news.first_edition
    )
    INSERT INTO news (title, body, published_on)
    SELECT starter.title, starter.body, dates.latest_date - starter.days_before_latest
    FROM starter CROSS JOIN dates
    WHERE fresh_news OR (
        starter.legacy_id IS NULL AND EXISTS (SELECT 1 FROM updated WHERE first_edition)
        AND NOT EXISTS (SELECT 1 FROM news WHERE news.title = starter.title)
    )
    ORDER BY starter.days_before_latest DESC;
END $$;

COMMIT;
