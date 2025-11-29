package main

import (
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"gold-commerce/config"
	"gold-commerce/routes"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	// Initialize database
	config.InitDB()

	// Setup Gin
	r := gin.Default()

	// CORS middleware
	r.Use(config.CORSMiddleware())

	// Health check endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "OK",
			"service": "GoldCommerce API",
		})
	})

	// Register routes
	routes.RegisterProductRoutes(r)
	routes.RegisterCartRoutes(r)
	routes.RegisterOrderRoutes(r)
	routes.RegisterPaymentRoutes(r)
	routes.RegisterKYCRoutes(r)

	// Serve the application
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	r.Run(":" + port)
}