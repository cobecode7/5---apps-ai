# GoldCommerce Inventory Management System

This document outlines the inventory management system for gold and jewelry products in the GoldCommerce platform, with special consideration for weight and carat tracking.

## Overview

The inventory management system tracks gold products with specific attributes:
- Individual product weight (in grams)
- Gold purity (carat rating - 24k, 22k, 18k, etc.)
- Total available quantity
- Reserved stock for pending orders
- Real-time stock updates

## Key Features

### Weight-Based Inventory
- Track exact weight of each gold item in grams
- Calculate total gold weight in inventory by carat
- Monitor pure gold content in stock

### Carat Tracking
- Inventory organized by gold carat (24k, 22k, 18k, etc.)
- Purity calculations for inventory value assessment
- Quality control based on carat specifications

### Real-Time Updates
- Stock quantities adjusted immediately during purchase
- Reservation of stock for pending orders
- Instant availability checks

## Inventory Models

### Product Inventory Record
Each product in the system has:
- Fixed weight (for single units)
- Carat rating
- Available quantity
- Reserved quantity (from pending orders)
- Total weight value in stock

### Physical Inventory Tracking
- Batch tracking for incoming shipments
- Weight verification upon receipt
- Quality checks and carat verification

## Stock Management Process

### 1. Product Creation
When adding a new product:
1. Specify weight per unit (in grams)
2. Set carat rating
3. Enter initial quantity
4. System calculates total gold weight in inventory

### 2. Stock Reservation
When a customer places an order:
1. Stock is reserved immediately
2. Available quantity decreases
3. Reserved quantity increases
4. If stock becomes unavailable, other orders are notified

### 3. Stock Updates
- Successful payment: Reserved stock becomes sold stock
- Order cancellation: Reserved stock returns to available stock
- Returns: Product returns to available stock

### 4. Inventory Replenishment
- Add new stock with weight and carat verification
- Update product quantities
- System recalculates total gold weight in inventory

## Inventory Reports

### Weight-Based Reports
- Total gold weight by carat
- Inventory value by purity
- Weight trends over time

### Reorder Alerts
- Low stock notifications
- Automatic reorder recommendations
- Weight thresholds for different products

## Implementation in Go

The inventory management is implemented as a utility in the Go backend:

```go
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
```

## Inventory Control Procedures

### Receiving New Inventory
1. Verify weight of each item
2. Confirm carat rating
3. Update system with new quantities
4. Generate batch report

### Quality Control
- Regular verification of carat ratings
- Weight accuracy checks
- Documentation of any discrepancies

### Handling Damaged Items
- Process for damaged/defective gold items
- Weight adjustments for damaged inventory
- Quality control for returned items

## Special Considerations

### High-Value Items
- Enhanced security for items above 50,000 SAR
- Special handling procedures
- Detailed tracking and documentation

### Bulk Orders
- Reservation of stock before payment confirmation
- Temporary holds on inventory
- Communication with customers about stock availability

### Seasonal Fluctuations
- Inventory adjustments for peak seasons (Eid, wedding seasons)
- Predictive ordering based on historical data
- Special inventory for custom orders

## Integration with Other Systems

### Order Management
- Automatic stock reservation upon order placement
- Order fulfillment status updates
- Backorder management

### Financial System
- Inventory value calculations
- Cost of goods sold tracking
- Asset valuation based on gold prices

### Customer Communication
- Inventory availability notifications
- Out-of-stock alerts
- Expected restock dates

## Security and Compliance

### Tracking Requirements
- Complete audit trail for all inventory movements
- Compliance with local precious metals regulations
- Documentation for insurance purposes

### Access Controls
- Role-based access to inventory functions
- Logging of all inventory changes
- Regular reconciliation procedures

## Monitoring and Alerts

### Key Metrics
- Days of supply by product category
- Inventory turnover rates
- Weight accuracy of inventory records

### Alert Systems
- Low stock notifications
- Discrepancy alerts
- Unusual inventory movements