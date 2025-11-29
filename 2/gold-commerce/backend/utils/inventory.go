package utils

import (
	"errors"
	"gold-commerce/config"
	"gold-commerce/models"
)

// UpdateProductStock updates the stock quantity for a product
func UpdateProductStock(productID uint, quantityChange int) error {
	var product models.Product
	
	// Find the product
	if err := config.DB.First(&product, productID).Error; err != nil {
		return err
	}
	
	newStock := product.Stock + quantityChange
	
	// Ensure stock doesn't go below zero
	if newStock < 0 {
		return errors.New("insufficient stock")
	}
	
	// Update the stock
	product.Stock = newStock
	return config.DB.Save(&product).Error
}

// CheckProductAvailability checks if a product is available in required quantity
func CheckProductAvailability(productID uint, requiredQuantity int) (bool, error) {
	var product models.Product
	
	// Find the product
	if err := config.DB.First(&product, productID).Error; err != nil {
		return false, err
	}
	
	return product.Stock >= requiredQuantity && product.IsActive, nil
}

// ReserveStock reserves stock for an order (reduce available stock)
func ReserveStock(productID uint, quantity int) error {
	return UpdateProductStock(productID, -quantity)
}

// ReleaseStock releases stock back to inventory (when order is cancelled)
func ReleaseStock(productID uint, quantity int) error {
	return UpdateProductStock(productID, quantity)
}