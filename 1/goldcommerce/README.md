# GoldCommerce Platform

GoldCommerce is a comprehensive e-commerce platform designed specifically for selling gold and jewelry with support for inventory tracking by weight and karat, automatic price calculation, and KYC verification for large purchases.

## Features

- Gold and jewelry inventory management with weight and karat tracking
- Automatic price calculation based on gold price, weight, and purity
- Local payment integration (Mada/Sadad)
- KYC verification for orders above 50,000 SAR
- Multi-language support (Arabic/English)
- Full REST API for frontend integration
- Redis caching for performance
- Security measures for sensitive operations

## Tech Stack

- Django 5.2+
- Django REST Framework
- PostgreSQL
- Redis
- Docker & Docker Compose
- Python 3.13+

## Installation

### Prerequisites

- Docker and Docker Compose
- Python 3.13+ (for local development)

### Local Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/your-organization/goldcommerce.git
   cd goldcommerce
   ```

2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Set up environment variables (copy .env.example to .env and update values)

5. Run migrations:
   ```bash
   python manage.py migrate
   ```

6. Create a superuser:
   ```bash
   python manage.py createsuperuser
   ```

7. Start the development server:
   ```bash
   python manage.py runserver
   ```

### Docker Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/your-organization/goldcommerce.git
   cd goldcommerce
   ```

2. Build and start services:
   ```bash
   docker-compose up --build
   ```

3. Run migrations in a separate terminal:
   ```bash
   docker-compose exec web python manage.py migrate
   ```

4. Create a superuser:
   ```bash
   docker-compose exec web python manage.py createsuperuser
   ```

## Running Tests

To run the system tests:

```bash
python manage.py test test_system
```

To run all tests:

```bash
python manage.py test
```

## API Documentation

The API is available at `/api/` endpoint. Key endpoints include:

- `/api/products/` - Product listings and details
- `/api/inventory/` - Inventory management
- `/api/orders/` - Order management
- `/api/payments/` - Payment processing
- `/api/kyc/` - KYC verification
- `/api/users/` - User management

## Deployment

See the [DEPLOYMENT.md](DEPLOYMENT.md) file for detailed production deployment instructions.

## Security

Important security considerations:

- All orders above 50,000 SAR require KYC verification
- Sensitive data is encrypted using Fernet encryption
- Security middleware checks for high-value transactions
- Proper authentication required for sensitive operations

## License

This project is licensed under the MIT License - see the LICENSE file for details.