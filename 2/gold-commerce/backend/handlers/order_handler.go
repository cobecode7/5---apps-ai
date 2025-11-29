package handlers

import (
	"fmt"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gold-commerce/config"
	"gold-commerce/models"
	"gold-commerce/utils"
)

type OrderHandler struct{}

func NewOrderHandler() *OrderHandler {
	return &OrderHandler{}
}

// GetOrders godoc
// @Summary Get user's orders
// @Description Get a list of orders for the current user
// @Tags orders
// @Accept json
// @Produce json
// @Success 200 {array} models.Order
// @Router /orders [get]
func (h *OrderHandler) GetOrders(c *gin.Context) {
	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	var orders []models.Order

	if err := config.DB.Preload("OrderItems.Product").Preload("ShippingAddress").Where("user_id = ?", userID).Find(&orders).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch orders"})
		return
	}

	c.JSON(http.StatusOK, orders)
}

// GetOrderByID godoc
// @Summary Get an order by ID
// @Description Get a single order by its ID
// @Tags orders
// @Accept json
// @Produce json
// @Param id path int true "Order ID"
// @Success 200 {object} models.Order
// @Router /orders/{id} [get]
func (h *OrderHandler) GetOrderByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid order ID"})
		return
	}

	var order models.Order
	if err := config.DB.Preload("OrderItems.Product").Preload("ShippingAddress").First(&order, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	// Ensure the order belongs to the current user
	if order.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	c.JSON(http.StatusOK, order)
}

// CreateOrder godoc
// @Summary Create a new order
// @Description Create a new order from the user's cart
// @Tags orders
// @Accept json
// @Produce json
// @Param order body struct{ShippingAddress models.ShippingAddress `json:"shipping_address"`; Notes string `json:"notes,omitempty"`} true "Order details"
// @Success 201 {object} models.Order
// @Router /orders [post]
func (h *OrderHandler) CreateOrder(c *gin.Context) {
	var req struct {
		ShippingAddress models.ShippingAddress `json:"shipping_address"`
		Notes           string                 `json:"notes,omitempty"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	// Get user's cart
	var cart models.Cart
	if err := config.DB.Preload("CartItems.Product").Where("user_id = ?", userID).First(&cart).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Cart not found"})
		return
	}

	if len(cart.CartItems) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Cart is empty"})
		return
	}

	// Begin transaction
	tx := config.DB.Begin()
	defer tx.Rollback()

	// Create shipping address
	if err := tx.Create(&req.ShippingAddress).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create shipping address"})
		return
	}

	// Create order
	orderNumber := fmt.Sprintf("ORD-%d-%d", userID, tx.NowFunc().Unix())

	order := models.Order{
		OrderNumber:     orderNumber,
		UserID:          userID,
		Total:           cart.Total,
		Status:          "pending",
		PaymentStatus:   "pending",
		ShippingAddress: req.ShippingAddress,
		Notes:           req.Notes,
	}

	if err := tx.Create(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create order"})
		return
	}

	// Create order items from cart items
	for _, cartItem := range cart.CartItems {
		orderItem := models.OrderItem{
			OrderID:   order.ID,
			ProductID: cartItem.ProductID,
			Quantity:  cartItem.Quantity,
			Weight:    cartItem.Weight,
			Price:     cartItem.Price,
		}

		if err := tx.Create(&orderItem).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create order item"})
			return
		}

		// Reserve stock for the product
		if err := utils.ReserveStock(cartItem.ProductID, cartItem.Quantity); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to reserve stock"})
			return
		}
	}

	// Check if KYC is required for this order
	order.KYCRequired = utils.ShouldRequireKYC(order.Total)

	// Get the user to check their KYC status
	var user models.User
	if err := tx.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	// If KYC is required and user is not verified, set order status to pending verification
	if order.KYCRequired && user.KYCStatus != "verified" {
		order.Status = "pending_verification"
	}

	// Update order with KYC information
	if err := tx.Save(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order"})
		return
	}

	// Clear the cart
	if err := tx.Where("cart_id = ?", cart.ID).Delete(&models.CartItem{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to clear cart"})
		return
	}

	// Reset cart total
	cart.Total = 0
	if err := tx.Save(&cart).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update cart"})
		return
	}

	// Commit transaction
	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit transaction"})
		return
	}

	c.JSON(http.StatusCreated, order)
}

// UpdateOrder godoc
// @Summary Update an order
// @Description Update an existing order
// @Tags orders
// @Accept json
// @Produce json
// @Param id path int true "Order ID"
// @Param order body models.Order true "Updated order"
// @Success 200 {object} models.Order
// @Router /orders/{id} [put]
func (h *OrderHandler) UpdateOrder(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid order ID"})
		return
	}

	var order models.Order
	if err := config.DB.First(&order, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	// Ensure the order belongs to the current user
	if order.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	var updatedOrder models.Order
	if err := c.ShouldBindJSON(&updatedOrder); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update only allowed fields
	order.Notes = updatedOrder.Notes

	if err := config.DB.Save(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order"})
		return
	}

	c.JSON(http.StatusOK, order)
}

// CancelOrder godoc
// @Summary Cancel an order
// @Description Cancel an existing order
// @Tags orders
// @Accept json
// @Produce json
// @Param id path int true "Order ID"
// @Success 200 {object} models.Order
// @Router /orders/cancel/{id} [post]
func (h *OrderHandler) CancelOrder(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid order ID"})
		return
	}

	var order models.Order
	if err := config.DB.Preload("OrderItems").First(&order, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	// Ensure the order belongs to the current user
	if order.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	// Only allow cancellation if order is pending
	if order.Status != "pending" && order.Status != "confirmed" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Order cannot be cancelled"})
		return
	}

	// Begin transaction
	tx := config.DB.Begin()
	defer tx.Rollback()

	// Release stock for all order items
	for _, orderItem := range order.OrderItems {
		if err := utils.ReleaseStock(orderItem.ProductID, orderItem.Quantity); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to release stock"})
			return
		}
	}

	// Update order status
	order.Status = "cancelled"
	if err := tx.Save(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to cancel order"})
		return
	}

	// Commit transaction
	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit transaction"})
		return
	}

	c.JSON(http.StatusOK, order)
}