package services

import (
	"errors"
	"math"
	"time"
	"carpartscommerce/db"
	"carpartscommerce/models"

	"gorm.io/gorm"
)

// PricingEngine handles price calculations and management
type PricingEngine struct{}

// CalculateFinalPrice calculates the final price for a product based on the parameters
func (pe *PricingEngine) CalculateFinalPrice(basePrice, markupPercent, discountPercent, vatPercent, shipping float64, qty int) float64 {
	// base with markup
	price := basePrice * (1 + markupPercent/100.0)
	// apply discount
	price = price * (1 - discountPercent/100.0)
	// multiply qty
	subtotal := price * float64(qty)
	// apply VAT and add shipping
	total := subtotal*(1 + vatPercent/100.0) + shipping
	// round to 2 decimal places
	return math.Round(total*100.0) / 100.0
}

// CalculateProductPrice calculates the current price for a specific product
func (pe *PricingEngine) CalculateProductPrice(productID uint, qty int) (*CalculatedPrice, error) {
	// Get the current active price for the product
	price, err := pe.GetCurrentActivePrice(productID)
	if err != nil {
		return nil, err
	}
	
	// Get product details to apply additional pricing rules
	var product models.Product
	err = db.DB.Where("id = ?", productID).First(&product).Error
	if err != nil {
		return nil, err
	}
	
	// Apply base calculation
	calculatedPrice := pe.CalculateFinalPrice(
		price.BasePrice,
		price.MarkupPercent,
		price.DiscountPercent,
		15.0,  // Assuming VAT is 15% in KSA
		0.0,   // Shipping will be calculated separately
		qty,
	)
	
	return &CalculatedPrice{
		ProductID:       productID,
		BasePrice:       price.BasePrice,
		MarkupPercent:   price.MarkupPercent,
		DiscountPercent: price.DiscountPercent,
		VATPercent:      15.0,
		Quantity:        qty,
		Subtotal:        calculatedPrice,
		FinalPrice:      calculatedPrice,
		Currency:        price.Currency,
		PriceID:         price.ID,
	}, nil
}

// GetCurrentActivePrice gets the currently active price for a product
func (pe *PricingEngine) GetCurrentActivePrice(productID uint) (*models.Price, error) {
	var price models.Price
	now := time.Now()
	err := db.DB.Where("product_id = ? AND effective_from <= ? AND (effective_to IS NULL OR effective_to >= ?)", 
		productID, now, now).Last(&price).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("no active price found for product")
		}
		return nil, err
	}
	return &price, nil
}

// UpdatePrice creates a new price record, deactivating the previous one if needed
func (pe *PricingEngine) UpdatePrice(productID uint, newPrice models.Price) error {
	return db.DB.Transaction(func(tx *gorm.DB) error {
		// Get current active price and update its effective_to to end now
		var currentPrice models.Price
		now := time.Now()
		
		// Find the current active price (the one with no effective_to or with future effective_to)
		err := tx.Where("product_id = ? AND effective_from <= ? AND (effective_to IS NULL OR effective_to >= ?)", 
			productID, now, now).Last(&currentPrice).Error
		
		if err == nil {
			// Update the effective_to of the current price to end just before the new price takes effect
			currentPrice.EffectiveTo = &now
			if err := tx.Save(&currentPrice).Error; err != nil {
				return err
			}
		} else if !errors.Is(err, gorm.ErrRecordNotFound) {
			return err
		}
		
		// Create the new price record
		newPrice.ProductID = productID
		newPrice.EffectiveFrom = now
		newPrice.EffectiveTo = nil // Will be set when a newer price is created
		
		return tx.Create(&newPrice).Error
	})
}

// ApplyBulkPricing applies markup or discount to multiple products
func (pe *PricingEngine) ApplyBulkPricing(productIDs []uint, markupChange, discountChange float64) error {
	return db.DB.Transaction(func(tx *gorm.DB) error {
		for _, productID := range productIDs {
			// Get current active price
			var currentPrice models.Price
			now := time.Now()
			
			err := tx.Where("product_id = ? AND effective_from <= ? AND (effective_to IS NULL OR effective_to >= ?)", 
				productID, now, now).Last(&currentPrice).Error
			
			if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
				return err
			}
			
			// If no current price exists, we can't apply bulk pricing
			if errors.Is(err, gorm.ErrRecordNotFound) {
				continue
			}
			
			// Set effective_to for the current price
			currentPrice.EffectiveTo = &now
			if err := tx.Save(&currentPrice).Error; err != nil {
				return err
			}
			
			// Create a new price with adjusted values
			newPrice := models.Price{
				ProductID:       productID,
				Currency:        currentPrice.Currency,
				BasePrice:       currentPrice.BasePrice,
				MarkupPercent:   currentPrice.MarkupPercent + markupChange,
				DiscountPercent: currentPrice.DiscountPercent + discountChange,
				EffectiveFrom:   now,
				EffectiveTo:     nil, // Will be set when next price update happens
				CreatedBy:       currentPrice.CreatedBy, // Should be updated with actual user ID
			}
			
			if err := tx.Create(&newPrice).Error; err != nil {
				return err
			}
		}
		return nil
	})
}

// CalculateOrderTotal calculates the total price for an entire order
func (pe *PricingEngine) CalculateOrderTotal(order *models.Order) (float64, error) {
	total := 0.0
	
	for _, item := range order.OrderItems {
		itemPrice, err := pe.CalculateProductPrice(item.ProductID, item.Quantity)
		if err != nil {
			return 0, err
		}
		total += itemPrice.FinalPrice
	}
	
	// Add shipping cost if applicable
	// For now, returning just the product total, shipping would be added separately
	
	return total, nil
}

// CalculatedPrice represents the result of a price calculation
type CalculatedPrice struct {
	ProductID       uint
	BasePrice       float64
	MarkupPercent   float64
	DiscountPercent float64
	VATPercent      float64
	Shipping        float64
	Quantity        int
	Subtotal        float64
	FinalPrice      float64
	Currency        string
	PriceID         uint
}