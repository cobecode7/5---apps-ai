# GoldCommerce Database Schema Design

## Overview
This document outlines the database schema for the GoldCommerce platform, an e-commerce solution for selling gold and jewelry with specific requirements for inventory tracking by weight and karat, automatic price calculation, and KYC verification for large purchases.

## Entities and Relationships

### 1. User Management (users_app)
- **User**: Core user model (extends Django's default User or creates a custom model)
  - id (PK)
  - email
  - username
  - password
  - first_name
  - last_name
  - phone_number
  - is_active
  - date_joined
  - last_login

### 2. Product Management (products_app)
- **Category**: Product categories
  - id (PK)
  - name
  - description
  - created_at
  - updated_at

- **Product**: Gold and jewelry products
  - id (PK)
  - name
  - description
  - category (FK to Category)
  - product_code (unique)
  - base_weight (grams)
  - purity_karat (24, 22, 18, etc.)
  - calculated_purity (decimal, e.g., 0.995 for 24k, 0.75 for 18k)
  - gold_price_per_gram (current market rate)
  - markup_percentage
  - selling_price (calculated)
  - is_active
  - created_at
  - updated_at

- **ProductImage**: Product images
  - id (PK)
  - product (FK to Product)
  - image
  - alt_text
  - is_primary

### 3. Inventory Management (inventory_app)
- **InventoryItem**: Individual inventory items
  - id (PK)
  - product (FK to Product)
  - serial_number (unique)
  - actual_weight (grams, may differ slightly from base_weight)
  - purchase_price (cost when acquired)
  - location (warehouse/shelf location)
  - status (available, reserved, sold, damaged)
  - is_active
  - created_at
  - updated_at

### 4. Order Management (orders_app)
- **Order**: Customer orders
  - id (PK)
  - user (FK to User)
  - order_number (unique, generated)
  - status (pending, confirmed, processing, shipped, delivered, cancelled)
  - sub_total
  - tax_amount
  - shipping_cost
  - total_amount
  - currency (SAR)
  - payment_status (pending, paid, failed, refunded)
  - billing_address
  - shipping_address
  - notes
  - created_at
  - updated_at

- **OrderItem**: Items within an order
  - id (PK)
  - order (FK to Order)
  - inventory_item (FK to InventoryItem)
  - quantity
  - unit_price
  - total_price
  - created_at

### 5. Payment Management (payments_app)
- **Payment**: Payment records
  - id (PK)
  - order (FK to Order)
  - amount
  - currency (SAR)
  - payment_method (mada, sadad, credit_card)
  - transaction_id (from payment gateway)
  - status (pending, completed, failed, refunded)
  - reference_number
  - payment_date
  - gateway_response (JSON field to store payment gateway details)
  - created_at

### 6. KYC Management (kyc_app)
- **KYCDocument**: KYC verification documents
  - id (PK)
  - user (FK to User)
  - document_type (national_id, passport, driving_license)
  - document_number
  - document_front
  - document_back
  - status (pending, approved, rejected)
  - verified_by (FK to User - admin)
  - verified_at
  - notes
  - created_at
  - updated_at

- **KYCVerification**: KYC verification status for orders above 50,000 SAR
  - id (PK)
  - order (FK to Order)
  - user (FK to User)
  - kyc_document (FK to KYCDocument)
  - verification_required (boolean, True if order > 50,000 SAR)
  - verification_status (pending, approved, rejected)
  - verified_by (FK to User - admin)
  - verified_at
  - notes
  - created_at

## Important Business Rules

1. **Inventory Tracking**: Each physical item is tracked individually with its own weight, purchase price, and status
2. **Price Calculation**: Prices are calculated based on gold weight, purity, current market rate, and markup
3. **KYC Requirement**: Orders > 50,000 SAR require KYC verification before processing
4. **Multi-language Support**: Support for Arabic and English throughout the platform
5. **Payment Integration**: Local payment methods (Mada/Sadad) required

## Security Considerations

1. Sensitive customer data (KYC documents) should be encrypted at rest
2. PII should be handled according to Saudi data protection regulations
3. Payment data should never be stored locally, only references to payment gateway records
4. Authentication required for orders above 50,000 SAR

## Indexes

- Product: indexes on product_code, category, name
- InventoryItem: indexes on serial_number, product, status
- Order: indexes on order_number, user, status, created_at
- KYC: indexes on user, status
- Payment: indexes on order, transaction_id, status