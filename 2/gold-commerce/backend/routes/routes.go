package routes

import (
	"github.com/gin-gonic/gin"
	"gold-commerce/handlers"
)

func RegisterProductRoutes(r *gin.Engine) {
	productHandler := handlers.NewProductHandler()
	
	products := r.Group("/api/v1/products")
	{
		products.GET("/", productHandler.GetAllProducts)
		products.GET("/:id", productHandler.GetProductByID)
		products.POST("/", productHandler.CreateProduct)
		products.PUT("/:id", productHandler.UpdateProduct)
		products.DELETE("/:id", productHandler.DeleteProduct)
		products.GET("/search", productHandler.SearchProducts)
		products.GET("/category/:categoryID", productHandler.GetProductsByCategory)
	}
}

func RegisterCartRoutes(r *gin.Engine) {
	cartHandler := handlers.NewCartHandler()
	
	cart := r.Group("/api/v1/cart")
	{
		cart.GET("/", cartHandler.GetCart)
		cart.POST("/add", cartHandler.AddToCart)
		cart.POST("/remove", cartHandler.RemoveFromCart)
		cart.POST("/update", cartHandler.UpdateCartItem)
		cart.DELETE("/clear", cartHandler.ClearCart)
		cart.GET("/count", cartHandler.GetCartItemCount)
	}
}

func RegisterOrderRoutes(r *gin.Engine) {
	orderHandler := handlers.NewOrderHandler()
	
	orders := r.Group("/api/v1/orders")
	{
		orders.GET("/", orderHandler.GetOrders)
		orders.GET("/:id", orderHandler.GetOrderByID)
		orders.POST("/", orderHandler.CreateOrder)
		orders.PUT("/:id", orderHandler.UpdateOrder)
		orders.POST("/cancel/:id", orderHandler.CancelOrder)
	}
}

func RegisterPaymentRoutes(r *gin.Engine) {
	paymentHandler := handlers.NewPaymentHandler()
	
	payments := r.Group("/api/v1/payments")
	{
		payments.POST("/process", paymentHandler.ProcessPayment)
		payments.POST("/mada", paymentHandler.ProcessMadaPayment)
		payments.POST("/sadad", paymentHandler.ProcessSadadPayment)
		payments.GET("/status/:id", paymentHandler.GetPaymentStatus)
	}
}

func RegisterKYCRoutes(r *gin.Engine) {
	kycHandler := handlers.NewKYCHandler()
	
	kyc := r.Group("/api/v1/kyc")
	{
		kyc.GET("/:id", kycHandler.GetKYCStatus)
		kyc.POST("/verify", kycHandler.SubmitKYC)
		kyc.PUT("/verify/:id", kycHandler.UpdateKYCStatus)
		kyc.GET("/required/:orderID", kycHandler.IsKYCRequiredForOrder)
	}
}