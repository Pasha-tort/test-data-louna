# Использование API: Получение и покупка продуктов

## 📦 Запуск проекта

Для запуска необходимой инфраструктуры достаточно выполнить:

```bash
docker-compose up --build -d
```

Это поднимит:

1. Redis
2. PostgresQL
3. Запустит скрипты db-init, который выполнят миграцию и создадут тестовые данные в таблице

Приложение можно запустить в режиме разработки локально:

> yarn dev

Или Собрать приложение и запустить локально:

> yarn build
> node ./dist/index.js

После запуска сервер будет доступен по адресу:

> http://localhost:3000

Схемы таблиц из БД можно просмотреть в файлах миграций по пути:

> ./db-init/migrate/migrations/001_create_table.sql

тестовые данные из БД можно посмотреть по 3 разным ендпоинтам(без пагинации, просто что бы посмотреть):

user:

> GET http://localhost/api/users

productsFromDB:

> GET http://localhost/api/products/db-products

purchases:

> GET http://localhost/api/products/purchases

### 🔁 Эндпоинт: Получение продуктов с сервиса skinpoint

Этот запрос, кешируется на час, да skinpoint говорит что достаточно кешировать на 5 минут, так как у них rate limit на 5 мин рассчитан, но на практике я заметил что rate limit у них больше

> GET /api/products

Пример запроса:

> http://localhost:3000/api/products

📝 Пример успешного ответа:

```json
[
  {
    "marketHashName": "CZ75-Auto | Polymer (Minimal Wear)",
    "tradableMinPrice": "0.61",
    "noTradableMinPrice": "0.55"
  }
]
```

### 🔁 Эндпоинт: Покупка продуктов через БД

> GET /api/products

Пример запроса:

> POST http://localhost:3000/api/products

📌 Параметры в теле запроса:
| Параметр | Тип | Обязателен | Описание |
| -------- | ------ | ---------- | ------------------------------------------- |
| `userId` | int | да | id пользователя который совершает покупки |
| `productId` | int | да | id покупамемого продукта |
| `quantity` | int | да | Кол-во товаров для покупки |

```json
{
  "userId": 1,
  "productId": 1,
  "quantity": 1
}
```

> http://localhost:9000/app/settings/publishable-api-keys

📝 Пример успешного ответа:

```json
{
  "balance": 5.5
}
```
