# GoldCommerce Deployment Instructions

## Overview
This document provides step-by-step instructions for deploying the GoldCommerce platform in production environments.

## Prerequisites

- Docker and Docker Compose
- Git
- Domain name and SSL certificate (for production)
- PostgreSQL-compatible database server (for production, optional if using Docker setup)
- Redis server (for production, optional if using Docker setup)

## Environment Configuration

### Environment Variables
Create a `.env` file in the project root with the following variables:

```bash
# Django Settings
SECRET_KEY=your_very_long_secret_key_here
DEBUG=False  # Set to False for production
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com

# Database Settings
DB_NAME=goldcommerce_prod
DB_USER=goldcommerce_user
DB_PASSWORD=secure_db_password
DB_HOST=db  # Use 'localhost' if not using Docker
DB_PORT=5432

# Redis Settings
REDIS_URL=redis://redis:6379/1  # Use appropriate URL for your Redis setup

# Language and Locale
LANGUAGE_CODE=ar
TIME_ZONE=Asia/Riyadh

# Email Settings (optional, for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-specific-password
EMAIL_USE_TLS=True

# High-Value Order Threshold (in SAR)
HIGH_VALUE_ORDER_THRESHOLD=50000.00
```

## Production Deployment

### Option 1: Docker Deployment (Recommended)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-organization/goldcommerce.git
   cd goldcommerce
   ```

2. **Create and configure the `.env` file:**
   ```bash
   cp .env.example .env
   # Edit .env with your production configuration
   ```

3. **Build and start the services:**
   ```bash
   docker-compose up -d --build
   ```

4. **Run database migrations:**
   ```bash
   docker-compose exec web python manage.py migrate
   ```

5. **Create a superuser:**
   ```bash
   docker-compose exec web python manage.py createsuperuser
   ```

6. **Collect static files:**
   ```bash
   docker-compose exec web python manage.py collectstatic --noinput
   ```

7. **Setup SSL (if using Nginx):**
   ```bash
   # Using Let's Encrypt (example)
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```

### Option 2: Manual Deployment

1. **Set up your server (Ubuntu/Debian example):**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y

   # Install required packages
   sudo apt install python3 python3-pip python3-venv postgresql postgresql-contrib redis-server nginx -y
   ```

2. **Set up the database:**
   ```bash
   sudo -u postgres psql
   CREATE DATABASE goldcommerce;
   CREATE USER goldcommerce_user WITH PASSWORD 'secure_db_password';
   ALTER ROLE goldcommerce_user SET client_encoding TO 'utf8';
   ALTER ROLE goldcommerce_user SET default_transaction_isolation TO 'read committed';
   ALTER ROLE goldcommerce_user SET timezone TO 'Asia/Riyadh';
   GRANT ALL PRIVILEGES ON DATABASE goldcommerce TO goldcommerce_user;
   \q
   ```

3. **Clone and set up the application:**
   ```bash
   git clone https://github.com/your-organization/goldcommerce.git
   cd goldcommerce
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

4. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your production configuration
   ```

5. **Run migrations and collect static files:**
   ```bash
   python manage.py migrate
   python manage.py collectstatic --noinput
   ```

6. **Create a superuser:**
   ```bash
   python manage.py createsuperuser
   ```

7. **Set up Gunicorn:**
   ```bash
   # Install gunicorn
   pip install gunicorn
   
   # Test gunicorn
   gunicorn --bind 0.0.0.0:8000 config.wsgi
   ```

8. **Configure Nginx:**
   Create `/etc/nginx/sites-available/goldcommerce`:
   ```
   server {
       listen 80;
       server_name yourdomain.com www.yourdomain.com;

       location = /favicon.ico { access_log off; log_not_found off; }
       location /static/ {
           root /path/to/your/goldcommerce;
       }

       location / {
           include proxy_params;
           proxy_pass http://unix:/run/goldcommerce/goldcommerce.sock;
       }
   }
   ```

9. **Set up Gunicorn service:**
   Create `/etc/systemd/system/goldcommerce.service`:
   ```
   [Unit]
   Description=goldcommerce daemon
   After=network.target

   [Service]
   User=www-data
   Group=www-data
   WorkingDirectory=/path/to/your/goldcommerce
   ExecStart=/path/to/your/venv/bin/gunicorn --access-logfile - --workers 3 --bind unix:/run/goldcommerce/goldcommerce.sock config.wsgi:application

   [Install]
   WantedBy=multi-user.target
   ```

   Then:
   ```bash
   sudo systemctl start goldcommerce
   sudo systemctl enable goldcommerce
   sudo systemctl start nginx
   ```

## Post-Deployment Configuration

### Admin Configuration
1. **Log in to the admin panel:** `https://yourdomain.com/admin/`
2. **Configure payment methods:** Add Mada and Sadad as payment options
3. **Set up product categories**: Add jewelry and gold categories
4. **Configure tax rates and shipping rules**

### Security Configuration
1. **SSL Certificate:** Ensure SSL is properly configured
2. **Firewall:** Set up firewall rules to restrict access
3. **Regular backups:** Set up automated database and file backups

### Performance Optimization
1. **Database indexing:** Ensure all critical fields are indexed
2. **Caching:** Configure Redis for session and data caching
3. **CDN:** Consider using a CDN for static assets

## Maintenance Tasks

### Regular Maintenance
```bash
# Daily backup (example crontab entry)
0 2 * * * /path/to/backup-script.sh

# Weekly cleanup
0 3 * * 0 find /path/to/media/uploads -name "*.tmp" -mtime +7 -delete
```

### Monitoring
- Set up error monitoring (Sentry or similar)
- Configure performance monitoring
- Set up health check endpoints

## Rollback Procedure
1. Stop the application: `docker-compose down` (for Docker) or `systemctl stop goldcommerce`
2. Restore database from backup if needed
3. Revert code changes
4. Restart the application

## Troubleshooting

### Common Issues
1. **Migration errors:** Run `python manage.py showmigrations` to check migration status
2. **Redis connection issues:** Verify Redis service is running and accessible
3. **Static files not loading:** Check `collectstatic` command has been run
4. **High-value order issues:** Verify `HIGH_VALUE_ORDER_THRESHOLD` setting

### Health Checks
- API health: `GET /api/health/` (if you implement this endpoint)
- Database: Check if migrations are up to date
- Payment gateways: Verify API connections are active

## Security Considerations
- Never commit secrets to version control
- Regular security updates
- Monitor for suspicious activities
- Encrypt sensitive data
- Implement proper access controls
- Regular security audits