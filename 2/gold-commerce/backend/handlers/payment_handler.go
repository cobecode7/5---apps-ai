package handlers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gold-commerce/config"
	"gold-commerce/models"
)

type PaymentHandler struct{}

func NewPaymentHandler() *PaymentHandler {
	return &PaymentHandler{}
}

// ProcessPayment godoc
// @Summary Process a payment
// @Description Process a payment for an order
// @Tags payments
// @Accept json
// @Produce json
// @Param payment body struct{OrderID string `json:"order_id"`; Amount float64 `json:"amount"`; Method string `json:"method"`} true "Payment details"
// @Success 200 {object} map[string]string
// @Router /payments/process [post]
func (h *PaymentHandler) ProcessPayment(c *gin.Context) {
	var req struct {
		OrderID string  `json:"order_id"`
		Amount  float64 `json:"amount"`
		Method  string  `json:"method"` // mada, sadad, other
	}
	
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	// For demo purposes, we'll validate the order exists
	var order models.Order
	if err := config.DB.First(&order, req.OrderID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}
	
	// In a real implementation, we would integrate with payment gateway
	// For now, we'll simulate a successful payment
	
	// Update order payment status
	order.PaymentStatus = "paid"
	order.PaymentMethod = req.Method
	if err := config.DB.Save(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order payment status"})
		return
	}
	
	c.JSON(http.StatusOK, gin.H{
		"status":     "success",
		"message":    "Payment processed successfully",
		"order_id":   order.ID,
		"payment_id": "demo_payment_" + req.OrderID,
	})
}

// ProcessMadaPayment godoc
// @Summary Process Mada payment
// @Description Process a payment using Mada card
// @Tags payments
// @Accept json
// @Produce json
// @Param payment body struct{OrderID string `json:"order_id"`; CardNumber string `json:"card_number"`; ExpiryMonth int `json:"expiry_month"`; ExpiryYear int `json:"expiry_year"`; CVV string `json:"cvv"`; Amount float64 `json:"amount"`} true "Mada payment details"
// @Success 200 {object} map[string]string
// @Router /payments/mada [post]
func (h *PaymentHandler) ProcessMadaPayment(c *gin.Context) {
	var req struct {
		OrderID     string  `json:"order_id"`
		CardNumber  string  `json:"card_number"`
		ExpiryMonth int     `json:"expiry_month"`
		ExpiryYear  int     `json:"expiry_year"`
		CVV         string  `json:"cvv"`
		Amount      float64 `json:"amount"`
	}
	
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	// For demo purposes, we'll validate the order exists
	var order models.Order
	if err := config.DB.First(&order, req.OrderID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}
	
	// In a real implementation, we would call the Mada payment gateway API
	// For now, we'll simulate a successful payment
	
	// Validate card information (simplified for demo)
	if len(req.CardNumber) != 16 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid card number"})
		return
	}
	
	if req.ExpiryMonth < 1 || req.ExpiryMonth > 12 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid expiry month"})
		return
	}
	
	// Update order payment status
	order.PaymentStatus = "paid"
	order.PaymentMethod = "mada"
	if err := config.DB.Save(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order payment status"})
		return
	}
	
	c.JSON(http.StatusOK, gin.H{
		"status":     "success",
		"message":    "Mada payment processed successfully",
		"order_id":   order.ID,
		"payment_id": "mada_payment_" + req.OrderID,
	})
}

// ProcessSadadPayment godoc
// @Summary Process Sadad payment
// @Description Process a payment using Sadad service
// @Tags payments
// @Accept json
// @Produce json
// @Param payment body struct{OrderID string `json:"order_id"`; InvoiceID string `json:"invoice_id"`; Amount float64 `json:"amount"`} true "Sadad payment details"
// @Success 200 {object} map[string]string
// @Router /payments/sadad [post]
func (h *PaymentHandler) ProcessSadadPayment(c *gin.Context) {
	var req struct {
		OrderID   string  `json:"order_id"`
		InvoiceID string  `json:"invoice_id"`
		Amount    float64 `json:"amount"`
	}
	
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	// For demo purposes, we'll validate the order exists
	var order models.Order
	if err := config.DB.First(&order, req.OrderID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}
	
	// In a real implementation, we would call the Sadad payment gateway API
	// For now, we'll simulate a successful payment
	
	// Update order payment status
	order.PaymentStatus = "paid"
	order.PaymentMethod = "sadad"
	if err := config.DB.Save(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order payment status"})
		return
	}
	
	c.JSON(http.StatusOK, gin.H{
		"status":     "success",
		"message":    "Sadad payment processed successfully",
		"order_id":   order.ID,
		"payment_id": "sadad_payment_" + req.OrderID,
	})
}

// GetPaymentStatus godoc
// @Summary Get payment status
// @Description Get the status of a payment
// @Tags payments
// @Accept json
// @Produce json
// @Param id path string true "Payment ID"
// @Success 200 {object} map[string]string
// @Router /payments/status/{id} [get]
func (h *PaymentHandler) GetPaymentStatus(c *gin.Context) {
	id := c.Param("id")
	
	// In a real implementation, we would look up the payment status from payment gateway
	// For now, we'll return a demo response
	
	// Find the order associated with this payment
	var order models.Order
	if err := config.DB.Where("order_number = ? OR id = ?", id, id).First(&order).Error; err != nil {
		// If it doesn't match an order number, try to parse as an integer
		orderID, parseErr := strconv.ParseUint(id, 10, 32)
		if parseErr != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Payment not found"})
			return
		}
		
		if err := config.DB.First(&order, uint(orderID)).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Payment not found"})
			return
		}
	}
	
	c.JSON(http.StatusOK, gin.H{
		"payment_id":   id,
		"status":       order.PaymentStatus,
		"order_id":     order.ID,
		"order_status": order.Status,
		"amount":       order.Total,
	})
}