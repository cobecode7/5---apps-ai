package models

import (
	"time"

	"gorm.io/gorm"
)

// Product represents a gold or jewelry item
type Product struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	NameAr      string         `json:"name_ar" gorm:"size:255;not null"`  // Arabic name
	NameEn      string         `json:"name_en" gorm:"size:255;not null"`  // English name
	DescriptionAr string       `json:"description_ar" gorm:"type:text"`    // Arabic description
	DescriptionEn string       `json:"description_en" gorm:"type:text"`    // English description
	Weight      float64        `json:"weight" gorm:"not null"`             // Weight in grams
	Carat       int            `json:"carat" gorm:"not null"`              // Gold carat (24, 22, 18, etc.)
	BasePrice   float64        `json:"base_price" gorm:"not null"`         // Price per gram
	Price       float64        `json:"price" gorm:"not null"`              // Final calculated price
	ImageURL    string         `json:"image_url" gorm:"size:500"`          // Product image URL
	CategoryID  uint           `json:"category_id"`
	Category    Category       `json:"category"`
	Stock       int            `json:"stock" gorm:"not null;default:0"`    // Available quantity
	IsActive    bool           `json:"is_active" gorm:"default:true"`      // Whether product is available for sale
}

// Category represents product categories
type Category struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	NameAr      string         `json:"name_ar" gorm:"size:100;not null"`   // Arabic name
	NameEn      string         `json:"name_en" gorm:"size:100;not null"`   // English name
	DescriptionAr string       `json:"description_ar" gorm:"type:text"`    // Arabic description
	DescriptionEn string       `json:"description_en" gorm:"type:text"`    // English description
	ImageURL    string         `json:"image_url" gorm:"size:500"`          // Category image
	IsActive    bool           `json:"is_active" gorm:"default:true"`      // Whether category is active
}

// Cart represents a user's shopping cart
type Cart struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	UserID    uint           `json:"user_id"`
	CartItems []CartItem     `json:"cart_items"`
	Total     float64        `json:"total" gorm:"not null;default:0"`
}

// CartItem represents an item in a shopping cart
type CartItem struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	CartID    uint           `json:"cart_id"`
	ProductID uint           `json:"product_id"`
	Product   Product        `json:"product"`
	Quantity  int            `json:"quantity" gorm:"not null;default:1"`
	Weight    float64        `json:"weight" gorm:"not null"`  // Weight of this specific item
	Price     float64        `json:"price" gorm:"not null"`   // Price of this specific item
}

// Order represents a customer order
type Order struct {
	ID              uint           `json:"id" gorm:"primaryKey"`
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`
	DeletedAt       gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	OrderNumber     string         `json:"order_number" gorm:"size:50;uniqueIndex;not null"`
	UserID          uint           `json:"user_id"`
	OrderItems      []OrderItem    `json:"order_items"`
	Total           float64        `json:"total" gorm:"not null"`
	Status          string         `json:"status" gorm:"size:20;default:'pending'"` // pending, confirmed, shipped, delivered, cancelled
	PaymentStatus   string         `json:"payment_status" gorm:"size:20;default:'pending'"` // pending, paid, failed, refunded
	PaymentMethod   string         `json:"payment_method" gorm:"size:50"` // mada, sadad, other
	ShippingAddress ShippingAddress `json:"shipping_address"`
	Notes           string         `json:"notes" gorm:"type:text"`
	KYCRequired     bool           `json:"kyc_required" gorm:"default:false"` // Whether this order requires KYC verification
	KYCVerified     bool           `json:"kyc_verified" gorm:"default:false"` // Whether KYC is verified
}

// OrderItem represents an item in an order
type OrderItem struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	OrderID   uint           `json:"order_id"`
	ProductID uint           `json:"product_id"`
	Product   Product        `json:"product"`
	Quantity  int            `json:"quantity" gorm:"not null;default:1"`
	Weight    float64        `json:"weight" gorm:"not null"`  // Weight of this specific item
	Price     float64        `json:"price" gorm:"not null"`   // Price of this specific item
}

// ShippingAddress represents a shipping address
type ShippingAddress struct {
	ID        uint   `json:"id" gorm:"primaryKey"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	OrderID   uint   `json:"order_id"`
	Name      string `json:"name" gorm:"size:100;not null"`
	Phone     string `json:"phone" gorm:"size:20;not null"`
	City      string `json:"city" gorm:"size:50;not null"`
	Area      string `json:"area" gorm:"size:50;not null"`
	Street    string `json:"street" gorm:"size:200;not null"`
	Building  string `json:"building" gorm:"size:50"`
	Floor     string `json:"floor" gorm:"size:10"`
	Apartment string `json:"apartment" gorm:"size:10"`
	Notes     string `json:"notes" gorm:"type:text"`
}

// User represents a customer
type User struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	Email     string         `json:"email" gorm:"size:100;uniqueIndex;not null"`
	Phone     string         `json:"phone" gorm:"size:20;uniqueIndex;not null"`
	Name      string         `json:"name" gorm:"size:100;not null"`
	Password  string         `json:"password" gorm:"not null"`
	Role      string         `json:"role" gorm:"size:20;default:'customer'"` // customer, admin
	KYCStatus string         `json:"kyc_status" gorm:"size:20;default:'pending'"` // pending, verified, rejected
	Verified  bool           `json:"verified" gorm:"default:false"`
}

// KYCVerification stores KYC information for high-value purchases
type KYCVerification struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
	UserID    uint           `json:"user_id"`
	User      User           `json:"user"`
	IDNumber  string         `json:"id_number" gorm:"size:50;not null"`
	IDType    string         `json:"id_type" gorm:"size:20;not null"` // national_id, passport
	IDImage   string         `json:"id_image" gorm:"size:500"`        // Path to ID image
	Selfie    string         `json:"selfie" gorm:"size:500"`          // Path to selfie image
	Status    string         `json:"status" gorm:"size:20;default:'pending'"` // pending, approved, rejected
	VerifiedBy uint          `json:"verified_by"`                     // Admin user who verified
	VerifiedAt *time.Time    `json:"verified_at"`                     // When verification was completed
	Notes     string         `json:"notes" gorm:"type:text"`          // Additional notes from admin
}