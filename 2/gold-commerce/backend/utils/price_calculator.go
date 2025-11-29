package utils

import (
	"errors"
	"math"
)

// CalculateGoldPrice calculates the price of gold based on weight, carat, and market price
func CalculateGoldPrice(weight float64, carat int, marketPricePerGram float64) (float64, error) {
	if weight <= 0 {
		return 0, errors.New("weight must be greater than 0")
	}
	
	if carat <= 0 || carat > 24 {
		return 0, errors.New("carat must be between 1 and 24")
	}
	
	if marketPricePerGram <= 0 {
		return 0, errors.New("market price per gram must be greater than 0")
	}

	// Calculate purity factor: carat / 24
	purity := float64(carat) / 24.0
	
	// Calculate pure gold weight
	pureGoldWeight := weight * purity
	
	// Calculate base price
	basePrice := pureGoldWeight * marketPricePerGram
	
	// Add premium based on product type and craftsmanship
	premiumRate := 0.15 // 15% premium for jewelry
	finalPrice := basePrice * (1 + premiumRate)
	
	// Round to 2 decimal places
	finalPrice = math.Round(finalPrice*100) / 100
	
	return finalPrice, nil
}

// CalculateTotalOrderPrice calculates the total price for an order
func CalculateTotalOrderPrice(items []OrderItem) (float64, error) {
	var total float64
	
	for _, item := range items {
		if item.Price <= 0 {
			return 0, errors.New("item price must be greater than 0")
		}
		
		if item.Quantity <= 0 {
			return 0, errors.New("item quantity must be greater than 0")
		}
		
		total += item.Price * float64(item.Quantity)
	}
	
	return total, nil
}

// ShouldRequireKYC determines if an order requires KYC verification based on amount
func ShouldRequireKYC(totalAmount float64) bool {
	// KYC required for orders exceeding 50,000 SAR
	const kycThreshold = 50000.0
	return totalAmount > kycThreshold
}