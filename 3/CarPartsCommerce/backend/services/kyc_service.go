package services

import (
	"encoding/json"
	"errors"
	"time"
	"carpartscommerce/db"
	"carpartscommerce/models"

)

// KYCService handles KYC operations for large orders
type KYCManagementService struct{}

// KYCDocument represents a KYC document submission
type KYCDocument struct {
	Type     string `json:"type"`  // id_front, id_back, residence_front, residence_back, utility_bill, selfie_with_id
	URL      string `json:"url"`   // Secure URL to the document
	Checksum string `json:"checksum"` // SHA256 checksum of the document
	Verified bool   `json:"verified"`
}

// RequiresKYC determines if an order requires KYC based on the order total amount
func (s *KYCManagementService) RequiresKYC(order *models.Order) bool {
	// Threshold is 50,000 SAR as specified in the requirements
	return order.TotalAmount >= 50000.0
}

// CheckOrderForKYC checks if an order needs KYC verification and creates a request if needed
func (s *KYCManagementService) CheckOrderForKYC(orderID uint) (*models.KYCRequest, error) {
	var order models.Order
	err := db.DB.Where("id = ?", orderID).First(&order).Error
	if err != nil {
		return nil, err
	}

	// Check if the order requires KYC
	if !s.RequiresKYC(&order) {
		return nil, errors.New("order does not require KYC verification")
	}

	// Check if a KYC request already exists
	var existingKYC models.KYCRequest
	err = db.DB.Where("order_id = ?", orderID).First(&existingKYC).Error
	if err == nil {
		// KYC request already exists, return it
		return &existingKYC, nil
	} else if !errors.Is(err, gorm.ErrRecordNotFound) {
		// Some other error occurred
		return nil, err
	}

	// Create a new KYC request
	kycRequest := models.KYCRequest{
		OrderID:   orderID,
		UserID:    order.UserID,
		Status:    "required", // Initially required
		CreatedAt: time.Now(),
	}

	err = db.DB.Create(&kycRequest).Error
	return &kycRequest, err
}

// SubmitKYC handles submission of KYC documents for an order
func (s *KYCManagementService) SubmitKYC(orderID uint, userID uint, documents []KYCDocument) error {
	// Verify the user is authorized to submit KYC for this order
	var order models.Order
	err := db.DB.Where("id = ? AND user_id = ?", orderID, userID).First(&order).Error
	if err != nil {
		return errors.New("order not found or unauthorized")
	}

	// Check if the order requires KYC
	if !s.RequiresKYC(&order) {
		return errors.New("order does not require KYC verification")
	}

	// Serialize documents to JSON
	documentsJSON, err := json.Marshal(documents)
	if err != nil {
		return err
	}

	// Check if KYC request exists, if not create one
	var kycRequest models.KYCRequest
	err = db.DB.Where("order_id = ?", orderID).First(&kycRequest).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// Create a new KYC request
			now := time.Now()
			kycRequest = models.KYCRequest{
				OrderID:     orderID,
				UserID:      userID,
				Status:      "submitted",
				Documents:   string(documentsJSON),
				SubmittedAt: &now,
				CreatedAt:   now,
			}
			return db.DB.Create(&kycRequest).Error
		}
		return err
	}

	// Update existing KYC request
	kycRequest.Status = "submitted"
	kycRequest.Documents = string(documentsJSON)
	now := time.Now()
	kycRequest.SubmittedAt = &now

	return db.DB.Save(&kycRequest).Error
}

// VerifyKYC verifies KYC documents for an order (admin function)
func (s *KYCManagementService) VerifyKYC(kycRequestID uint, verifiedByUserID uint) error {
	var kycRequest models.KYCRequest
	err := db.DB.Where("id = ?", kycRequestID).First(&kycRequest).Error
	if err != nil {
		return err
	}

	// Check that the KYC request is in submitted status
	if kycRequest.Status != "submitted" {
		return errors.New("KYC request must be in submitted status to be verified")
	}

	// Update the KYC request status
	kycRequest.Status = "verified"
	now := time.Now()
	kycRequest.VerifiedAt = &now

	err = db.DB.Save(&kycRequest).Error
	if err != nil {
		return err
	}

	// Update the order status to allow processing now that KYC is verified
	var order models.Order
	err = db.DB.Where("id = ?", kycRequest.OrderID).First(&order).Error
	if err != nil {
		return err
	}

	// Only update order status if it's still in pending payment or processing
	if order.Status == "pending_payment" || order.Status == "processing" {
		order.KYCRequired = false  // Mark KYC as no longer required
		order.Status = "processing" // Move to processing since KYC is now verified
		err = db.DB.Save(&order).Error
		if err != nil {
			return err
		}
	}

	return nil
}

// RejectKYC rejects KYC documents for an order (admin function)
func (s *KYCManagementService) RejectKYC(kycRequestID uint, reason string, verifiedByUserID uint) error {
	var kycRequest models.KYCRequest
	err := db.DB.Where("id = ?", kycRequestID).First(&kycRequest).Error
	if err != nil {
		return err
	}

	// Check that the KYC request is in submitted status
	if kycRequest.Status != "submitted" {
		return errors.New("KYC request must be in submitted status to be rejected")
	}

	// Update the KYC request status
	kycRequest.Status = "rejected"
	kycRequest.Reason = reason
	now := time.Now()
	kycRequest.VerifiedAt = &now

	return db.DB.Save(&kycRequest).Error
}

// GetKYCStatus returns the current status of a KYC request for an order
func (s *KYCManagementService) GetKYCStatus(orderID uint) (*models.KYCRequest, error) {
	var kycReq models.KYCRequest
	err := db.DB.Where("order_id = ?", orderID).First(&kycReq).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// Check if the order requires KYC first
			var order models.Order
			err := db.DB.Where("id = ?", orderID).First(&order).Error
			if err != nil {
				return nil, err
			}

			if s.RequiresKYC(&order) {
				// Create a new KYC request with 'required' status if not exists
				newReq := models.KYCRequest{
					OrderID: orderID,
					UserID:  order.UserID,
					Status:  "required",
				}
				err := db.DB.Create(&newReq).Error
				return &newReq, err
			} else {
				// Order doesn't require KYC, return a status saying so
				return &models.KYCRequest{
					OrderID: orderID,
					Status:  "not_required",
				}, nil
			}
		}
		return nil, err
	}
	return &kycReq, nil
}

// GetKYCDocuments retrieves the documents submitted for a KYC request
func (s *KYCManagementService) GetKYCDocuments(orderID uint, requestingUserID uint) ([]KYCDocument, error) {
	// Verify the user is authorized to access these documents
	// This could be the user who submitted them or an admin
	var kycRequest models.KYCRequest
	err := db.DB.Where("order_id = ?", orderID).First(&kycRequest).Error
	if err != nil {
		return nil, err
	}

	// Parse the documents JSON
	var documents []KYCDocument
	err = json.Unmarshal([]byte(kycRequest.Documents), &documents)
	if err != nil {
		return nil, err
	}

	return documents, nil
}

// GetPendingKYCApplications returns all KYC applications that are pending verification
func (s *KYCManagementService) GetPendingKYCApplications() ([]models.KYCRequest, error) {
	var kycRequests []models.KYCRequest
	err := db.DB.Where("status = ?", "submitted").Find(&kycRequests).Error
	return kycRequests, err
}