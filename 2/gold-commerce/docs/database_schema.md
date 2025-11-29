# GoldCommerce Database Schema

This document outlines the database schema for the GoldCommerce e-commerce platform.

## Entities and Relationships

### 1. Users Table
Stores customer information

```
users
├── id: INT (PRIMARY KEY, AUTO_INCREMENT)
├── email: VARCHAR(100) (UNIQUE, NOT NULL)
├── phone: VARCHAR(20) (UNIQUE, NOT NULL)
├── name: VARCHAR(100) (NOT NULL)
├── password: VARCHAR(255) (NOT NULL) - encrypted
├── role: ENUM('customer', 'admin') (DEFAULT 'customer')
├── kyc_status: ENUM('pending', 'verified', 'rejected') (DEFAULT 'pending')
├── verified: BOOLEAN (DEFAULT FALSE)
├── created_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP)
├── updated_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
└── deleted_at: TIMESTAMP (NULLABLE)
```

### 2. Categories Table
Product categories for organization

```
categories
├── id: INT (PRIMARY KEY, AUTO_INCREMENT)
├── name_ar: VARCHAR(100) (NOT NULL) - Arabic name
├── name_en: VARCHAR(100) (NOT NULL) - English name
├── description_ar: TEXT
├── description_en: TEXT
├── image_url: VARCHAR(500)
├── is_active: BOOLEAN (DEFAULT TRUE)
├── created_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP)
├── updated_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
└── deleted_at: TIMESTAMP (NULLABLE)
```

### 3. Products Table
Gold and jewelry items for sale

```
products
├── id: INT (PRIMARY KEY, AUTO_INCREMENT)
├── name_ar: VARCHAR(255) (NOT NULL) - Arabic name
├── name_en: VARCHAR(255) (NOT NULL) - English name
├── description_ar: TEXT
├── description_en: TEXT
├── weight: DECIMAL(10, 3) (NOT NULL) - Weight in grams
├── carat: INT (NOT NULL) - Gold carat (24, 22, 18, etc.)
├── base_price: DECIMAL(10, 2) (NOT NULL) - Price per gram
├── price: DECIMAL(10, 2) (NOT NULL) - Final calculated price
├── image_url: VARCHAR(500)
├── category_id: INT (FOREIGN KEY → categories.id)
├── stock: INT (NOT NULL, DEFAULT 0) - Available quantity
├── is_active: BOOLEAN (DEFAULT TRUE)
├── created_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP)
├── updated_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
└── deleted_at: TIMESTAMP (NULLABLE)
```

### 4. Carts Table
User shopping carts

```
carts
├── id: INT (PRIMARY KEY, AUTO_INCREMENT)
├── user_id: INT (FOREIGN KEY → users.id)
├── total: DECIMAL(10, 2) (NOT NULL, DEFAULT 0)
├── created_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP)
├── updated_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
└── deleted_at: TIMESTAMP (NULLABLE)
```

### 5. Cart Items Table
Items in user shopping carts

```
cart_items
├── id: INT (PRIMARY KEY, AUTO_INCREMENT)
├── cart_id: INT (FOREIGN KEY → carts.id)
├── product_id: INT (FOREIGN KEY → products.id)
├── quantity: INT (NOT NULL, DEFAULT 1)
├── weight: DECIMAL(10, 3) (NOT NULL) - Weight of this specific item
├── price: DECIMAL(10, 2) (NOT NULL) - Price of this specific item
├── created_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP)
├── updated_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
└── deleted_at: TIMESTAMP (NULLABLE)
```

### 6. Orders Table
Customer orders

```
orders
├── id: INT (PRIMARY KEY, AUTO_INCREMENT)
├── order_number: VARCHAR(50) (UNIQUE, NOT NULL)
├── user_id: INT (FOREIGN KEY → users.id)
├── total: DECIMAL(10, 2) (NOT NULL)
├── status: ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') (DEFAULT 'pending')
├── payment_status: ENUM('pending', 'paid', 'failed', 'refunded') (DEFAULT 'pending')
├── payment_method: ENUM('mada', 'sadad', 'credit_card') (NULLABLE)
├── notes: TEXT
├── kyc_required: BOOLEAN (DEFAULT FALSE) - Whether this order requires KYC verification
├── kyc_verified: BOOLEAN (DEFAULT FALSE) - Whether KYC is verified
├── created_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP)
├── updated_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
└── deleted_at: TIMESTAMP (NULLABLE)
```

### 7. Order Items Table
Items in customer orders

```
order_items
├── id: INT (PRIMARY KEY, AUTO_INCREMENT)
├── order_id: INT (FOREIGN KEY → orders.id)
├── product_id: INT (FOREIGN KEY → products.id)
├── quantity: INT (NOT NULL, DEFAULT 1)
├── weight: DECIMAL(10, 3) (NOT NULL) - Weight of this specific item
├── price: DECIMAL(10, 2) (NOT NULL) - Price of this specific item
├── created_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP)
├── updated_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
└── deleted_at: TIMESTAMP (NULLABLE)
```

### 8. Shipping Addresses Table
Shipping addresses for orders

```
shipping_addresses
├── id: INT (PRIMARY KEY, AUTO_INCREMENT)
├── order_id: INT (FOREIGN KEY → orders.id, UNIQUE)
├── name: VARCHAR(100) (NOT NULL)
├── phone: VARCHAR(20) (NOT NULL)
├── city: VARCHAR(50) (NOT NULL)
├── area: VARCHAR(50) (NOT NULL)
├── street: VARCHAR(200) (NOT NULL)
├── building: VARCHAR(50) (NULLABLE)
├── floor: VARCHAR(10) (NULLABLE)
├── apartment: VARCHAR(10) (NULLABLE)
├── notes: TEXT
├── created_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP)
├── updated_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
└── deleted_at: TIMESTAMP (NULLABLE)
```

### 9. KYC Verifications Table
KYC verification information for high-value purchases

```
kyc_verifications
├── id: INT (PRIMARY KEY, AUTO_INCREMENT)
├── user_id: INT (FOREIGN KEY → users.id)
├── id_number: VARCHAR(50) (NOT NULL)
├── id_type: ENUM('national_id', 'passport') (NOT NULL)
├── id_image: VARCHAR(500) (NOT NULL) - Path to ID image
├── selfie: VARCHAR(500) (NOT NULL) - Path to selfie image
├── status: ENUM('pending', 'approved', 'rejected') (DEFAULT 'pending')
├── verified_by: INT (FOREIGN KEY → users.id) - Admin who verified
├── verified_at: TIMESTAMP (NULLABLE)
├── notes: TEXT
├── created_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP)
├── updated_at: TIMESTAMP (DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
└── deleted_at: TIMESTAMP (NULLABLE)
```

## Relationships

1. **One-to-Many**:
   - User → Orders
   - User → KYC Verifications
   - Category → Products
   - Cart → Cart Items
   - Order → Order Items
   - Order → Shipping Address (one-to-one)

2. **Many-to-Many** (via junction tables if needed):
   - Not required in this schema as we're using direct foreign keys

## Indexes

1. `users.email` - For quick user lookup
2. `users.phone` - For quick user lookup
3. `products.category_id` - For category filtering
4. `products.is_active` - For active product queries
5. `orders.user_id` - For user order history
6. `orders.order_number` - For order lookup
7. `orders.status` - For order status filtering
8. `cart_items.cart_id` - For cart retrieval
9. `order_items.order_id` - For order details
10. `shipping_addresses.order_id` - For address lookup

## Constraints

1. Foreign Key Constraints: Ensure referential integrity
2. Unique Constraints: On email, phone, order number
3. Check Constraints: On carat value (1-24), weight (positive), price (positive)
4. Default Values: Appropriate defaults for status fields