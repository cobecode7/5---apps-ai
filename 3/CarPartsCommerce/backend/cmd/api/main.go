package main

import (
	"carpartscommerce/config"
	"carpartscommerce/db"
	"carpartscommerce/handlers"
	"carpartscommerce/middleware"
	"log"

	"github.com/gin-gonic/gin"
	"github.com/gin-contrib/cors"
)

func main() {
	// Load configuration
	config.LoadConfig()

	// Initialize database
	db.InitDatabase()
	defer db.CloseDatabase()

	// Initialize Redis
	db.InitRedis()
	defer db.CloseRedis()

	// Setup Gin router
	r := gin.Default()

	// Add security headers
	r.Use(middleware.SecurityHeaders())

	// Add rate limiting (1000 requests per hour per IP for general endpoints)
	r.Use(middleware.RateLimit(1000))

	// CORS configuration
	config := cors.DefaultConfig()
	config.AllowAllOrigins = true
	config.AllowHeaders = append(config.AllowHeaders, "Authorization", "Content-Type")
	r.Use(cors.New(config))

	// Add audit logging middleware
	r.Use(middleware.AuditLogMiddleware())

	// Health check endpoint (no auth required)
	r.GET("/health", handlers.HealthCheck)

	// API routes
	api := r.Group("/api/v1")
	{
		// Authentication routes (no auth required)
		auth := api.Group("/auth")
		{
			auth.POST("/register", handlers.Register)
			auth.POST("/login", handlers.Login)
			auth.POST("/refresh", handlers.RefreshToken)
		}

		// Product routes
		products := api.Group("/products")
		{
			products.GET("", handlers.GetProducts)
			products.GET("/:id", handlers.GetProduct)
			products.POST("", middleware.AuthRequired(), middleware.AdminRequired(), handlers.CreateProduct)
			products.PUT("/:id", middleware.AuthRequired(), middleware.AdminRequired(), handlers.UpdateProduct)
			products.DELETE("/:id", middleware.AuthRequired(), middleware.AdminRequired(), handlers.DeleteProduct)
			products.GET("/:id/stock", handlers.GetProductStock)
		}

		// Inventory routes
		stock := api.Group("/stock")
		{
			stock.POST("/reserve", middleware.AuthRequired(), handlers.ReserveStock)
			stock.POST("/commit", middleware.AuthRequired(), handlers.CommitReservation)
			stock.POST("/release", middleware.AuthRequired(), handlers.ReleaseReservation)
		}

		// Cart and orders
		cart := api.Group("/cart")
		{
			cart.GET("", middleware.AuthRequired(), handlers.GetCart)
			cart.POST("", middleware.AuthRequired(), handlers.UpdateCart)
		}

		orders := api.Group("/orders")
		{
			orders.POST("", middleware.AuthRequired(), handlers.CreateOrder)
			orders.GET("/:id", middleware.AuthRequired(), handlers.GetOrder)
		}

		// Payments
		payments := api.Group("/payments")
		{
			payments.POST("/create", middleware.AuthRequired(), handlers.CreatePayment)
			payments.POST("/webhook", handlers.PaymentWebhook) // Webhook should not require auth
		}

		// KYC
		kyc := api.Group("/kyc")
		{
			kyc.GET("/:order_id/status", middleware.AuthRequired(), handlers.GetKYCStatus)
			kyc.POST("/:order_id/submit", middleware.AuthRequired(), handlers.SubmitKYC)
			kyc.POST("/:kyc_id/verify", middleware.AuthRequired(), middleware.AdminRequired(), handlers.VerifyKYC)
			kyc.POST("/:kyc_id/reject", middleware.AuthRequired(), middleware.AdminRequired(), handlers.RejectKYC)
			kyc.GET("/:order_id/documents/:doc_id", middleware.AuthRequired(), handlers.GetKYCDocument)
		}

		// Prices
		prices := api.Group("/prices")
		{
			prices.GET("/product/:product_id/current", handlers.GetCurrentPrice)
			prices.POST("/product/:product_id", middleware.AuthRequired(), middleware.AdminRequired(), handlers.SetPrice)
			prices.POST("/product/:product_id/calculate", handlers.CalculateProductPrice)
		}
	}

	// Start server
	port := config.GetConfig().Port
	log.Printf("Server starting on port %s", port)
	r.Run(":" + port)
}