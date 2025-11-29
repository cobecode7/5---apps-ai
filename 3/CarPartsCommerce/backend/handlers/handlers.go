package handlers

import (
	"context"
	"net/http"
	"strconv"
	"time"
	"carpartscommerce/db"
	"carpartscommerce/models"
	"carpartscommerce/services"
	"carpartscommerce/utils"

	"github.com/gin-gonic/gin"
)

// KYCDocument represents a KYC document submission
type KYCDocument struct {
	Type     string `json:"type"`  // id_front, id_back, residence_front, residence_back, utility_bill, selfie_with_id
	URL      string `json:"url"`   // Secure URL to the document
	Checksum string `json:"checksum"` // SHA256 checksum of the document
	Verified bool   `json:"verified"`
}

var (
	userService    = &services.UserService{}
	productService = &services.ProductService{}
	orderService   = &services.OrderService{}
	priceService   = &services.PriceService{}
	kycService     = &services.KYCService{}
	inventoryService = &services.InventoryService{}
)

// HealthCheck returns the health status of the API
func HealthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status": "healthy",
		"message": "CarPartsCommerce API is running",
	})
}

// Register handles user registration
func Register(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required,min=6"`
		FullName string `json:"full_name"`
		Phone    string `json:"phone"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Check if user already exists
	existingUser, _ := userService.GetUserByEmail(input.Email)
	if existingUser != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "user with this email already exists"})
		return
	}

	// Hash password
	hashedPassword, err := utils.HashPassword(input.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not hash password"})
		return
	}

	// Create user
	user := &models.User{
		Email:        input.Email,
		PasswordHash: hashedPassword,
		FullName:     input.FullName,
		Phone:        input.Phone,
		Role:         "customer",
	}

	if err := userService.CreateUser(user); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create user"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "user registered successfully",
		"user_id": user.ID,
	})
}

// Login handles user login
func Login(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, err := userService.GetUserByEmail(input.Email)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid email or password"})
		return
	}

	if !utils.CheckPasswordHash(input.Password, user.PasswordHash) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid email or password"})
		return
	}

	token, err := utils.GenerateJWT(user.ID, user.Email, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not generate token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token":    token,
		"user_id":  user.ID,
		"email":    user.Email,
		"role":     user.Role,
		"expires_in": 86400, // 24 hours in seconds
	})
}

// RefreshToken handles token refresh
func RefreshToken(c *gin.Context) {
	// This is a simplified implementation
	// In a real application, you would need to implement refresh token logic
	c.JSON(http.StatusNotImplemented, gin.H{"error": "refresh token not implemented"})
}

// GetProducts retrieves a list of products
func GetProducts(c *gin.Context) {
	var limit, offset int
	var categoryID *uint

	if l, err := strconv.Atoi(c.Query("limit")); err == nil && l > 0 {
		limit = l
	} else {
		limit = 20 // default
	}

	if o, err := strconv.Atoi(c.Query("offset")); err == nil && o > 0 {
		offset = o
	}

	if catID, err := strconv.Atoi(c.Query("category_id")); err == nil && catID > 0 {
		categoryID = new(uint)
		*categoryID = uint(catID)
	}

	products, err := productService.GetProducts(limit, offset, categoryID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not retrieve products"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"products": products,
		"total":    len(products), // In a real app, this would be the total count from DB
	})
}

// GetProduct retrieves a specific product
func GetProduct(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product ID"})
		return
	}

	product, err := productService.GetProductByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"product": product,
	})
}

// CreateProduct creates a new product
func CreateProduct(c *gin.Context) {
	var input models.Product
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := productService.CreateProduct(&input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create product"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"product": input,
		"message": "product created successfully",
	})
}

// UpdateProduct updates an existing product
func UpdateProduct(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product ID"})
		return
	}

	var input models.Product
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	input.ID = uint(id)

	if err := productService.UpdateProduct(&input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not update product"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"product": input,
		"message": "product updated successfully",
	})
}

// DeleteProduct deletes an existing product
func DeleteProduct(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product ID"})
		return
	}

	if err := productService.DeleteProduct(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not delete product"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "product deleted successfully",
	})
}

// GetProductStock retrieves stock information for a product
func GetProductStock(c *gin.Context) {
	productID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product ID"})
		return
	}

	var warehouseID *uint
	if wIDStr := c.Query("warehouse_id"); wIDStr != "" {
		if wID, err := strconv.ParseUint(wIDStr, 10, 32); err == nil {
			warehouseID = new(uint)
			*warehouseID = uint(wID)
		}
	}

	stocks, err := inventoryService.GetProductStock(uint(productID), warehouseID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not retrieve stock information"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"product_id": productID,
		"stocks":     stocks,
	})
}

// ReserveStock reserves a specified quantity of a product
func ReserveStock(c *gin.Context) {
	var input struct {
		ProductID      uint  `json:"product_id" binding:"required"`
		WarehouseID    uint  `json:"warehouse_id" binding:"required"`
		Quantity       int   `json:"quantity" binding:"required"`
		UserID         *uint `json:"user_id"`
		OrderID        *uint `json:"order_id"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Check if there's enough stock available
	hasStock, err := inventoryService.CheckStock(input.ProductID, input.WarehouseID, input.Quantity)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not check stock availability"})
		return
	}

	if !hasStock {
		c.JSON(http.StatusBadRequest, gin.H{"error": "insufficient stock available"})
		return
	}

	// Generate a reservation key
	reservationKey := utils.GenerateReservationKey()

	// Initialize the inventory management service
	inventoryMgmtService := &InventoryManagementService{}

	// Reserve the stock
	ctx := context.Background()
	if err := inventoryMgmtService.Reserve(ctx, input.ProductID, input.WarehouseID, input.Quantity, reservationKey, 15*time.Minute); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not reserve stock"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"reservation_key": reservationKey,
		"message":         "stock reserved successfully",
		"expires_at":      time.Now().Add(15 * time.Minute),
	})
}

// CommitReservation commits a stock reservation
func CommitReservation(c *gin.Context) {
	var input struct {
		ReservationKey string `json:"reservation_key" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Initialize the inventory management service
	inventoryMgmtService := &InventoryManagementService{}

	// Commit the reservation
	ctx := context.Background()
	if err := inventoryMgmtService.CommitReservation(ctx, input.ReservationKey); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not commit reservation"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "reservation committed successfully",
	})
}

// ReleaseReservation releases a stock reservation
func ReleaseReservation(c *gin.Context) {
	var input struct {
		ReservationKey string `json:"reservation_key" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Initialize the inventory management service
	inventoryMgmtService := &InventoryManagementService{}

	// Release the reservation
	ctx := context.Background()
	if err := inventoryMgmtService.ReleaseReservation(ctx, input.ReservationKey); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not release reservation"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "reservation released successfully",
	})
}

// GetCart retrieves the user's shopping cart
func GetCart(c *gin.Context) {
	// In a real implementation, this would retrieve the cart from session or DB
	// For now, returning an empty cart
	c.JSON(http.StatusOK, gin.H{
		"cart": []interface{}{},
	})
}

// UpdateCart adds or updates items in the user's shopping cart
func UpdateCart(c *gin.Context) {
	// In a real implementation, this would update the cart in session or DB
	// For now, returning success
	c.JSON(http.StatusOK, gin.H{
		"message": "cart updated successfully",
	})
}

// CreateOrder creates a new order
func CreateOrder(c *gin.Context) {
	var input models.Order
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Check if order requires KYC
	if orderService.RequiresKYC(&input) {
		input.KYCRequired = true
	}

	if err := orderService.CreateOrder(&input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create order"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"order": input,
		"message": "order created successfully",
	})
}

// GetOrder retrieves a specific order
func GetOrder(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order ID"})
		return
	}

	order, err := orderService.GetOrderByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "order not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"order": order,
	})
}

// GetCurrentPrice retrieves the current price for a product
func GetCurrentPrice(c *gin.Context) {
	productID, err := strconv.ParseUint(c.Param("product_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product ID"})
		return
	}

	price, err := priceService.GetCurrentPrice(uint(productID))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "no active price found for product"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"price": price,
	})
}

// SetPrice sets a new price for a product
func SetPrice(c *gin.Context) {
	productID, err := strconv.ParseUint(c.Param("product_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product ID"})
		return
	}

	var input models.Price
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Set the product ID from the URL parameter
	input.ProductID = uint(productID)

	// Use the pricing engine to update the price
	pricingEngine := &PricingEngine{}
	if err := pricingEngine.UpdatePrice(uint(productID), input); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not update price"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"price": input,
		"message": "price set successfully",
	})
}

// CalculateProductPrice calculates the final price for a product with quantity
func CalculateProductPrice(c *gin.Context) {
	productID, err := strconv.ParseUint(c.Param("product_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product ID"})
		return
	}

	var input struct {
		Quantity int `json:"quantity" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	pricingEngine := &PricingEngine{}
	calculatedPrice, err := pricingEngine.CalculateProductPrice(uint(productID), input.Quantity)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not calculate price"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"calculated_price": calculatedPrice,
	})
}

// GetKYCStatus retrieves the KYC status for an order
func GetKYCStatus(c *gin.Context) {
	orderID, err := strconv.ParseUint(c.Param("order_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order ID"})
		return
	}

	kycService := &KYCManagementService{}
	kycReq, err := kycService.GetKYCStatus(uint(orderID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not retrieve KYC status"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"kyc_request": kycReq,
	})
}

// SubmitKYC submits KYC documents for an order
func SubmitKYC(c *gin.Context) {
	orderID, err := strconv.ParseUint(c.Param("order_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order ID"})
		return
	}

	// In a real implementation, this would handle file uploads
	// For now, we'll expect documents as JSON in the request body
	var input struct {
		Documents []KYCDocument `json:"documents"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Here we would need to extract the user ID from the JWT token
	// For now, we'll use a placeholder value - in real implementation,
	// this should come from the authenticated user context
	userID := uint(1) // Placeholder - should be from auth context

	kycService := &KYCManagementService{}
	if err := kycService.SubmitKYC(uint(orderID), userID, input.Documents); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not submit KYC documents"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "KYC documents submitted successfully",
	})
}

// VerifyKYC verifies KYC documents for an order (admin endpoint)
func VerifyKYC(c *gin.Context) {
	kycID, err := strconv.ParseUint(c.Param("kyc_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid KYC ID"})
		return
	}

	// Here we would need to extract the admin user ID from the JWT token
	// For now, we'll use a placeholder value - in real implementation,
	// this should come from the authenticated admin user context
	adminUserID := uint(1) // Placeholder - should be from auth context

	kycService := &KYCManagementService{}
	if err := kycService.VerifyKYC(uint(kycID), adminUserID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not verify KYC documents"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "KYC documents verified successfully",
	})
}

// RejectKYC rejects KYC documents for an order (admin endpoint)
func RejectKYC(c *gin.Context) {
	kycID, err := strconv.ParseUint(c.Param("kyc_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid KYC ID"})
		return
	}

	var input struct {
		Reason string `json:"reason"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Here we would need to extract the admin user ID from the JWT token
	// For now, we'll use a placeholder value - in real implementation,
	// this should come from the authenticated admin user context
	adminUserID := uint(1) // Placeholder - should be from auth context

	kycService := &KYCManagementService{}
	if err := kycService.RejectKYC(uint(kycID), input.Reason, adminUserID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not reject KYC documents"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "KYC documents rejected successfully",
	})
}