package handlers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gold-commerce/config"
	"gold-commerce/models"
	"gold-commerce/utils"
)

type CartHandler struct{}

func NewCartHandler() *CartHandler {
	return &CartHandler{}
}

// GetCart godoc
// @Summary Get user's cart
// @Description Get the current user's shopping cart
// @Tags cart
// @Accept json
// @Produce json
// @Success 200 {object} models.Cart
// @Router /cart [get]
func (h *CartHandler) GetCart(c *gin.Context) {
	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	var cart models.Cart
	if err := config.DB.Preload("CartItems.Product").Where("user_id = ?", userID).First(&cart).Error; err != nil {
		// If cart doesn't exist, create a new one
		cart = models.Cart{
			UserID: userID,
		}
		if err := config.DB.Create(&cart).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create cart"})
			return
		}
	}

	c.JSON(http.StatusOK, cart)
}

// AddToCart godoc
// @Summary Add item to cart
// @Description Add a product to the user's shopping cart
// @Tags cart
// @Accept json
// @Produce json
// @Param item body struct{ProductID uint `json:"product_id"`; Quantity int `json:"quantity"`} true "Cart item"
// @Success 200 {object} models.Cart
// @Router /cart/add [post]
func (h *CartHandler) AddToCart(c *gin.Context) {
	var req struct {
		ProductID uint `json:"product_id"`
		Quantity  int  `json:"quantity"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Quantity <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Quantity must be greater than 0"})
		return
	}

	// Check product availability
	available, err := utils.CheckProductAvailability(req.ProductID, req.Quantity)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to check product availability"})
		return
	}

	if !available {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Product not available in requested quantity"})
		return
	}

	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	// Get or create user's cart
	var cart models.Cart
	if err := config.DB.Where("user_id = ?", userID).First(&cart).Error; err != nil {
		// Create a new cart if one doesn't exist
		cart = models.Cart{
			UserID: userID,
		}
		if err := config.DB.Create(&cart).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create cart"})
			return
		}
	}

	// Check if the product is already in the cart
	var existingItem models.CartItem
	err = config.DB.Where("cart_id = ? AND product_id = ?", cart.ID, req.ProductID).First(&existingItem).Error

	var cartItem models.CartItem

	if err == nil {
		// Item already exists, update the quantity
		existingItem.Quantity += req.Quantity
		if err := config.DB.Save(&existingItem).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update cart item"})
			return
		}
		cartItem = existingItem
	} else {
		// Item doesn't exist, create a new one
		var product models.Product
		if err := config.DB.First(&product, req.ProductID).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Product not found"})
			return
		}

		cartItem = models.CartItem{
			CartID:    cart.ID,
			ProductID: req.ProductID,
			Quantity:  req.Quantity,
			Weight:    product.Weight * float64(req.Quantity),
			Price:     product.Price * float64(req.Quantity),
		}

		if err := config.DB.Create(&cartItem).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add item to cart"})
			return
		}
	}

	// Preload product for the response
	config.DB.Preload("Product").First(&cartItem, cartItem.ID)

	// Update cart total
	var items []models.CartItem
	config.DB.Where("cart_id = ?", cart.ID).Find(&items)

	var total float64
	for _, item := range items {
		total += item.Price
	}

	cart.Total = total
	config.DB.Save(&cart)

	c.JSON(http.StatusOK, gin.H{"cart_item": cartItem, "cart": cart})
}

// RemoveFromCart godoc
// @Summary Remove item from cart
// @Description Remove a product from the user's shopping cart
// @Tags cart
// @Accept json
// @Produce json
// @Param item body struct{ProductID uint `json:"product_id"`} true "Cart item to remove"
// @Success 200 {object} models.Cart
// @Router /cart/remove [post]
func (h *CartHandler) RemoveFromCart(c *gin.Context) {
	var req struct {
		ProductID uint `json:"product_id"`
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
	if err := config.DB.Where("user_id = ?", userID).First(&cart).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Cart not found"})
		return
	}

	// Remove the item from cart
	if err := config.DB.Where("cart_id = ? AND product_id = ?", cart.ID, req.ProductID).Delete(&models.CartItem{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to remove item from cart"})
		return
	}

	// Update cart total
	var items []models.CartItem
	config.DB.Where("cart_id = ?", cart.ID).Find(&items)

	var total float64
	for _, item := range items {
		total += item.Price
	}

	cart.Total = total
	config.DB.Save(&cart)

	c.JSON(http.StatusOK, cart)
}

// UpdateCartItem godoc
// @Summary Update cart item quantity
// @Description Update the quantity of a product in the user's shopping cart
// @Tags cart
// @Accept json
// @Produce json
// @Param item body struct{ProductID uint `json:"product_id"`; Quantity int `json:"quantity"`} true "Updated cart item"
// @Success 200 {object} models.Cart
// @Router /cart/update [post]
func (h *CartHandler) UpdateCartItem(c *gin.Context) {
	var req struct {
		ProductID uint `json:"product_id"`
		Quantity  int  `json:"quantity"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Quantity <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Quantity must be greater than 0"})
		return
	}

	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	// Get user's cart
	var cart models.Cart
	if err := config.DB.Where("user_id = ?", userID).First(&cart).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Cart not found"})
		return
	}

	// Check product availability
	available, err := utils.CheckProductAvailability(req.ProductID, req.Quantity)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to check product availability"})
		return
	}

	if !available {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Product not available in requested quantity"})
		return
	}

	// Update the cart item
	var cartItem models.CartItem
	if err := config.DB.Where("cart_id = ? AND product_id = ?", cart.ID, req.ProductID).First(&cartItem).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Item not found in cart"})
		return
	}

	cartItem.Quantity = req.Quantity

	// Get product to recalculate price
	var product models.Product
	if err := config.DB.First(&product, req.ProductID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Product not found"})
		return
	}

	cartItem.Weight = product.Weight * float64(req.Quantity)
	cartItem.Price = product.Price * float64(req.Quantity)

	if err := config.DB.Save(&cartItem).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update cart item"})
		return
	}

	// Update cart total
	var items []models.CartItem
	config.DB.Where("cart_id = ?", cart.ID).Find(&items)

	var total float64
	for _, item := range items {
		total += item.Price
	}

	cart.Total = total
	config.DB.Save(&cart)

	c.JSON(http.StatusOK, cart)
}

// ClearCart godoc
// @Summary Clear user's cart
// @Description Remove all items from the user's shopping cart
// @Tags cart
// @Accept json
// @Produce json
// @Success 204 {object} nil
// @Router /cart/clear [delete]
func (h *CartHandler) ClearCart(c *gin.Context) {
	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	// Get user's cart
	var cart models.Cart
	if err := config.DB.Where("user_id = ?", userID).First(&cart).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Cart not found"})
		return
	}

	// Delete all items in the cart
	if err := config.DB.Where("cart_id = ?", cart.ID).Delete(&models.CartItem{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to clear cart"})
		return
	}

	// Reset cart total
	cart.Total = 0
	config.DB.Save(&cart)

	c.JSON(http.StatusNoContent, nil)
}

// GetCartItemCount godoc
// @Summary Get cart item count
// @Description Get the total number of items in the user's cart
// @Tags cart
// @Accept json
// @Produce json
// @Success 200 {object} map[string]int
// @Router /cart/count [get]
func (h *CartHandler) GetCartItemCount(c *gin.Context) {
	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session

	var count int64
	config.DB.Model(&models.CartItem{}).
		Joins("JOIN carts ON cart_items.cart_id = carts.id").
		Where("carts.user_id = ?", userID).
		Count(&count)

	c.JSON(http.StatusOK, gin.H{"count": int(count)})
}