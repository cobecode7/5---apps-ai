# GoldCommerce Deployment and Operational Guide

This document provides step-by-step instructions for deploying and operating the GoldCommerce e-commerce platform.

## Technology Stack

### Backend
- Go 1.19+
- Gin Framework
- GORM ORM
- MySQL/MariaDB

### Frontend
- Vue 3
- Vue Router
- Vuex
- Tailwind CSS

### Infrastructure
- Docker & Docker Compose
- Redis (for caching and sessions)
- Nginx (reverse proxy)

## Prerequisites

Before deploying, ensure you have:
- A server with Docker and Docker Compose installed
- Domain name configured
- SSL certificate (recommended: Let's Encrypt)
- MariaDB/MySQL instance or Docker container
- Redis instance or Docker container

## Environment Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-organization/gold-commerce.git
cd gold-commerce
```

### 2. Create Environment Files

Create `.env` file in the backend directory:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=goldcommerce_user
DB_PASSWORD=your_secure_password
DB_NAME=goldcommerce_db

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# Application Configuration
PORT=8080
JWT_SECRET=your_jwt_secret_key
BASE_URL=https://yourdomain.com

# Security Configuration
ENCRYPTION_KEY=32_character_encryption_key_for_sensitive_data

# Gold Price API (if using external API)
GOLD_PRICE_API_KEY=your_api_key
GOLD_PRICE_API_URL=https://api.example.com/gold-price

# Email Configuration (for notifications)
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your_email_user
EMAIL_PASSWORD=your_email_password
EMAIL_FROM=noreply@yourdomain.com
```

## Docker Deployment

### 1. Docker Compose Configuration

Create `docker-compose.yml` file:

```yaml
version: '3.8'

services:
  db:
    image: mariadb:10.8
    container_name: goldcommerce_db
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
      MYSQL_USER: ${DB_USER}
      MYSQL_PASSWORD: ${DB_PASSWORD}
    volumes:
      - db_data:/var/lib/mysql
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "3306:3306"
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    container_name: goldcommerce_redis
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    restart: unless-stopped

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: goldcommerce_backend
    depends_on:
      - db
      - redis
    environment:
      - DB_HOST=db
      - DB_PORT=3306
      - DB_USER=${DB_USER}
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_NAME=${DB_NAME}
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - REDIS_PASSWORD=${REDIS_PASSWORD}
      - PORT=8080
    ports:
      - "8080:8080"
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: goldcommerce_frontend
    depends_on:
      - backend
    ports:
      - "80:80"
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    container_name: goldcommerce_nginx
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

volumes:
  db_data:
  redis_data:
```

### 2. Backend Dockerfile

Create `backend/Dockerfile`:

```Dockerfile
FROM golang:1.19-alpine AS builder

WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o main .

FROM alpine:latest
RUN apk --no-cache add ca-certificates
WORKDIR /root/
COPY --from=builder /app/main .
COPY --from=builder /app/.env .
EXPOSE 8080
CMD ["./main"]
```

### 3. Frontend Dockerfile

Create `frontend/Dockerfile`:

```Dockerfile
FROM node:18-alpine as build-stage

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:stable-alpine as production-stage
RUN apk add --no-cache bash
COPY nginx-frontend.conf /etc/nginx/nginx.conf
COPY --from=build-stage /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 4. Nginx Configuration

Create `nginx.conf` for reverse proxy:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:8080;
    }

    upstream frontend {
        server frontend:80;
    }

    server {
        listen 80;
        server_name yourdomain.com;

        # Redirect to HTTPS
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name yourdomain.com;

        ssl_certificate /etc/nginx/ssl/your_cert.pem;
        ssl_certificate_key /etc/nginx/ssl/your_key.pem;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "no-referrer-when-downgrade" always;

        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        # Backend API
        location /api {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_udpate;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;

            # Security headers for API
            add_header X-RateLimit-Limit "1000" always;
            add_header X-RateLimit-Remaining "999" always;
        }
    }
}
```

## Deployment Process

### 1. Prepare Server Environment

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Docker and Docker Compose
sudo apt install docker.io docker-compose -y

# Add your user to the docker group
sudo usermod -aG docker $USER

# Log out and back in for group changes to take effect
```

### 2. Configure Environment Variables

```bash
# Copy the environment template
cp env.example .env

# Edit the .env file with your configuration
nano .env
```

### 3. Run the Application

```bash
# Start all services
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 4. Database Initialization

```bash
# Run database migrations
docker exec -it goldcommerce_backend go run migrate.go
```

### 5. SSL Certificate Setup

For production, set up SSL using Let's Encrypt:

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain certificate
sudo certbot --nginx -d yourdomain.com
```

## Operational Procedures

### 1. Daily Operations

#### Monitoring
```bash
# Check service status
docker-compose ps

# Monitor logs
docker-compose logs -f

# Monitor specific service
docker-compose logs -f backend
```

#### Backup
```bash
# Database backup
docker exec goldcommerce_db mysqldump -u goldcommerce_user -p'your_password' goldcommerce_db > backup_$(date +%F).sql

# Backup location
mkdir -p /backup/goldcommerce
cp backup_$(date +%F).sql /backup/goldcommerce/
```

### 2. Maintenance Tasks

#### Update Application
```bash
# Pull the latest code
git pull origin main

# Rebuild containers
docker-compose build
docker-compose up -d

# Run database migrations if needed
docker exec -it goldcommerce_backend go run migrate.go
```

#### Update Dependencies
```bash
# Backend
cd backend
go mod tidy
cd ..

# Frontend
cd frontend
npm update
cd ..
```

### 3. Security Procedures

#### Regular Security Updates
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Update Docker images
docker-compose pull
docker-compose up -d --force-recreate
```

#### Access Logs
```bash
# Check access logs
docker-compose logs nginx

# Look for suspicious activities
docker-compose logs nginx | grep -E "(40[0-9]|50[0-9])"
```

### 4. Performance Optimization

#### Database Optimization
```sql
-- Optimize database tables
OPTIMIZE TABLE products, orders, users, cart_items;
```

#### Redis Cache Management
```bash
# Connect to Redis
docker exec -it goldcommerce_redis redis-cli -a your_redis_password

# Check memory usage
INFO memory

# Clear cache if needed
FLUSHALL
```

## Troubleshooting

### Common Issues and Solutions

#### Backend Service Not Starting
```bash
# Check backend logs
docker-compose logs backend

# Verify environment variables
docker-compose run --rm backend env
```

#### Database Connection Issues
```bash
# Verify database is running
docker-compose logs db

# Check connection from backend
docker-compose exec backend ping db
```

#### Frontend Not Loading
```bash
# Check frontend container
docker-compose logs frontend

# Verify API endpoints are accessible
curl http://localhost:8080/health
```

## Scaling Guidelines

### Horizontal Scaling
- Load balancer for multiple backend instances
- Read replicas for database
- CDN for static assets

### Vertical Scaling
- Monitor resource usage
- Increase container resources as needed
- Optimize database queries

## Disaster Recovery

### Backup Strategy
- Daily database backups
- Off-site backup storage
- Test backup integrity regularly

### Recovery Process
```bash
# Restore database from backup
cat backup_2023-01-01.sql | docker exec -i goldcommerce_db mysql -u goldcommerce_user -p'password' goldcommerce_db
```

## Monitoring and Health Checks

### System Monitoring
- CPU and memory usage
- Disk space monitoring
- Network traffic analysis

### Application Monitoring
- API response times
- Error rates
- User session tracking
- Order processing metrics

## Security Best Practices

### Access Control
- Restrict SSH access to authorized IPs
- Use strong passwords and SSH keys
- Regular access review

### Data Protection
- Encrypt sensitive data at rest
- Secure data transmission
- Regular security audits

### Compliance
- Regular compliance checks
- Data retention policies
- Audit logging