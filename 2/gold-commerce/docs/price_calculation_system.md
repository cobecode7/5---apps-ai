# GoldCommerce Automatic Price Calculation System

This document outlines the automatic price calculation system for gold and jewelry products in the GoldCommerce platform.

## Overview

The price calculation system automatically determines the price of gold products based on several factors:
- Weight of the item (in grams)
- Gold purity (carat)
- Market price of gold per gram
- Additional premiums for craftsmanship and design

## Price Calculation Formula

### Basic Formula
```
Final Price = (Pure Gold Weight * Market Price per Gram) * (1 + Premium Rate)
```

Where:
- Pure Gold Weight = (Total Weight * Carat) / 24
- Market Price per Gram = Current market price of gold per gram
- Premium Rate = Additional percentage based on craftsmanship, brand, etc.

### Detailed Breakdown
1. **Pure Gold Weight**: Determines the actual gold content in the item
   - Formula: (Total Weight in grams * Carat) / 24
   - Example: For a 10g item at 22k = (10 * 22) / 24 = 9.17g of pure gold

2. **Base Value**: Value of the pure gold content
   - Formula: Pure Gold Weight * Market Price per Gram
   - Example: 9.17g * 200 SAR/g = 1,834 SAR

3. **Premium**: Additional value for craftsmanship and design
   - Variable rate depending on product type
   - Typical range: 10% - 25%
   - Example: 15% premium on 1,834 SAR = 275.1 SAR

4. **Final Price**: Total calculated price
   - Formula: Base Value * (1 + Premium Rate)
   - Example: 1,834 * 1.15 = 2,109.1 SAR

## Premium Categories

Different types of gold items have different premium rates:

### Jewelry Items
- Rings: 15% premium
- Necklaces: 18% premium
- Bracelets: 16% premium
- Earrings: 14% premium
- Other: 15% premium

### Special Categories
- Designer Collection: 25% premium
- Vintage Items: 20% premium
- Certified Items: 12% premium

## Dynamic Market Price Integration

The system integrates with real-time gold price feeds to ensure accurate pricing:

```
Market Price per Gram = Base Gold Price + Market Premium
```

Market premium accounts for:
- Supply and demand fluctuations
- International market changes
- Local taxes and fees

## Calculation Process

### 1. Product Creation
When a new product is created:
1. Admin enters weight, carat, and base price
2. System calculates final price using current market rate
3. Price is stored and applied to product

### 2. Price Updates
The system can update prices automatically based on market changes:
1. Scheduled updates (e.g., daily)
2. Threshold-based updates (e.g., when market price changes more than 2%)
3. Manual updates by admin

### 3. Cart and Order Calculations
For cart and order totals:
- Individual item prices remain fixed once added to cart
- Total reflects the sum of all item prices
- Tax calculations applied separately if applicable

## Example Calculations

### Example 1: Standard Gold Ring
- Weight: 6.5g
- Carat: 22k
- Market Price: 210 SAR per gram
- Premium: 15% (for rings)

```
Pure Gold Weight = (6.5 * 22) / 24 = 5.96g
Base Value = 5.96g * 210 SAR/g = 1,251.6 SAR
Premium = 1,251.6 * 0.15 = 187.74 SAR
Final Price = 1,251.6 + 187.74 = 1,439.34 SAR
```

### Example 2: High-Carat Necklace
- Weight: 15.2g
- Carat: 24k (pure gold)
- Market Price: 210 SAR per gram
- Premium: 18% (for necklaces)

```
Pure Gold Weight = (15.2 * 24) / 24 = 15.2g
Base Value = 15.2g * 210 SAR/g = 3,192 SAR
Premium = 3,192 * 0.18 = 574.56 SAR
Final Price = 3,192 + 574.56 = 3,766.56 SAR
```

## System Implementation

### Go Implementation
The price calculation logic is implemented in the Go backend as a utility function:

```go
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
```

### Frontend Integration
The frontend can display pricing information with:
- Base gold value calculation
- Premium breakdown
- Total price
- Price per gram for comparison

## Configuration Options

### Admin Controls
Admins can configure:
- Premium rates for different product types
- Market price update frequency
- Price rounding rules
- Discount thresholds

### Market Integration
- API endpoints for market price feeds
- Backup pricing sources
- Manual override capabilities

## Special Considerations

### High-Value Items
For items exceeding 50,000 SAR:
- Additional verification required
- Possible negotiation options
- Special handling procedures

### Promotional Pricing
- Special discounts during holidays
- Bulk purchase discounts
- VIP customer pricing

### Tax Calculations
- VAT calculations where applicable
- Import duties for international products
- Shipping costs

## Error Handling

The system handles potential errors in price calculation:

1. **Invalid Input**
   - Negative weights or prices
   - Carat values outside 1-24 range
   - Missing market data

2. **Market Volatility**
   - Sudden price spikes
   - Data feed outages
   - Inconsistent pricing across sources

3. **Calculation Limits**
   - Maximum premium rates
   - Minimum product prices
   - Bulk order pricing

## API Integration

The price calculation system provides API endpoints for:
- Real-time price lookups
- Bulk price updates
- Historical price analysis
- Market trend reports