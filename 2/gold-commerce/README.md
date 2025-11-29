# GoldCommerce - Gold and Jewelry E-commerce Platform

GoldCommerce is a comprehensive e-commerce platform specifically designed for selling gold and jewelry with specialized features for weight and carat tracking, local payment methods, and KYC compliance.

## Features

- **Gold-Specific Inventory Management**: Track products by weight and carat
- **Bilingual Support**: Full Arabic/English support with RTL layout
- **Local Payment Methods**: Integration with Mada and Sadad payment systems
- **KYC Verification**: Required for orders over 50,000 SAR
- **Automatic Price Calculation**: Based on gold weight, carat, and market prices
- **Secure Architecture**: Implements comprehensive security measures and data encryption
- **Docker-based Deployment**: Easy deployment and scaling

## Tech Stack

### Backend
- Go (Golang)
- Gin Framework
- GORM ORM
- MySQL/MariaDB

### Frontend
- Vue.js 3
- Vue Router
- Vuex (state management)
- Tailwind CSS
- vue-i18n (internationalization)

### Infrastructure
- Docker & Docker Compose
- Redis (for caching and sessions)
- Nginx (reverse proxy)

## Project Structure

```
gold-commerce/
├── backend/
│   ├── models/          # Data models
│   ├── routes/          # API routes
│   ├── handlers/        # Request handlers
│   ├── utils/           # Utility functions
│   ├── config/          # Configuration
│   └── main.go          # Application entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Vue components
│   │   ├── views/       # Page views
│   │   ├── locales/     # Internationalization files
│   │   └── assets/      # Static assets
├── docs/                # Documentation
└── deploy/              # Deployment configurations
```

## Getting Started

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd gold-commerce/backend
   ```

2. Install dependencies:
   ```bash
   go mod tidy
   ```

3. Create a `.env` file with your database configuration:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=goldcommerce_db
   PORT=8080
   JWT_SECRET=your_jwt_secret
   ENCRYPTION_KEY=your_32_byte_base64_encoded_encryption_key
   ```

4. Run the application:
   ```bash
   go run main.go
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd gold-commerce/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run serve
   ```

## API Endpoints

The application provides the following main API endpoints:

- `GET /health` - Health check
- `GET /api/v1/products` - Get all products
- `GET /api/v1/products/:id` - Get product by ID
- `POST /api/v1/products` - Create a new product
- `GET /api/v1/cart` - Get user's cart
- `POST /api/v1/cart/add` - Add item to cart
- `GET /api/v1/orders` - Get user's orders
- `POST /api/v1/orders` - Create a new order
- `POST /api/v1/payments/mada` - Process Mada payment
- `POST /api/v1/payments/sadad` - Process Sadad payment
- `POST /api/v1/kyc/verify` - Submit KYC verification

## Security Features

- Data encryption at rest and in transit
- JWT-based authentication
- Input validation and sanitization
- SQL injection prevention
- Rate limiting
- Secure headers

## Deployment

Docker and Docker Compose configurations are provided for easy deployment:

1. Create a `docker-compose.yml` file
2. Set up environment variables in a `.env` file
3. Run: `docker-compose up -d`

See `docs/deployment_operations.md` for detailed deployment instructions.

## Documentation

- `docs/database_schema.md` - Database schema and relationships
- `docs/price_calculation_system.md` - Gold price calculation system
- `docs/inventory_management_system.md` - Weight and carat tracking system
- `docs/kyc_process.md` - KYC verification process
- `docs/deployment_operations.md` - Deployment and operational procedures
- `docs/payment_system.md` - Local payment system implementation
- `docs/security_measures.md` - Security and encryption implementation

## Compliance

The platform implements necessary measures for compliance with local regulations:
- KYC requirements for high-value transactions
- Secure storage of personal information
- Proper handling of financial data
- Audit logging for transactions