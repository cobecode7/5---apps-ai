package models

import (
	"time"
)

type User struct {
	ID           uint           `json:"id" gorm:"primaryKey"`
	Email        string         `json:"email" gorm:"uniqueIndex"`
	Phone        string         `json:"phone" gorm:"index"`
	PasswordHash string         `json:"-"` // Don't expose password hash in JSON
	FullName     string         `json:"full_name"`
	Role         string         `json:"role" gorm:"default:customer"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	Orders       []Order        `json:"-" gorm:"foreignKey:UserID"`
}

type Category struct {
	ID          uint       `json:"id" gorm:"primaryKey"`
	Name        string     `json:"name"` // JSON string for multi-language support
	Description string     `json:"description"` // JSON string for multi-language support
	ParentID    *uint      `json:"parent_id"`
	Parent      *Category  `json:"parent" gorm:"foreignKey:ParentID"`
	Children    []Category `json:"children" gorm:"foreignKey:ParentID"`
	Products    []Product  `json:"-" gorm:"foreignKey:CategoryID"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type Product struct {
	ID           uint             `json:"id" gorm:"primaryKey"`
	SKU          string           `json:"sku" gorm:"uniqueIndex"`
	Title        string           `json:"title"` // JSON string for multi-language support
	Description  string           `json:"description"` // JSON string for multi-language support
	CategoryID   uint             `json:"category_id" gorm:"index"`
	Category     Category         `json:"category" gorm:"foreignKey:CategoryID"`
	WeightKg     float64          `json:"weight_kg" gorm:"default:0"`
	Dimensions   string           `json:"dimensions"` // JSON string for l, w, h
	IsSerialized bool             `json:"is_serialized" gorm:"default:false"`
	ProductStock []ProductStock   `json:"-" gorm:"foreignKey:ProductID"`
	Prices       []Price          `json:"-" gorm:"foreignKey:ProductID"`
	Attributes   []ProductAttribute `json:"-" gorm:"foreignKey:ProductID"`
	CreatedAt    time.Time        `json:"created_at"`
	UpdatedAt    time.Time        `json:"updated_at"`
}

type Warehouse struct {
	ID       uint           `json:"id" gorm:"primaryKey"`
	Name     string         `json:"name"`
	Location string         `json:"location"` // JSON string for coordinates/address
	Stock    []ProductStock `json:"-" gorm:"foreignKey:WarehouseID"`
	CreatedAt time.Time     `json:"created_at"`
}

type ProductStock struct {
	ID         uint   `json:"id" gorm:"primaryKey"`
	ProductID  uint   `json:"product_id" gorm:"index"`
	Product    Product `json:"product" gorm:"foreignKey:ProductID"`
	WarehouseID uint  `json:"warehouse_id" gorm:"index"`
	Warehouse  Warehouse `json:"warehouse" gorm:"foreignKey:WarehouseID"`
	Quantity   int    `json:"quantity" gorm:"default:0"`
	Reserved   int    `json:"reserved" gorm:"default:0"` // reserved for pending orders
	Batch      string `json:"batch"`
	Serial     string `json:"serial"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type Price struct {
	ID              uint   `json:"id" gorm:"primaryKey"`
	ProductID       uint   `json:"product_id" gorm:"index"`
	Product         Product `json:"product" gorm:"foreignKey:ProductID"`
	Currency        string `json:"currency" gorm:"default:SAR"`
	BasePrice       float64 `json:"base_price"` // supplier or base price
	MarkupPercent   float64 `json:"markup_percent" gorm:"default:0"` // retailer markup
	DiscountPercent float64 `json:"discount_percent" gorm:"default:0"`
	EffectiveFrom   time.Time `json:"effective_from" gorm:"default:CURRENT_TIMESTAMP"`
	EffectiveTo     *time.Time `json:"effective_to"`
	CreatedBy       *uint  `json:"created_by"`
	CreatedAt       time.Time `json:"created_at"`
}

type Order struct {
	ID              uint           `json:"id" gorm:"primaryKey"`
	UserID          uint           `json:"user_id" gorm:"index"`
	User            User           `json:"user" gorm:"foreignKey:UserID"`
	OrderItems      []OrderItem    `json:"order_items" gorm:"foreignKey:OrderID"`
	TotalAmount     float64        `json:"total_amount"`
	Currency        string         `json:"currency" gorm:"default:SAR"`
	Status          string         `json:"status" gorm:"default:draft"` // draft, pending_payment, paid, processing, shipped, completed, cancelled
	ShippingAddress string         `json:"shipping_address"` // JSON string
	KYCRequired     bool           `json:"kyc_required" gorm:"default:false"`
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`
	KYCRequest      *KYCRequest    `json:"-" gorm:"foreignKey:OrderID"`
}

type OrderItem struct {
	ID         uint   `json:"id" gorm:"primaryKey"`
	OrderID    uint   `json:"order_id" gorm:"index"`
	Order      Order  `json:"order" gorm:"foreignKey:OrderID"`
	ProductID  uint   `json:"product_id" gorm:"index"`
	Product    Product `json:"product" gorm:"foreignKey:ProductID"`
	PriceID    uint   `json:"price_id" gorm:"index"`
	Price      Price  `json:"price" gorm:"foreignKey:PriceID"`
	UnitPrice  float64 `json:"unit_price"`
	Quantity   int     `json:"quantity"`
	WeightKg   float64 `json:"weight_kg"`
	CreatedAt  time.Time `json:"created_at"`
}

type Payment struct {
	ID                  uint      `json:"id" gorm:"primaryKey"`
	OrderID             uint      `json:"order_id" gorm:"index"`
	Order               Order     `json:"-" gorm:"foreignKey:OrderID"`
	Provider            string    `json:"provider"`
	ProviderPaymentID   string    `json:"provider_payment_id"`
	Amount              float64   `json:"amount"`
	Currency            string    `json:"currency"`
	Status              string    `json:"status"`
	Metadata            string    `json:"metadata"` // JSON string
	CreatedAt           time.Time `json:"created_at"`
}

type KYCRequest struct {
	ID           uint      `json:"id" gorm:"primaryKey"`
	UserID       uint      `json:"user_id" gorm:"index"`
	User         User      `json:"-" gorm:"foreignKey:UserID"`
	OrderID      uint      `json:"order_id" gorm:"index"`
	Order        Order     `json:"-" gorm:"foreignKey:OrderID"`
	Status       string    `json:"status" gorm:"default:required"` // required, submitted, verified, rejected
	Reason       string    `json:"reason"`
	Documents    string    `json:"documents"` // JSON string with document paths
	SubmittedAt  *time.Time `json:"submitted_at"`
	VerifiedAt   *time.Time `json:"verified_at"`
	CreatedAt    time.Time `json:"created_at"`
}

type AuditLog struct {
	ID         uint      `json:"id" gorm:"primaryKey"`
	ActorID    *uint     `json:"actor_id" gorm:"index"`
	EntityType string    `json:"entity_type" gorm:"index"`
	EntityID   uint      `json:"entity_id" gorm:"index"`
	Action     string    `json:"action"`
	Payload    string    `json:"payload"` // JSON string
	CreatedAt  time.Time `json:"created_at" gorm:"index"`
}

type Attribute struct {
	ID          uint             `json:"id" gorm:"primaryKey"`
	Name        string           `json:"name"` // e.g., "make", "model", "year", "OEM number"
	Description string           `json:"description"`
	DataType    string           `json:"data_type" gorm:"default:text"` // text, number, boolean, json
	ProductAttributes []ProductAttribute `json:"-" gorm:"foreignKey:AttributeID"`
	CreatedAt   time.Time        `json:"created_at"`
}

type ProductAttribute struct {
	ID          uint      `json:"id" gorm:"primaryKey"`
	ProductID   uint      `json:"product_id" gorm:"index"`
	Product     Product   `json:"-" gorm:"foreignKey:ProductID"`
	AttributeID uint      `json:"attribute_id" gorm:"index"`
	Attribute   Attribute `json:"-" gorm:"foreignKey:AttributeID"`
	Value       string    `json:"value"` // attribute value
	CreatedAt   time.Time `json:"created_at"`
}

type StockReservation struct {
	ID             uint      `json:"id" gorm:"primaryKey"`
	ReservationKey string    `json:"reservation_key" gorm:"uniqueIndex"`
	ProductID      uint      `json:"product_id" gorm:"index"`
	Product        Product   `json:"-" gorm:"foreignKey:ProductID"`
	WarehouseID    uint      `json:"warehouse_id" gorm:"index"`
	Warehouse      Warehouse `json:"-" gorm:"foreignKey:WarehouseID"`
	Quantity       int       `json:"quantity"`
	UserID         *uint     `json:"user_id" gorm:"index"`
	User           User      `json:"-" gorm:"foreignKey:UserID"`
	OrderID        *uint     `json:"order_id" gorm:"index"`
	Order          Order     `json:"-" gorm:"foreignKey:OrderID"`
	Status         string    `json:"status" gorm:"default:active"` // active, committed, released, expired
	ExpiresAt      time.Time `json:"expires_at" gorm:"index"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}