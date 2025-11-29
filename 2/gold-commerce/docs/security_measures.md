# GoldCommerce Security Measures and Data Encryption

This document outlines the security measures and data encryption implementation for the GoldCommerce platform to protect sensitive information and ensure customer data privacy.

## Security Architecture Overview

The GoldCommerce platform implements multiple layers of security:
1. Application-level security
2. Data encryption at rest and in transit
3. Authentication and authorization
4. Input validation and sanitization
5. Secure API endpoints
6. Payment security (PCI DSS compliance)

## Data Encryption Implementation

### 1. Encryption at Rest

#### Sensitive Data Storage

The platform encrypts the following sensitive data:
- Customer personal information (name, phone, email)
- KYC verification documents (ID images, selfies)
- Payment card information (if temporarily stored)
- Communication with payment gateways

#### AES-256-GCM Encryption

```go
package encryption

import (
    "crypto/aes"
    "crypto/cipher"
    "crypto/rand"
    "encoding/base64"
    "errors"
    "io"
)

// Encrypt function encrypts data using AES-256-GCM
func Encrypt(plaintext string, key []byte) (string, error) {
    if len(key) != 32 {
        return "", errors.New("key must be 32 bytes for AES-256")
    }

    block, err := aes.NewCipher(key)
    if err != nil {
        return "", err
    }

    gcm, err := cipher.NewGCM(block)
    if err != nil {
        return "", err
    }

    nonce := make([]byte, gcm.NonceSize())
    if _, err = io.ReadFull(rand.Reader, nonce); err != nil {
        return "", err
    }

    ciphertext := gcm.Seal(nonce, nonce, []byte(plaintext), nil)
    return base64.StdEncoding.EncodeToString(ciphertext), nil
}

// Decrypt function decrypts data using AES-256-GCM
func Decrypt(ciphertext string, key []byte) (string, error) {
    if len(key) != 32 {
        return "", errors.New("key must be 32 bytes for AES-256")
    }

    encryptedData, err := base64.StdEncoding.DecodeString(ciphertext)
    if err != nil {
        return "", err
    }

    block, err := aes.NewCipher(key)
    if err != nil {
        return "", err
    }

    gcm, err := cipher.NewGCM(block)
    if err != nil {
        return "", err
    }

    nonceSize := gcm.NonceSize()
    if len(encryptedData) < nonceSize {
        return "", errors.New("ciphertext too short")
    }

    nonce, ciphertext := encryptedData[:nonceSize], encryptedData[nonceSize:]
    plaintext, err := gcm.Open(nil, nonce, ciphertext, nil)
    if err != nil {
        return "", err
    }

    return string(plaintext), nil
}
```

### 2. Environment-Based Key Management

#### Key Management Service

```go
package security

import (
    "crypto/rand"
    "encoding/base64"
    "os"
)

// GenerateKey generates a new encryption key
func GenerateKey() ([]byte, error) {
    key := make([]byte, 32) // 256-bit key for AES-256
    _, err := rand.Read(key)
    if err != nil {
        return nil, err
    }
    return key, nil
}

// GetEncryptionKey retrieves the encryption key from environment variables
func GetEncryptionKey() ([]byte, error) {
    keyStr := os.Getenv("ENCRYPTION_KEY")
    if keyStr == "" {
        return nil, errors.New("ENCRYPTION_KEY environment variable not set")
    }

    key, err := base64.StdEncoding.DecodeString(keyStr)
    if err != nil {
        return nil, err
    }

    if len(key) != 32 {
        return nil, errors.New("encryption key must be 32 bytes")
    }

    return key, nil
}
```

### 3. Encrypted Data Models

#### Secure Models with Encrypted Fields

```go
package models

import (
    "crypto/aes"
    "crypto/cipher"
    "crypto/rand"
    "database/sql/driver"
    "encoding/base64"
    "errors"
    "io"
    "time"

    "gorm.io/gorm"
)

// EncryptedString is a custom type that encrypts/decrypts data in the database
type EncryptedString struct {
    Value string
    Key   []byte
}

// Scan implements the Scanner interface for database reads
func (es *EncryptedString) Scan(value interface{}) error {
    if value == nil {
        return nil
    }

    ciphertext, ok := value.(string)
    if !ok {
        return errors.New("encrypted string scan: invalid type")
    }

    key, err := GetEncryptionKey()
    if err != nil {
        return err
    }

    plaintext, err := Decrypt(ciphertext, key)
    if err != nil {
        return err
    }

    es.Value = plaintext
    es.Key = key
    return nil
}

// Value implements the Valuer interface for database writes
func (es EncryptedString) Value() (driver.Value, error) {
    if es.Value == "" {
        return "", nil
    }

    key, err := GetEncryptionKey()
    if err != nil {
        return nil, err
    }

    return Encrypt(es.Value, key)
}

// User model with encrypted sensitive fields
type User struct {
    ID        uint           `json:"id" gorm:"primaryKey"`
    CreatedAt time.Time      `json:"created_at"`
    UpdatedAt time.Time      `json:"updated_at"`
    DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
    
    // Regular fields
    Email        string `json:"email" gorm:"size:100;uniqueIndex;not null"`
    Name         string `json:"name" gorm:"size:100;not null"`
    
    // Password is hashed, not encrypted
    Password     string `json:"password" gorm:"not null"`
    
    // Sensitive fields stored encrypted
    Phone        EncryptedString `json:"phone" gorm:"column:encrypted_phone"`
    IDNumber     EncryptedString `json:"id_number" gorm:"column:encrypted_id_number"`
    Address      EncryptedString `json:"address" gorm:"column:encrypted_address"`
    
    // Regular fields
    Role         string         `json:"role" gorm:"size:20;default:'customer'"`
    KYCStatus    string         `json:"kyc_status" gorm:"size:20;default:'pending'"`
    Verified     bool           `json:"verified" gorm:"default:false"`
}
```

## API Security Measures

### 1. Authentication and Authorization

#### JWT Token Implementation

```go
package middleware

import (
    "errors"
    "net/http"
    "strings"
    "time"

    "github.com/gin-gonic/gin"
    "github.com/golang-jwt/jwt/v5"
)

var jwtKey = []byte("gold_commerce_secret_key") // Should be loaded from environment

type Claims struct {
    UserID uint
    Role   string
    jwt.RegisteredClaims
}

// GenerateToken creates a new JWT token
func GenerateToken(userID uint, role string) (string, error) {
    expirationTime := time.Now().Add(24 * time.Hour) // Token valid for 24 hours
    claims := &Claims{
        UserID: userID,
        Role:   role,
        RegisteredClaims: jwt.RegisteredClaims{
            ExpiresAt: jwt.NewNumericDate(expirationTime),
            IssuedAt:  jwt.NewNumericDate(time.Now()),
            Issuer:    "GoldCommerce",
        },
    }

    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    return token.SignedString(jwtKey)
}

// AuthMiddleware validates JWT tokens
func AuthMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        tokenString := c.GetHeader("Authorization")
        if tokenString == "" {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Authorization header required"})
            c.Abort()
            return
        }

        // Expect "Bearer <token>"
        parts := strings.Split(tokenString, " ")
        if len(parts) != 2 || parts[0] != "Bearer" {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid authorization format"})
            c.Abort()
            return
        }

        tokenString = parts[1]

        claims := &Claims{}
        token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
            return jwtKey, nil
        })

        if err != nil || !token.Valid {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired token"})
            c.Abort()
            return
        }

        // Add user info to context
        c.Set("user_id", claims.UserID)
        c.Set("user_role", claims.Role)
        c.Next()
    }
}

// AdminAuthMiddleware checks if user is an admin
func AdminAuthMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        tokenString := c.GetHeader("Authorization")
        if tokenString == "" {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Authorization header required"})
            c.Abort()
            return
        }

        // Extract and validate token
        parts := strings.Split(tokenString, " ")
        if len(parts) != 2 || parts[0] != "Bearer" {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid authorization format"})
            c.Abort()
            return
        }

        tokenString = parts[1]

        claims := &Claims{}
        token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
            return jwtKey, nil
        })

        if err != nil || !token.Valid {
            c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired token"})
            c.Abort()
            return
        }

        // Check if user is admin
        if claims.Role != "admin" {
            c.JSON(http.StatusForbidden, gin.H{"error": "Admin access required"})
            c.Abort()
            return
        }

        // Add user info to context
        c.Set("user_id", claims.UserID)
        c.Set("user_role", claims.Role)
        c.Next()
    }
}
```

### 2. Input Validation and Sanitization

#### Request Validation Middleware

```go
package middleware

import (
    "net/http"
    "regexp"

    "github.com/gin-gonic/gin"
)

// SanitizeInput sanitizes user inputs to prevent XSS and other attacks
func SanitizeInput(input string) string {
    // Remove potentially dangerous HTML tags
    dangerousTags := regexp.MustCompile(`(?i)<(script|iframe|object|embed|form|input|meta|link|style|base|body|html|head|title|frameset|frame|applet|xml|audio|video|source|track|canvas|svg|math|noscript|noembed|article|aside|details|dialog|footer|header|main|mark|menu|menuitem|nav|summary|template|time|wbr|bdi|bdo|command|content|element|shadow|slot|template|unknown)[^>]*>`)
    sanitized := dangerousTags.ReplaceAllString(input, "")
    
    // Remove dangerous attributes
    dangerousAttrs := regexp.MustCompile(`(?i)(on\w+|href|src|data|formaction|form|style)=["'][^"']*["']`)
    sanitized = dangerousAttrs.ReplaceAllString(sanitized, "")
    
    return sanitized
}

// ValidateProductInput validates product creation/update inputs
func ValidateProductInput() gin.HandlerFunc {
    return func(c *gin.Context) {
        var req struct {
            NameAr        string  `json:"name_ar"`
            NameEn        string  `json:"name_en"`
            DescriptionAr string  `json:"description_ar"`
            DescriptionEn string  `json:"description_en"`
            Weight        float64 `json:"weight"`
            Carat         int     `json:"carat"`
            BasePrice     float64 `json:"base_price"`
            ImageURL      string  `json:"image_url"`
        }

        if err := c.ShouldBindJSON(&req); err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request format"})
            c.Abort()
            return
        }

        // Sanitize inputs
        req.NameAr = SanitizeInput(req.NameAr)
        req.NameEn = SanitizeInput(req.NameEn)
        req.DescriptionAr = SanitizeInput(req.DescriptionAr)
        req.DescriptionEn = SanitizeInput(req.DescriptionEn)
        req.ImageURL = SanitizeInput(req.ImageURL)

        // Validate inputs
        if req.Weight <= 0 {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Weight must be greater than 0"})
            c.Abort()
            return
        }

        if req.Carat <= 0 || req.Carat > 24 {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Carat must be between 1 and 24"})
            c.Abort()
            return
        }

        if req.BasePrice <= 0 {
            c.JSON(http.StatusBadRequest, gin.H{"error": "Base price must be greater than 0"})
            c.Abort()
            return
        }

        // Replace the original input with sanitized input
        c.Set("sanitized_product", req)
        c.Next()
    }
}
```

### 3. Rate Limiting

#### Rate Limiting Middleware

```go
package middleware

import (
    "fmt"
    "net/http"
    "strconv"
    "time"

    "github.com/gin-gonic/gin"
    "github.com/go-redis/redis/v8"
)

var (
    redisClient *redis.Client
    ctx = context.Background()
)

// InitializeRedis initializes the Redis client for rate limiting
func InitializeRedis() {
    redisClient = redis.NewClient(&redis.Options{
        Addr:     "localhost:6379", // Should come from environment
        Password: "",               // No password set
        DB:       0,                // Use default DB
    })
}

// RateLimitMiddleware implements rate limiting
func RateLimitMiddleware(requestsPerMinute int) gin.HandlerFunc {
    return func(c *gin.Context) {
        // Get client IP
        ip := c.ClientIP()

        // Create key for this IP
        key := fmt.Sprintf("rate_limit:%s", ip)

        // Get current request count
        countStr, err := redisClient.Get(ctx, key).Result()
        if err != nil && err != redis.Nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Rate limit check failed"})
            c.Abort()
            return
        }

        count := 0
        if countStr != "" {
            count, _ = strconv.Atoi(countStr)
        }

        if count >= requestsPerMinute {
            c.JSON(http.StatusTooManyRequests, gin.H{"error": "Rate limit exceeded"})
            c.Abort()
            return
        }

        // Increment count and set expiration
        pipe := redisClient.TxPipeline()
        pipe.Incr(ctx, key)
        pipe.Expire(ctx, key, time.Minute)
        _, err = pipe.Exec(ctx)

        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Rate limit update failed"})
            c.Abort()
            return
        }

        c.Next()
    }
}
```

## Security Headers

### 1. Security Headers Middleware

```go
package middleware

import "github.com/gin-gonic/gin"

// SecurityHeadersMiddleware sets security headers
func SecurityHeadersMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        // Prevent XSS attacks
        c.Header("X-XSS-Protection", "1; mode=block")
        
        // Prevent content-type sniffing
        c.Header("X-Content-Type-Options", "nosniff")
        
        // Prevent clickjacking
        c.Header("X-Frame-Options", "DENY")
        
        // Content Security Policy
        c.Header("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://*.mada.example.com https://*.sadad.example.com;")
        
        // Referrer policy
        c.Header("Referrer-Policy", "strict-origin-when-cross-origin")
        
        // Feature policy
        c.Header("Feature-Policy", "geolocation 'none'; microphone 'none'; camera 'none'")
        
        // HSTS
        c.Header("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload")
        
        c.Next()
    }
}
```

## Database Security

### 1. SQL Injection Prevention

GORM automatically handles SQL injection prevention, but we also implement additional validation:

```go
package security

import (
    "regexp"
    "strings"
)

// ValidateSQLInput validates input to prevent SQL injection
func ValidateSQLInput(input string) bool {
    // List of potentially dangerous SQL patterns
    dangerousPatterns := []string{
        `(?i)(union\s+select|insert\s+into|update\s+\w+\s+set|delete\s+from|drop\s+table|create\s+table|alter\s+table|exec\s*\(|execute\s*\(|sp_|xp_)`,
        `(?i)(\bselect\b.*\bfrom\b|\bwhere\b.*=.*\bselect\b)`,
        `(--|#|/\*|\*/|;|--\s|--\r|\x00|\x1a)`,
    }

    for _, pattern := range dangerousPatterns {
        matched, _ := regexp.MatchString(pattern, input)
        if matched {
            return false
        }
    }

    return true
}

// SanitizeSearchQuery sanitizes search queries
func SanitizeSearchQuery(query string) string {
    // Remove potentially dangerous characters
    sanitized := regexp.MustCompile(`[;'"\\]`).ReplaceAllString(query, "")
    
    // Limit length to prevent query abuse
    if len(sanitized) > 100 {
        sanitized = sanitized[:100]
    }
    
    return strings.TrimSpace(sanitized)
}
```

## KYC Document Security

### 1. Secure File Upload and Storage

```go
package security

import (
    "crypto/sha256"
    "encoding/hex"
    "fmt"
    "net/http"
    "path/filepath"
    "strings"
)

// ValidateFileUpload validates file uploads for KYC documents
func ValidateFileUpload(fileHeader *multipart.FileHeader) error {
    // Check file extension
    allowedExtensions := map[string]bool{
        ".jpg":  true,
        ".jpeg": true,
        ".png":  true,
        ".pdf":  true,
    }

    ext := strings.ToLower(filepath.Ext(fileHeader.Filename))
    if !allowedExtensions[ext] {
        return fmt.Errorf("unsupported file type: %s", ext)
    }

    // Check file size (5MB limit)
    if fileHeader.Size > 5*1024*1024 {
        return fmt.Errorf("file too large: maximum 5MB allowed")
    }

    // For images, additional validation might be needed
    if ext == ".jpg" || ext == ".jpeg" || ext == ".png" {
        // Additional image validation (not implemented here for brevity)
    }

    return nil
}

// GenerateSecureFilename generates a secure, unique filename for uploaded files
func GenerateSecureFilename(originalFilename string, userID uint) string {
    // Get file extension
    ext := filepath.Ext(originalFilename)
    
    // Create hash of original filename + timestamp + userID
    timestamp := time.Now().UnixNano()
    toHash := fmt.Sprintf("%s%d%d", originalFilename, userID, timestamp)
    hash := sha256.Sum256([]byte(toHash))
    
    // Return secure filename
    return fmt.Sprintf("user_%d_%s%s", userID, hex.EncodeToString(hash[:8]), ext)
}
```

## API Security Best Practices

### 1. Secure API Endpoints

```go
package routes

import (
    "github.com/gin-gonic/gin"
    "gold-commerce/middleware"
)

func RegisterSecureProductRoutes(r *gin.Engine) {
    productHandler := handlers.NewProductHandler()
    
    products := r.Group("/api/v1/products")
    products.Use(middleware.RateLimitMiddleware(100)) // 100 requests per minute
    products.Use(middleware.SecurityHeadersMiddleware())
    {
        products.GET("/", productHandler.GetAllProducts)
        products.GET("/:id", productHandler.GetProductByID)
        
        // Protected routes requiring authentication
        protectedProducts := products.Group("/")
        protectedProducts.Use(middleware.AuthMiddleware())
        {
            protectedProducts.POST("/", middleware.ValidateProductInput(), productHandler.CreateProduct)
            protectedProducts.PUT("/:id", middleware.ValidateProductInput(), productHandler.UpdateProduct)
            protectedProducts.DELETE("/:id", productHandler.DeleteProduct)
        }
        
        products.GET("/search", productHandler.SearchProducts)
        products.GET("/category/:categoryID", productHandler.GetProductsByCategory)
    }
}
```

## Security Testing and Monitoring

### 1. Security Testing Checklist

- [ ] SQL Injection prevention
- [ ] Cross-Site Scripting (XSS) prevention
- [ ] Cross-Site Request Forgery (CSRF) protection
- [ ] Authentication and authorization enforcement
- [ ] Input validation and sanitization
- [ ] Rate limiting implementation
- [ ] Data encryption at rest and in transit
- [ ] Secure session management
- [ ] Error handling without information disclosure
- [ ] API security headers

### 2. Security Monitoring

```go
package security

import (
    "log"
    "time"
)

// SecurityLog represents a security event
type SecurityLog struct {
    Timestamp   time.Time
    EventType   string
    Description string
    UserID      uint
    IPAddress   string
    Success     bool
}

// LogSecurityEvent logs security events
func LogSecurityEvent(eventType, description string, userID uint, ipAddress string, success bool) {
    logEntry := SecurityLog{
        Timestamp:   time.Now(),
        EventType:   eventType,
        Description: description,
        UserID:      userID,
        IPAddress:   ipAddress,
        Success:     success,
    }
    
    // In a real implementation, this would go to a security monitoring system
    log.Printf("SECURITY EVENT: %s - %s - User: %d - IP: %s - Success: %t", 
        logEntry.EventType, logEntry.Description, logEntry.UserID, 
        logEntry.IPAddress, logEntry.Success)
}

// MonitorAuthentication monitors authentication attempts
func MonitorAuthentication(userID uint, ipAddress string, success bool) {
    eventType := "AUTH_SUCCESS"
    description := "Successful authentication"
    
    if !success {
        eventType = "AUTH_FAILED"
        description = "Failed authentication attempt"
    }
    
    LogSecurityEvent(eventType, description, userID, ipAddress, success)
}
```

## Password Security

### 1. Secure Password Handling

```go
package security

import (
    "errors"
    "regexp"
    
    "golang.org/x/crypto/bcrypt"
)

// HashPassword hashes a password using bcrypt
func HashPassword(password string) (string, error) {
    if !ValidatePassword(password) {
        return "", errors.New("password does not meet security requirements")
    }
    
    bytes, err := bcrypt.GenerateFromPassword([]byte(password), 14)
    return string(bytes), err
}

// CheckPassword compares a password with its hash
func CheckPassword(password, hash string) bool {
    err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
    return err == nil
}

// ValidatePassword ensures password meets security requirements
func ValidatePassword(password string) bool {
    // Minimum length of 8 characters
    if len(password) < 8 {
        return false
    }
    
    // At least one uppercase letter
    hasUpper := regexp.MustCompile(`[A-Z]`).MatchString(password)
    
    // At least one lowercase letter
    hasLower := regexp.MustCompile(`[a-z]`).MatchString(password)
    
    // At least one digit
    hasDigit := regexp.MustCompile(`\d`).MatchString(password)
    
    // At least one special character
    hasSpecial := regexp.MustCompile(`[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]`).MatchString(password)
    
    return hasUpper && hasLower && hasDigit && hasSpecial
}
```

This comprehensive security implementation ensures that the GoldCommerce platform protects sensitive customer data, implements proper authentication and authorization, and follows security best practices to prevent common vulnerabilities.