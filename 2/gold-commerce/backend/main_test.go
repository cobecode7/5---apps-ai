package main

import (
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	// Setup Gin
	r := gin.Default()

	// CORS middleware
	r.Use(CORSMiddleware())

	// Health check endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "OK",
			"service": "GoldCommerce API",
		})
	})

	// Register routes (simplified without database dependencies)
	RegisterSimplifiedRoutes(r)

	// Serve the application
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Starting server on port %s", port)
	r.Run(":" + port)
}

// CORSMiddleware handles Cross-Origin Resource Sharing
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}

func RegisterSimplifiedRoutes(r *gin.Engine) {
	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "OK",
			"service": "GoldCommerce API",
		})
	})

	// Product endpoints (simplified)
	products := r.Group("/api/v1/products")
	{
		products.GET("/", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "Products endpoint - would return product list in full implementation"})
		})
		products.GET("/:id", func(c *gin.Context) {
			id := c.Param("id")
			c.JSON(200, gin.H{"message": "Product endpoint", "id": id})
		})
		products.POST("/", func(c *gin.Context) {
			c.JSON(201, gin.H{"message": "Create product endpoint - would handle product creation in full implementation"})
		})
	}

	// Cart endpoints (simplified)
	cart := r.Group("/api/v1/cart")
	{
		cart.GET("/", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "Cart endpoint - would return cart details in full implementation"})
		})
		cart.POST("/add", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "Add to cart endpoint - would handle adding items to cart in full implementation"})
		})
	}

	// Order endpoints (simplified)
	orders := r.Group("/api/v1/orders")
	{
		orders.GET("/", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "Orders endpoint - would return order list in full implementation"})
		})
		orders.POST("/", func(c *gin.Context) {
			c.JSON(201, gin.H{"message": "Create order endpoint - would handle order creation in full implementation"})
		})
	}

	// Payment endpoints (simplified)
	payments := r.Group("/api/v1/payments")
	{
		payments.POST("/process", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "Process payment endpoint - would handle payment processing in full implementation"})
		})
		payments.POST("/mada", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "Mada payment endpoint - would handle Mada payment processing in full implementation"})
		})
		payments.POST("/sadad", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "Sadad payment endpoint - would handle Sadad payment processing in full implementation"})
		})
	}

	// KYC endpoints (simplified)
	kyc := r.Group("/api/v1/kyc")
	{
		kyc.GET("/:id", func(c *gin.Context) {
			id := c.Param("id")
			c.JSON(200, gin.H{"message": "KYC status endpoint", "user_id": id})
		})
		kyc.POST("/verify", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "Submit KYC endpoint - would handle KYC submission in full implementation"})
		})
	}
}