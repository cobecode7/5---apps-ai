package services

import (
	"errors"
	"time"
	"carpartscommerce/db"
	"carpartscommerce/models"
	"github.com/go-redis/redis/v8"
	"gorm.io/gorm"
)

// UserService handles user-related operations
type UserService struct{}

func (s *UserService) GetUserByEmail(email string) (*models.User, error) {
	var user models.User
	err := db.DB.Where("email = ?", email).First(&user).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("user not found")
		}
		return nil, err
	}
	return &user, nil
}

func (s *UserService) CreateUser(user *models.User) error {
	return db.DB.Create(user).Error
}

// ProductService handles product-related operations
type ProductService struct{}

func (s *ProductService) GetProductByID(id uint) (*models.Product, error) {
	var product models.Product
	err := db.DB.Preload("Category").Preload("ProductStock").First(&product, id).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("product not found")
		}
		return nil, err
	}
	return &product, nil
}

func (s *ProductService) GetProducts(limit, offset int, categoryID *uint) ([]models.Product, error) {
	var products []models.Product
	query := db.DB.Preload("Category").Preload("ProductStock")
	
	if categoryID != nil {
		query = query.Where("category_id = ?", *categoryID)
	}
	
	err := query.Limit(limit).Offset(offset).Find(&products).Error
	return products, err
}

func (s *ProductService) CreateProduct(product *models.Product) error {
	return db.DB.Create(product).Error
}

func (s *ProductService) UpdateProduct(product *models.Product) error {
	return db.DB.Save(product).Error
}

func (s *ProductService) DeleteProduct(id uint) error {
	return db.DB.Delete(&models.Product{}, id).Error
}

// OrderService handles order-related operations
type OrderService struct{}

func (s *OrderService) CreateOrder(order *models.Order) error {
	return db.DB.Transaction(func(tx *gorm.DB) error {
		// Create the order
		if err := tx.Create(order).Error; err != nil {
			return err
		}

		// Update stock reservations if order is confirmed
		if order.Status == "pending_payment" {
			for _, item := range order.OrderItems {
				// Update stock reservation to link to this order
				var reservation models.StockReservation
				if err := tx.Where("product_id = ? AND status = 'active'", item.ProductID).
					First(&reservation).Error; err != nil {
					if errors.Is(err, gorm.ErrRecordNotFound) {
						// If no active reservation, just decrease stock directly
						// Get the warehouse ID from the product's stock
						var stocks []models.ProductStock
						if err := tx.Where("product_id = ?", item.ProductID).Find(&stocks).Error; err != nil {
							return err
						}
						if len(stocks) == 0 {
							return errors.New("no stock found for product")
						}
						// Use the first available warehouse (in production, you'd have a more sophisticated allocation)
						stock := stocks[0]
						if stock.Quantity < item.Quantity {
							return errors.New("insufficient stock")
						}
						stock.Quantity -= item.Quantity
						if err := tx.Save(&stock).Error; err != nil {
							return err
						}
					} else {
						return err
					}
				} else {
					// Update reservation to link to order and change status
					reservation.OrderID = &order.ID
					reservation.Status = "committed"
					if err := tx.Save(&reservation).Error; err != nil {
						return err
					}
				}
			}
		}

		return nil
	})
}

func (s *OrderService) GetOrderByID(id uint) (*models.Order, error) {
	var order models.Order
	err := db.DB.Preload("User").Preload("OrderItems").Preload("OrderItems.Product").Preload("OrderItems.Price").First(&order, id).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("order not found")
		}
		return nil, err
	}
	return &order, nil
}

func (s *OrderService) RequiresKYC(order *models.Order) bool {
	return order.TotalAmount >= 50000.0 // 50,000 SAR threshold
}

// PriceService handles pricing operations
type PriceService struct{}

func (s *PriceService) GetCurrentPrice(productID uint) (*models.Price, error) {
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

func (s *PriceService) CalculateFinalPrice(basePrice, markupPercent, discountPercent, vatPercent float64, qty int) float64 {
	// base with markup
	price := basePrice * (1 + markupPercent/100.0)
	// apply discount
	price = price * (1 - discountPercent/100.0)
	// multiply qty
	subtotal := price * float64(qty)
	// apply VAT
	total := subtotal * (1 + vatPercent/100.0)
	return total
}

// KYCService handles KYC operations
type KYCService struct{}

func (s *KYCService) GetKYCStatus(orderID uint) (*models.KYCRequest, error) {
	var kycReq models.KYCRequest
	err := db.DB.Where("order_id = ?", orderID).First(&kycReq).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// Create a new KYC request with 'required' status if not exists
			newReq := models.KYCRequest{
				OrderID: orderID,
				Status:  "required",
			}
			err := db.DB.Create(&newReq).Error
			return &newReq, err
		}
		return nil, err
	}
	return &kycReq, nil
}

func (s *KYCService) SubmitKYC(orderID uint, documents string) error {
	var kycReq models.KYCRequest
	err := db.DB.Where("order_id = ?", orderID).First(&kycReq).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// Create a new KYC request
			now := time.Now()
			newReq := models.KYCRequest{
				OrderID:     orderID,
				Status:      "submitted",
				Documents:   documents,
				SubmittedAt: &now,
			}
			return db.DB.Create(&newReq).Error
		}
		return err
	}

	// Update existing KYC request
	kycReq.Status = "submitted"
	kycReq.Documents = documents
	now := time.Now()
	kycReq.SubmittedAt = &now
	return db.DB.Save(&kycReq).Error
}

// InventoryService handles inventory operations
type InventoryService struct{}

func (s *InventoryService) GetProductStock(productID uint, warehouseID *uint) ([]models.ProductStock, error) {
	var stocks []models.ProductStock
	query := db.DB.Where("product_id = ?", productID)
	
	if warehouseID != nil {
		query = query.Where("warehouse_id = ?", *warehouseID)
	}
	
	err := query.Find(&stocks).Error
	return stocks, err
}

func (s *InventoryService) CheckStock(productID, warehouseID uint, qty int) (bool, error) {
	var stock models.ProductStock
	err := db.DB.Where("product_id = ? AND warehouse_id = ?", productID, warehouseID).First(&stock).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return false, errors.New("product stock not found")
		}
		return false, err
	}
	
	available := stock.Quantity - stock.Reserved
	return available >= qty, nil
}