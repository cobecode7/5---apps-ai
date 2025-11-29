package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	DBHost     string
	DBPort     string
	DBUser     string
	DBPassword string
	DBName     string
	RedisHost  string
	RedisPort  string
	JWTSecret  string
	Port       string
}

var appConfig *Config

func LoadConfig() {
	// Load .env file
	err := godotenv.Load()
	if err != nil {
		log.Println("No .env file found, using environment variables")
	}

	appConfig = &Config{
		DBHost:     getEnvOrDefault("DB_HOST", "localhost"),
		DBPort:     getEnvOrDefault("DB_PORT", "3306"),
		DBUser:     getEnvOrDefault("DB_USER", "root"),
		DBPassword: getEnvOrDefault("DB_PASSWORD", ""),
		DBName:     getEnvOrDefault("DB_NAME", "car_parts_commerce"),
		RedisHost:  getEnvOrDefault("REDIS_HOST", "localhost"),
		RedisPort:  getEnvOrDefault("REDIS_PORT", "6379"),
		JWTSecret:  getEnvOrDefault("JWT_SECRET", "default-secret-key-change-in-production"),
		Port:       getEnvOrDefault("PORT", "8000"),
	}
}

func GetConfig() *Config {
	if appConfig == nil {
		log.Fatal("Config not loaded. Call LoadConfig first.")
	}
	return appConfig
}

func getEnvOrDefault(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}