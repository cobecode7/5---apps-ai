# CarPartsCommerce API Documentation

This document provides a comprehensive overview of the CarPartsCommerce API endpoints, parameters, and expected responses.

## Base URL

All API requests should be made to the `/api/v1` endpoint:
- Development: `http://localhost:8000/api/v1`
- Production: `https://yourdomain.com/api/v1`

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your-token-here>
```

## Common Response Format

Success responses follow this structure:
```json
{
  "data": { ... },
  "message": "Success message"
}
```

Error responses follow this structure:
```json
{
  "error": "Error message"
}
```

## API Endpoints

### Authentication

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "full_name": "John Doe",
  "phone": "+966501234567"
}
```

**Response:**
```json
{
  "user_id": 1,
  "email": "user@example.com",
  "message": "User registered successfully"
}
```

#### POST /auth/login
Authenticate a user and get a JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "token": "jwt-token-string",
  "user_id": 1,
  "email": "user@example.com",
  "role": "customer",
  "expires_in": 86400
}
```

#### POST /auth/refresh
Refresh an existing JWT token.

**Request Headers:**
```
Authorization: Bearer <existing-token>
```

**Response:**
```json
{
  "token": "new-jwt-token-string",
  "expires_in": 86400
}
```

### Products

#### GET /products
Get a list of products with optional filters.

**Query Parameters:**
- `limit` (optional, default: 20): Number of items to return
- `offset` (optional, default: 0): Number of items to skip
- `category_id` (optional): Filter by category ID
- `keyword` (optional): Search by product title

**Response:**
```json
{
  "products": [
    {
      "id": 1,
      "sku": "BP001",
      "title": "Premium Brake Pads",
      "description": "High-performance brake pads...",
      "category_id": 2,
      "weight_kg": 1.2,
      "is_serialized": false,
      "created_at": "2023-01-01T00:00:00Z",
      "updated_at": "2023-01-01T00:00:00Z"
    }
  ],
  "total": 150
}
```

#### GET /products/{id}
Get details of a specific product.

**Response:**
```json
{
  "product": {
    "id": 1,
    "sku": "BP001",
    "title": "Premium Brake Pads",
    "description": "High-performance brake pads...",
    "category_id": 2,
    "weight_kg": 1.2,
    "is_serialized": false,
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z",
    "category": {
      "id": 2,
      "name": "Brakes"
    },
    "product_stock": [
      {
        "id": 1,
        "warehouse_id": 1,
        "quantity": 15,
        "reserved": 2,
        "batch": "BATCH001"
      }
    ]
  }
}
```

#### POST /products
Create a new product (admin only).

**Request Headers:**
```
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "sku": "NEW001",
  "title": "New Product",
  "description": "Product description",
  "category_id": 1,
  "weight_kg": 0.5,
  "is_serialized": false
}
```

**Response:**
```json
{
  "product": { ... },
  "message": "Product created successfully"
}
```

#### PUT /products/{id}
Update an existing product (admin only).

**Request Headers:**
```
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "title": "Updated Product Title",
  "description": "Updated description",
  "weight_kg": 0.6
}
```

**Response:**
```json
{
  "product": { ... },
  "message": "Product updated successfully"
}
```

#### DELETE /products/{id}
Delete a product (admin only).

**Request Headers:**
```
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "message": "Product deleted successfully"
}
```

#### GET /products/{id}/stock
Get stock information for a product.

**Query Parameters:**
- `warehouse_id` (optional): Filter by specific warehouse

**Response:**
```json
{
  "product_id": 1,
  "stocks": [
    {
      "id": 1,
      "warehouse_id": 1,
      "quantity": 15,
      "reserved": 2,
      "batch": "BATCH001",
      "serial": null
    }
  ]
}
```

### Inventory

#### POST /stock/reserve
Reserve stock for an order.

**Request Body:**
```json
{
  "product_id": 1,
  "warehouse_id": 1,
  "quantity": 2,
  "user_id": 1,
  "order_id": 1001
}
```

**Response:**
```json
{
  "reservation_key": "res_20230101123456_temp",
  "message": "Stock reserved successfully",
  "expires_at": "2023-01-01T13:34:56Z"
}
```

#### POST /stock/commit
Commit a reservation after successful payment.

**Request Body:**
```json
{
  "reservation_key": "res_20230101123456_temp"
}
```

**Response:**
```json
{
  "message": "Reservation committed successfully"
}
```

#### POST /stock/release
Release a reservation (either expired or cancelled).

**Request Body:**
```json
{
  "reservation_key": "res_20230101123456_temp"
}
```

**Response:**
```json
{
  "message": "Reservation released successfully"
}
```

### Shopping Cart

#### GET /cart
Get the current user's shopping cart.

**Request Headers:**
```
Authorization: Bearer <user-token>
```

**Response:**
```json
{
  "cart": [
    {
      "product_id": 1,
      "product_title": "Premium Brake Pads",
      "quantity": 2,
      "unit_price": 249.99,
      "total_price": 499.98
    }
  ]
}
```

#### POST /cart
Update the shopping cart (add, update, or remove items).

**Request Headers:**
```
Authorization: Bearer <user-token>
```

**Request Body:**
```json
{
  "product_id": 1,
  "quantity": 3
}
```

**Response:**
```json
{
  "message": "Cart updated successfully"
}
```

### Orders

#### POST /orders
Create a new order from the shopping cart.

**Request Headers:**
```
Authorization: Bearer <user-token>
```

**Request Body:**
```json
{
  "shipping_address": {
    "street": "123 Main St",
    "city": "Riyadh",
    "country": "SA",
    "zip_code": "12345"
  },
  "items": [
    {
      "product_id": 1,
      "quantity": 2
    }
  ]
}
```

**Response:**
```json
{
  "order": {
    "id": 1001,
    "user_id": 1,
    "total_amount": 499.98,
    "status": "pending_payment",
    "shipping_address": { ... },
    "created_at": "2023-01-01T00:00:00Z"
  },
  "message": "Order created successfully"
}
```

#### GET /orders/{id}
Get details of a specific order.

**Request Headers:**
```
Authorization: Bearer <user-token>
```

**Response:**
```json
{
  "order": {
    "id": 1001,
    "user_id": 1,
    "total_amount": 499.98,
    "status": "pending_payment",
    "shipping_address": { ... },
    "created_at": "2023-01-01T00:00:00Z",
    "order_items": [
      {
        "id": 1,
        "order_id": 1001,
        "product_id": 1,
        "unit_price": 249.99,
        "quantity": 2
      }
    ]
  }
}
```

### Pricing

#### GET /prices/product/{product_id}/current
Get the current active price for a product.

**Response:**
```json
{
  "price": {
    "id": 1,
    "product_id": 1,
    "currency": "SAR",
    "base_price": 249.99,
    "markup_percent": 20.0,
    "discount_percent": 0.0,
    "effective_from": "2023-01-01T00:00:00Z",
    "effective_to": null
  }
}
```

#### POST /prices/product/{product_id}
Set a new price for a product (admin only).

**Request Headers:**
```
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "currency": "SAR",
  "base_price": 259.99,
  "markup_percent": 20.0,
  "discount_percent": 0.0
}
```

**Response:**
```json
{
  "price": { ... },
  "message": "Price set successfully"
}
```

#### POST /prices/product/{product_id}/calculate
Calculate the final price for a product with specific quantity.

**Request Body:**
```json
{
  "quantity": 2
}
```

**Response:**
```json
{
  "calculated_price": {
    "product_id": 1,
    "base_price": 249.99,
    "markup_percent": 20.0,
    "discount_percent": 0.0,
    "vat_percent": 15.0,
    "shipping": 0.0,
    "quantity": 2,
    "subtotal": 599.98,
    "final_price": 689.98,
    "currency": "SAR",
    "price_id": 1
  }
}
```

### KYC (Know Your Customer)

#### GET /kyc/{order_id}/status
Check the KYC status for an order.

**Response:**
```json
{
  "kyc_request": {
    "id": 1,
    "order_id": 1001,
    "user_id": 1,
    "status": "required",
    "reason": null,
    "documents": null,
    "submitted_at": null,
    "verified_at": null,
    "created_at": "2023-01-01T00:00:00Z"
  }
}
```

#### POST /kyc/{order_id}/submit
Submit KYC documents for an order.

**Request Body:**
```json
{
  "documents": [
    {
      "type": "id_front",
      "url": "/uploads/kyc/user123_id_front.jpg",
      "checksum": "sha256-checksum-here"
    },
    {
      "type": "id_back",
      "url": "/uploads/kyc/user123_id_back.jpg",
      "checksum": "sha256-checksum-here"
    }
  ]
}
```

**Response:**
```json
{
  "message": "KYC documents submitted successfully"
}
```

## Error Codes

The API uses the following HTTP status codes:

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request format
- `401 Unauthorized` - Authentication required or failed
- `403 Forbidden` - Access denied
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists
- `500 Internal Server Error` - Server error

## Rate Limiting

API requests are rate-limited to prevent abuse:
- General requests: 1000 requests per hour per IP
- Authentication requests: 10 requests per minute per IP