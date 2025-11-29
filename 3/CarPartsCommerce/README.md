# CarPartsCommerce

A complete car parts e-commerce platform with support for new and used parts, local payment gateways (Mada/SADAD), inventory management, and KYC compliance for large orders.

## Tech Stack

- **Backend**: Go (Gin framework)
- **Frontend**: Vue.js with Tailwind CSS
- **Database**: MariaDB
- **Cache**: Redis
- **Containerization**: Docker & Docker Compose
- **Frontend Build Tool**: Vite

## Features

- Multi-language support (Arabic/English)
- Local payment support (Mada/SADAD) + international payments
- Precise inventory management with warehouse tracking
- Dynamic pricing engine with markup/discount rules
- KYC system for orders ≥ 50,000 SAR
- Admin dashboard for product, order, and inventory management
- Secure authentication and authorization
- Audit logging for compliance
- Responsive UI with Tailwind CSS

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Git

### Setup

1. Clone the repository:
```bash
git clone https://github.com/your-username/CarPartsCommerce.git
cd CarPartsCommerce
```

2. Set up environment variables:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Build and start the services:
```bash
docker-compose up -d --build
```

4. The application will be available at:
   - Frontend: http://localhost:80
   - Backend API: http://localhost:8000
   - Adminer (DB management): http://localhost:8081

### Environment Variables

The following variables in `backend/.env` should be customized for production:

- `JWT_SECRET` - Secret key for JWT tokens (use a strong random value)
- `DB_ROOT_PASSWORD` - Root password for MariaDB
- `DB_USER` - Database user
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name

## API Documentation

API documentation is available at `docs/api_documentation.md`.

## Security

Security measures are implemented as per `docs/security.md`:
- JWT-based authentication
- Role-based authorization
- Rate limiting
- SQL injection prevention
- XSS protection
- Audit logging
- KYC verification for large orders

## Architecture

### Backend Structure

```
backend/
├── cmd/
│   └── api/          # Main application entry point
├── api/              # API-related files
├── config/           # Configuration files
├── db/               # Database connection and models
├── handlers/         # HTTP request handlers
├── models/           # Database models
├── middleware/       # Security and auth middleware
├── services/         # Business logic
├── utils/            # Utility functions
└── migrations/       # Database schema files
```

### Frontend Structure

```
frontend/
├── public/           # Static assets
├── src/
│   ├── assets/       # Images, fonts, etc.
│   ├── components/   # Vue components
│   │   └── admin/    # Admin-specific components
│   ├── views/        # Page-level components
│   ├── router/       # Vue Router configuration
│   ├── store/        # Vuex state management
│   └── api/          # API client functions
├── package.json
└── vite.config.js
```

## Testing

### Backend Tests

Run backend tests with:
```bash
cd backend
go test ./...
```

### Frontend Tests

Run frontend tests with:
```bash
cd frontend
npm run test
```

## Deployment

The application is designed for containerized deployment using Docker Compose. For production deployment:

1. Use a reverse proxy (like Nginx) to handle SSL termination
2. Configure external database and Redis services
3. Set up proper logging and monitoring
4. Implement backup strategies for database and uploaded files

## Maintenance

### Database Backups

Backups should be scheduled for the MariaDB container:
```bash
docker exec carparts_db mysqldump -u dbuser -p car_parts_commerce > backup.sql
```

### Security Updates

Regularly update base images and dependencies:
- Update Go modules: `go get -u ./...`
- Update NPM packages: `npm update`
- Update Docker base images

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.