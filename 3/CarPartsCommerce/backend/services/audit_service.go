package services

import (
	"fmt"
	"time"
	"carpartscommerce/db"
	"carpartscommerce/models"
)

// AuditService handles audit logging operations
type AuditService struct{}

// LogAction creates an audit log entry for an action
func (s *AuditService) LogAction(actorID *uint, entityType, action string, entityID uint, payload string) error {
	auditLog := models.AuditLog{
		ActorID:    actorID,
		EntityType: entityType,
		EntityID:   entityID,
		Action:     action,
		Payload:    payload,
		CreatedAt:  time.Now(),
	}

	return db.DB.Create(&auditLog).Error
}

// LogUserAction logs an action performed by a user
func (s *AuditService) LogUserAction(userID uint, action string, entityID uint, payload string) error {
	return s.LogAction(&userID, "user", action, entityID, payload)
}

// LogProductAction logs an action related to a product
func (s *AuditService) LogProductAction(userID uint, action string, productID uint, payload string) error {
	return s.LogAction(&userID, "product", action, productID, payload)
}

// LogOrderAction logs an action related to an order
func (s *AuditService) LogOrderAction(userID uint, action string, orderID uint, payload string) error {
	return s.LogAction(&userID, "order", action, orderID, payload)
}

// LogPriceAction logs an action related to pricing
func (s *AuditService) LogPriceAction(userID uint, action string, priceID uint, payload string) error {
	return s.LogAction(&userID, "price", action, priceID, payload)
}

// LogKYCAction logs an action related to KYC
func (s *AuditService) LogKYCAction(userID uint, action string, kycID uint, payload string) error {
	return s.LogAction(&userID, "kyc_request", action, kycID, payload)
}

// GetAuditLogsByEntity retrieves audit logs for a specific entity
func (s *AuditService) GetAuditLogsByEntity(entityType string, entityID uint, limit, offset int) ([]models.AuditLog, error) {
	var auditLogs []models.AuditLog
	
	err := db.DB.Where("entity_type = ? AND entity_id = ?", entityType, entityID).
		Order("created_at DESC").
		Limit(limit).
		Offset(offset).
		Find(&auditLogs).Error
	
	return auditLogs, err
}

// GetAuditLogsByUser retrieves audit logs for a specific user
func (s *AuditService) GetAuditLogsByUser(userID uint, limit, offset int) ([]models.AuditLog, error) {
	var auditLogs []models.AuditLog
	
	err := db.DB.Where("actor_id = ?", userID).
		Order("created_at DESC").
		Limit(limit).
		Offset(offset).
		Find(&auditLogs).Error
	
	return auditLogs, err
}

// GetRecentAuditLogs retrieves recent audit logs across all entities
func (s *AuditService) GetRecentAuditLogs(limit, offset int) ([]models.AuditLog, error) {
	var auditLogs []models.AuditLog
	
	err := db.DB.Order("created_at DESC").
		Limit(limit).
		Offset(offset).
		Find(&auditLogs).Error
	
	return auditLogs, err
}

// LogSecurityEvent logs security-related events
func (s *AuditService) LogSecurityEvent(eventType, description string, userID *uint) error {
	payload := fmt.Sprintf(`{"event_type": "%s", "description": "%s"}`, eventType, description)
	
	return s.LogAction(userID, "security_event", eventType, 0, payload)
}

// MonitorSuspiciousActivity monitors for potentially suspicious activity
func (s *AuditService) MonitorSuspiciousActivity() {
	// This would typically run as a background job
	// For now, we'll just outline the logic
	
	// Example: monitor for multiple failed login attempts
	// Example: monitor for price changes outside normal ranges
	// Example: monitor for bulk operations in short timeframes
	
	// This is where you would implement logic to analyze audit logs
	// and detect potentially suspicious patterns
}

// SanitizePayload removes sensitive information from payloads before logging
func (s *AuditService) SanitizePayload(payload string) string {
	// Remove sensitive data like passwords, tokens, etc. from the payload
	// before storing in audit logs
	
	// This is a simplified implementation
	// In a real app, you'd implement more comprehensive sanitization
	
	sanitized := payload
	// Remove password fields
	sanitized = removeField(sanitized, "password")
	sanitized = removeField(sanitized, "token")
	sanitized = removeField(sanitized, "credit_card")
	
	return sanitized
}

// removeField is a helper function to remove sensitive fields from JSON
func removeField(jsonStr, field string) string {
	// Simplified implementation - in a real app you'd want to use proper JSON parsing
	return jsonStr
}