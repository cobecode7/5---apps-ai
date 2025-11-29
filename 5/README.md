# Car Parts Shop

A full-featured e-commerce application for selling car parts built with Node.js, Express, htmx, Alpine.js, and MariaDB.

## Features

- User authentication and authorization (JWT + Refresh tokens in Redis)
- Product catalog with filtering by category, make, model, and price
- Shopping cart functionality
- Order management system
- Admin panel for managing products, categories, and cars
- Responsive design with Tailwind CSS
- Interactive UI with htmx and Alpine.js
- MySQL/MariaDB database with Knex and Objection.js ORM
- Rate limiting with Redis
- Input validation with Joi

## Tech Stack

- **Backend**: Node.js + Express
- **Database**: MariaDB/MySQL with Knex and Objection.js ORM
- **Frontend**: HTML + Tailwind CSS + htmx + Alpine.js
- **Authentication**: JWT with refresh tokens stored in Redis
- **Caching/Rate Limiting**: Redis
- **Validation**: Joi

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (copy `.env.example` to `.env` and update values)
4. Run database migrations:
   ```bash
   npm run migrate
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

The application requires the following environment variables in a `.env` file:

- `PORT` - Port to run the server on (default: 8080)
- `DB_HOST` - Database host (default: 127.0.0.1)
- `DB_PORT` - Database port (default: 3306)
- `DB_USER` - Database user (default: root)
- `DB_PASS` - Database password
- `DB_NAME` - Database name (default: carparts)
- `REDIS_HOST` - Redis host (default: 127.0.0.1)
- `REDIS_PORT` - Redis port (default: 6379)
- `JWT_ACCESS_EXPIRES` - Access token expiration (default: 15m)
- `JWT_REFRESH_EXPIRES` - Refresh token expiration (default: 7d)
- `JWT_SECRET` - JWT secret key
- `RATE_LIMIT_WINDOW_MS` - Rate limit window in milliseconds (default: 60000)
- `RATE_LIMIT_MAX` - Max requests per window (default: 100)

## API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout user
- `GET /auth/profile` - Get user profile

### Products
- `GET /products` - Get products with optional filtering
- `GET /products/:id` - Get a specific product
- `POST /products` - Create a new product (admin only)
- `PUT /products/:id` - Update a product (admin only)
- `DELETE /products/:id` - Delete a product (admin only)

### Cars
- `GET /cars` - Get all cars
- `POST /cars` - Create a new car (admin only)
- `PUT /cars/:id` - Update a car (admin only)
- `DELETE /cars/:id` - Delete a car (admin only)

### Cart
- `GET /cart` - Get user's cart
- `POST /cart/add` - Add item to cart
- `DELETE /cart/items/:productId` - Remove item from cart
- `PUT /cart/items/:productId` - Update item quantity
- `DELETE /cart/clear` - Clear cart

### Orders
- `POST /orders/create` - Create a new order
- `GET /orders` - Get user's orders
- `GET /orders/:id` - Get a specific order

## Project Structure

```
carparts-shop/
├── backend/
│   ├── src/
│   │   ├── server.js
│   │   ├── config/
│   │   ├── db/
│   │   │   ├── index.js
│   │   │   └── migrations/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   └── utils/
│   └── public/
├── frontend/
│   ├── index.html
│   ├── pages/
│   ├── components/
│   └── assets/
│       ├── css/
│       └── js/
├── .env
├── .env.example
├── package.json
└── README.md
```

## Development

To run the application in development mode with auto-restart on changes:

```bash
npm run dev
```

## Testing

To run tests:

```bash
npm test
```