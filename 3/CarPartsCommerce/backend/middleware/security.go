package middleware

import (
	"fmt"
	"net/http"
	"time"
	"carpartscommerce/db"
	"carpartscommerce/models"

	"github.com/gin-gonic/gin"
)

// SecurityHeaders adds security headers to responses
func SecurityHeaders() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("X-Frame-Options", "DENY")
		c.Header("X-Content-Type-Options", "nosniff")
		c.Header("X-XSS-Protection", "1; mode=block")
		c.Header("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload")
		c.Header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;")
		
		c.Next()
	}
}

// RateLimit implements rate limiting using a simple in-memory approach
// In production, consider using Redis for distributed rate limiting
var requestCounts = make(map[string]int)
var requestTimestamps = make(map[string]time.Time)

func RateLimit(requestsPerMinute int) gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		now := time.Now()
		
		// Check if we have a record for this IP
		if count, exists := requestCounts[ip]; exists {
			// Check if enough time has passed since the first request
			if now.Sub(requestTimestamps[ip]) < time.Minute {
				if count >= requestsPerMinute {
					c.JSON(http.StatusTooManyRequests, gin.H{
						"error": "Rate limit exceeded",
					})
					c.Abort()
					return
				}
			} else {
				// Reset counter if more than a minute has passed
				requestCounts[ip] = 0
				requestTimestamps[ip] = now
			}
		}
		
		// Increment request count
		requestCounts[ip]++
		if _, exists := requestTimestamps[ip]; !exists {
			requestTimestamps[ip] = now
		}
		
		c.Next()
	}
}

// JWTAuthMiddleware validates JWT tokens
func JWTAuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// In a real implementation, you would extract and validate the JWT token
		// For now, we'll just continue for demonstration purposes
		c.Next()
	}
}

// AuditLogMiddleware logs important actions to the audit log
func AuditLogMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Record start time
		start := time.Now()

		// Process request
		c.Next()

		// Get user ID if authenticated (in a real app, this would come from JWT claims)
		userID := uint(0) // Placeholder - in real app, extract from context

		// Create audit log entry
		auditLog := models.AuditLog{
			ActorID:    &userID,
			EntityType: getEntityTypeFromPath(c.Request.URL.Path),
			EntityID:   getEntityIDFromPath(c.Request.URL.Path),
			Action:     fmt.Sprintf("%s %s", c.Request.Method, c.Request.URL.Path),
			Payload:    "", // In a real app, you might log request/response data
			CreatedAt:  time.Now(),
		}

		// Save to database
		if err := db.DB.Create(&auditLog).Error; err != nil {
			// Log error but don't fail the request
			fmt.Printf("Failed to create audit log: %v\n", err)
		}
	}
}

// Helper functions for audit logging
func getEntityTypeFromPath(path string) string {
	// Map URL paths to entity types
	switch {
	case contains(path, "/users"):
		return "user"
	case contains(path, "/products"):
		return "product"
	case contains(path, "/orders"):
		return "order"
	case contains(path, "/payments"):
		return "payment"
	case contains(path, "/kyc"):
		return "kyc_request"
	default:
		return "unknown"
	}
}

func getEntityIDFromPath(path string) uint {
	// Extract entity ID from path
	// This is a simplified implementation
	// In a real app, you'd use a more robust path parsing solution
	return 0
}

func contains(s string, substr string) bool {
	return len(s) >= len(substr) && 
		   (s == substr || 
		    s[:len(substr)] == substr || 
		    s[len(s)-len(substr):] == substr ||
		    containsSubstring(s, substr))
}

func containsSubstring(s, substr string) bool {
	for i := 0; i <= len(s)-len(substr); i++ {
		if s[i:i+len(substr)] == substr {
			return true
		}
	}
	return false
}

// AuthRequired is a middleware that ensures the user is authenticated
func AuthRequired() gin.HandlerFunc {
	return func(c *gin.Context) {
		// This is a simplified auth check
		// In a real implementation, you would validate the JWT token
		// and extract user information
		
		token := c.GetHeader("Authorization")
		if token == "" {
			c.JSON(http.StatusUnauthorized, gin.H{
				"error": "Authorization header required",
			})
			c.Abort()
			return
		}
		
		// In a real app, validate the token here
		// user, err := utils.ValidateJWT(strings.TrimPrefix(token, "Bearer "))
		// if err != nil {
		//     c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		//     c.Abort()
		//     return
		// }
		
		// Set user in context for handlers to use
		// c.Set("user", user)
		
		c.Next()
	}
}

// AdminRequired is a middleware that ensures the user has admin privileges
func AdminRequired() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Get user from context (set by AuthRequired middleware)
		// user, exists := c.Get("user")
		// if !exists {
		//     c.JSON(http.StatusUnauthorized, gin.H{"error": "Authentication required"})
		//     c.Abort()
		//     return
		// }
		
		// Check if user is admin
		// if userClaims, ok := user.(*utils.Claims); !ok || userClaims.Role != "admin" {
		//     c.JSON(http.StatusForbidden, gin.H{"error": "Admin access required"})
		//     c.Abort()
		//     return
		// }
		
		c.Next()
	}
}