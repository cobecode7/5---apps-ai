# GoldCommerce Documentation Index

Welcome to the GoldCommerce documentation. This platform is designed for e-commerce gold and jewelry sales with specialized features for the Saudi market.

## Architecture Overview

### Backend
- **Language**: Go (Golang)
- **Framework**: Gin
- **Database**: MySQL/MariaDB with GORM
- **Authentication**: JWT-based
- **Security**: AES-256 encryption, input validation, rate limiting

### Frontend
- **Framework**: Vue.js 3
- **Styling**: Tailwind CSS
- **Internationalization**: Vue I18n (Arabic/English)
- **State Management**: Vuex

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Caching**: Redis
- **Proxy**: Nginx

## Documentation Sections

### Core System Components
1. [Database Schema](docs/database_schema.md) - Detailed schema with relationships
2. [Price Calculation System](docs/price_calculation_system.md) - Automatic pricing based on weight, carat, and market rates
3. [Inventory Management](docs/inventory_management_system.md) - Weight and carat tracking
4. [KYC Process](docs/kyc_process.md) - Customer verification for high-value transactions

### Implementation Guides
1. [Payment System](docs/payment_system.md) - Mada/Sadad integration
2. [Security Measures](docs/security_measures.md) - Encryption and data protection
3. [Deployment Operations](docs/deployment_operations.md) - Setup and operational procedures

### API Documentation

The API follows REST conventions and provides endpoints for:

#### Product Management
- `/api/v1/products` - Full CRUD operations for gold products
- Weight and carat tracking
- Price calculation integration
- Category management

#### Shopping Cart
- `/api/v1/cart` - Cart operations
- Add/remove items
- Quantity updates
- Real-time calculations

#### Orders
- `/api/v1/orders` - Order management
- Status tracking
- Integration with inventory

#### Payments
- `/api/v1/payments` - Secure payment processing
- Mada and Sadad support
- Transaction tracking

#### KYC Verification
- `/api/v1/kyc` - Identity verification
- Document upload
- Status management

## Security Features

- PCI DSS compliance for payment processing
- AES-256 encryption for sensitive data
- JWT authentication with refresh tokens
- Input validation and sanitization
- Rate limiting to prevent abuse
- Secure headers implementation
- Protection against common vulnerabilities (XSS, CSRF, SQL injection)

## Internationalization

The platform supports both Arabic and English with:
- RTL/LTR layout support
- Localized content
- Currency formatting
- Cultural considerations

## Development Guidelines

### Backend Development
- Structured logging
- Comprehensive error handling
- Input validation
- Database transaction management
- Unit and integration tests

### Frontend Development
- Component-based architecture
- Responsive design
- Accessibility considerations
- Performance optimization
- Browser compatibility

## Deployment

The application is designed for containerized deployment with Docker and Docker Compose. It includes:
- Environment-specific configuration
- Health checks
- Monitoring integration
- Backup and recovery procedures
- Scaling guidelines

## Testing

We maintain high code quality through:
- Unit tests for core business logic
- Integration tests for API endpoints
- Security testing
- Performance testing
- End-to-end tests for critical user journeys

## Support and Maintenance

- Regular security updates
- Performance monitoring
- Log analysis
- Database maintenance
- Backup verification