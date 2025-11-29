#!/bin/bash

# Setup script for Car Parts Shop
echo "Setting up Car Parts Shop..."

# Install dependencies
echo "Installing dependencies..."
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo "Please update the .env file with your database credentials before proceeding."
fi

# Instructions for database setup
echo ""
echo "Database Setup Instructions:"
echo "1. Make sure you have MariaDB/MySQL installed and running"
echo "2. Create a database named 'carparts' (or update DB_NAME in .env)"
echo "3. Create a user with appropriate privileges for this database"
echo "4. Update the .env file with your database credentials"
echo ""
echo "Example MySQL commands:"
echo "   CREATE DATABASE carparts CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
echo "   CREATE USER 'carparts_user'@'localhost' IDENTIFIED BY 'your_password';"
echo "   GRANT ALL PRIVILEGES ON carparts.* TO 'carparts_user'@'localhost';"
echo "   FLUSH PRIVILEGES;"
echo ""

# Instructions for Redis
echo "Redis Setup Instructions:"
echo "1. Make sure you have Redis installed and running"
echo "2. The default Redis connection is on localhost:6379"
echo ""

# Run migrations
echo ""
read -p "Do you want to run database migrations now? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Running migrations..."
    npm run migrate
fi

# Start the application
echo ""
read -p "Do you want to start the application now? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Starting the application..."
    npm run dev
fi

echo ""
echo "Setup complete! Check the README.md file for more information."