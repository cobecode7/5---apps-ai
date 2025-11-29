package handlers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gold-commerce/config"
	"gold-commerce/models"
)

type KYCHandler struct{}

func NewKYCHandler() *KYCHandler {
	return &KYCHandler{}
}

// GetKYCStatus godoc
// @Summary Get KYC status
// @Description Get the KYC verification status for a user
// @Tags kyc
// @Accept json
// @Produce json
// @Param id path int true "User ID"
// @Success 200 {object} models.KYCVerification
// @Router /kyc/{id} [get]
func (h *KYCHandler) GetKYCStatus(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}
	
	var kyc models.KYCVerification
	if err := config.DB.Preload("User").Where("user_id = ?", uint(id)).Last(&kyc).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "KYC information not found"})
		return
	}
	
	c.JSON(http.StatusOK, kyc)
}

// SubmitKYC godoc
// @Summary Submit KYC verification
// @Description Submit KYC documents for verification
// @Tags kyc
// @Accept json
// @Produce json
// @Param kyc body struct{IDNumber string `json:"id_number"`; IDType string `json:"id_type"`; IDImage string `json:"id_image"`; Selfie string `json:"selfie"`} true "KYC information"
// @Success 201 {object} models.KYCVerification
// @Router /kyc/verify [post]
func (h *KYCHandler) SubmitKYC(c *gin.Context) {
	var req struct {
		IDNumber string `json:"id_number"`
		IDType   string `json:"id_type"`   // national_id, passport
		IDImage  string `json:"id_image"`  // Path to ID image
		Selfie   string `json:"selfie"`    // Path to selfie image
	}
	
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	// For demo purposes, we'll use a static user ID
	// In real implementation, this should come from authentication
	userID := uint(1) // This should be from JWT or session
	
	// Check if user already has a pending KYC request
	var existingKYC models.KYCVerification
	if err := config.DB.Where("user_id = ? AND status = ?", userID, "pending").First(&existingKYC).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "KYC verification already pending"})
		return
	}
	
	// Verify user exists
	var user models.User
	if err := config.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}
	
	kyc := models.KYCVerification{
		UserID:   userID,
		IDNumber: req.IDNumber,
		IDType:   req.IDType,
		IDImage:  req.IDImage,
		Selfie:   req.Selfie,
		Status:   "pending",
	}
	
	if err := config.DB.Create(&kyc).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to submit KYC verification"})
		return
	}
	
	// Update user's KYC status
	user.KYCStatus = "pending"
	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user KYC status"})
		return
	}
	
	c.JSON(http.StatusCreated, kyc)
}

// UpdateKYCStatus godoc
// @Summary Update KYC status
// @Description Update the status of a KYC verification (admin only)
// @Tags kyc
// @Accept json
// @Produce json
// @Param id path int true "KYC ID"
// @Param status body struct{Status string `json:"status"`; Notes string `json:"notes,omitempty"`} true "Updated status"
// @Success 200 {object} models.KYCVerification
// @Router /kyc/verify/{id} [put]
func (h *KYCHandler) UpdateKYCStatus(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid KYC ID"})
		return
	}
	
	var req struct {
		Status string `json:"status"` // approved, rejected
		Notes  string `json:"notes,omitempty"`
	}
	
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	var kyc models.KYCVerification
	if err := config.DB.First(&kyc, uint(id)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "KYC verification not found"})
		return
	}
	
	// Update KYC status
	kyc.Status = req.Status
	kyc.Notes = req.Notes
	
	if err := config.DB.Save(&kyc).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update KYC status"})
		return
	}
	
	// Update user's KYC status
	var user models.User
	if err := config.DB.First(&user, kyc.UserID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}
	
	user.KYCStatus = req.Status
	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user KYC status"})
		return
	}
	
	c.JSON(http.StatusOK, kyc)
}

// IsKYCRequiredForOrder godoc
// @Summary Check if KYC is required for order
// @Description Check if an order requires KYC verification
// @Tags kyc
// @Accept json
// @Produce json
// @Param orderID path int true "Order ID"
// @Success 200 {object} map[string]bool
// @Router /kyc/required/{orderID} [get]
func (h *KYCHandler) IsKYCRequiredForOrder(c *gin.Context) {
	orderID, err := strconv.ParseUint(c.Param("orderID"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid order ID"})
		return
	}
	
	var order models.Order
	if err := config.DB.First(&order, uint(orderID)).Error; err != nil {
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
	
	// Check if KYC is required based on order total
	isRequired := order.Total > 50000.0 // 50,000 SAR threshold
	
	c.JSON(http.StatusOK, gin.H{
		"kyc_required": isRequired,
		"kyc_verified": order.KYCVerified,
		"order_total":  order.Total,
	})
}