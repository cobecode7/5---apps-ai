# GoldCommerce Local Payment System (Mada/Sadad) Implementation

This document outlines the implementation of the local payment system for the GoldCommerce platform, specifically for Mada and Sadad payment methods.

## Overview

The local payment system will allow customers to make purchases using Saudi Arabia's local payment methods:
- Mada: Local debit/credit card network
- Sadad: Electronic bill payment system

## Payment Gateway Integration

### 1. Mada Payment Integration

#### Mada Payment Flow
1. Customer selects Mada as payment method
2. Customer enters card details (number, expiry, CVV)
3. System validates card details
4. Payment request sent to Mada gateway
5. Mada processes the transaction
6. Response received and order status updated

#### Mada Payment Endpoint
```go
// ProcessMadaPayment godoc
// @Summary Process Mada payment
// @Description Process a payment using Mada card
// @Tags payments
// @Accept json
// @Produce json
// @Param payment body struct{OrderID string `json:"order_id"`; CardNumber string `json:"card_number"`; ExpiryMonth int `json:"expiry_month"`; ExpiryYear int `json:"expiry_year"`; CVV string `json:"cvv"`; Amount float64 `json:"amount"`} true "Mada payment details"
// @Success 200 {object} map[string]string
// @Router /payments/mada [post]
func (h *PaymentHandler) ProcessMadaPayment(c *gin.Context) {
    var req struct {
        OrderID     string  `json:"order_id"`
        CardNumber  string  `json:"card_number"`
        ExpiryMonth int     `json:"expiry_month"`
        ExpiryYear  int     `json:"expiry_year"`
        CVV         string  `json:"cvv"`
        Amount      float64 `json:"amount"`
    }

    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // Validate order exists
    var order models.Order
    if err := config.DB.First(&order, req.OrderID).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
        return
    }

    // Validate card information
    if len(req.CardNumber) != 16 {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid card number"})
        return
    }

    if req.ExpiryMonth < 1 || req.ExpiryMonth > 12 {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid expiry month"})
        return
    }

    // In a real implementation, call Mada payment gateway API
    paymentSuccess := processMadaPayment(req)

    if paymentSuccess {
        // Update order payment status
        order.PaymentStatus = "paid"
        order.PaymentMethod = "mada"
        if err := config.DB.Save(&order).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order payment status"})
            return
        }

        c.JSON(http.StatusOK, gin.H{
            "status":     "success",
            "message":    "Mada payment processed successfully",
            "order_id":   order.ID,
            "payment_id": "mada_payment_" + req.OrderID,
        })
    } else {
        // Handle failed payment
        order.PaymentStatus = "failed"
        if err := config.DB.Save(&order).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order payment status"})
            return
        }

        c.JSON(http.StatusPaymentRequired, gin.H{
            "status":  "failed",
            "message": "Mada payment failed",
        })
    }
}
```

### 2. Sadad Payment Integration

#### Sadad Payment Flow
1. Customer selects Sadad as payment method
2. System generates a Sadad bill number
3. Customer pays the bill through their bank's online portal or mobile app
4. System verifies payment completion
5. Order status updated accordingly

#### Sadad Payment Endpoint
```go
// ProcessSadadPayment godoc
// @Summary Process Sadad payment
// @Description Process a payment using Sadad service
// @Tags payments
// @Accept json
// @Produce json
// @Param payment body struct{OrderID string `json:"order_id"`; Amount float64 `json:"amount"`} true "Sadad payment details"
// @Success 200 {object} map[string]string
// @Router /payments/sadad [post]
func (h *PaymentHandler) ProcessSadadPayment(c *gin.Context) {
    var req struct {
        OrderID string  `json:"order_id"`
        Amount  float64 `json:"amount"`
    }

    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // Validate order exists
    var order models.Order
    if err := config.DB.First(&order, req.OrderID).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
        return
    }

    // In a real implementation, call Sadad payment gateway API to generate bill
    billNumber := generateSadadBill(req)

    if billNumber != "" {
        // Update order with Sadad information
        order.PaymentStatus = "pending"
        order.PaymentMethod = "sadad"
        if err := config.DB.Save(&order).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order payment status"})
            return
        }

        c.JSON(http.StatusOK, gin.H{
            "status":      "pending",
            "message":     "Sadad bill created successfully",
            "order_id":    order.ID,
            "bill_number": billNumber,
            "amount":      req.Amount,
        })
    } else {
        // Handle bill creation failure
        order.PaymentStatus = "failed"
        if err := config.DB.Save(&order).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order payment status"})
            return
        }

        c.JSON(http.StatusInternalServerError, gin.H{
            "status":  "failed",
            "message": "Failed to create Sadad bill",
        })
    }
}
```

## Mada/Sadad Integration Configuration

### Environment Variables
```
# Mada Configuration
MADA_API_KEY=your_mada_api_key
MADA_API_URL=https://api.mada.example.com
MADA_SANDBOX_MODE=true  # Set to false for production

# Sadad Configuration
SADAD_API_KEY=your_sadad_api_key
SADAD_API_URL=https://api.sadad.example.com
SADAD_SANDBOX_MODE=true  # Set to false for production
```

### Payment Service Implementation
```go
package services

import (
    "encoding/json"
    "fmt"
    "net/http"
    "strings"
    "time"
    
    "github.com/google/uuid"
    "gold-commerce/config"
    "gold-commerce/models"
)

// MadaClient handles communication with Mada payment gateway
type MadaClient struct {
    APIKey    string
    APIURL    string
    Sandbox   bool
}

// SadadClient handles communication with Sadad payment system
type SadadClient struct {
    APIKey    string
    APIURL    string
    Sandbox   bool
}

// ProcessMadaPayment processes a Mada payment
func (client *MadaClient) ProcessPayment(orderID string, cardNumber string, expiryMonth int, expiryYear int, cvv string, amount float64) (bool, error) {
    if client.Sandbox {
        // In sandbox mode, simulate payment success
        return true, nil
    }
    
    // In production, make actual API call to Mada
    // Implementation would include:
    // - Card validation
    // - Payment processing
    // - Response handling
    // - Error handling
    
    paymentData := map[string]interface{}{
        "order_id":      orderID,
        "card_number":   cardNumber,
        "expiry_month":  expiryMonth,
        "expiry_year":   expiryYear,
        "cvv":           cvv,
        "amount":        amount,
        "currency":      "SAR",
        "return_url":    fmt.Sprintf("%s/api/v1/payments/return", config.BaseURL),
        "callback_url":  fmt.Sprintf("%s/api/v1/payments/callback", config.BaseURL),
    }
    
    jsonData, err := json.Marshal(paymentData)
    if err != nil {
        return false, err
    }
    
    req, err := http.NewRequest("POST", client.APIURL+"/process", strings.NewReader(string(jsonData)))
    if err != nil {
        return false, err
    }
    
    req.Header.Set("Content-Type", "application/json")
    req.Header.Set("Authorization", "Bearer "+client.APIKey)
    
    clientHTTP := &http.Client{Timeout: 30 * time.Second}
    resp, err := clientHTTP.Do(req)
    if err != nil {
        return false, err
    }
    defer resp.Body.Close()
    
    // Process response
    if resp.StatusCode == 200 {
        return true, nil
    }
    
    return false, fmt.Errorf("payment failed with status: %d", resp.StatusCode)
}

// GenerateSadadBill generates a Sadad bill for payment
func (client *SadadClient) GenerateBill(orderID string, amount float64, customerName string, customerID string) (string, error) {
    if client.Sandbox {
        // In sandbox mode, return a mock bill number
        return "SADAD" + uuid.New().String()[:8], nil
    }
    
    // In production, make actual API call to Sadad
    // Implementation would include:
    // - Bill generation
    // - Customer validation
    // - Amount validation
    // - Response handling
    
    billData := map[string]interface{}{
        "order_id":      orderID,
        "amount":        amount,
        "customer_name": customerName,
        "customer_id":   customerID,
        "due_date":      time.Now().AddDate(0, 0, 7).Format("2006-01-02"), // 7 days from now
        "currency":      "SAR",
        "description":   fmt.Sprintf("GoldCommerce order %s", orderID),
    }
    
    jsonData, err := json.Marshal(billData)
    if err != nil {
        return "", err
    }
    
    req, err := http.NewRequest("POST", client.APIURL+"/generate-bill", strings.NewReader(string(jsonData)))
    if err != nil {
        return "", err
    }
    
    req.Header.Set("Content-Type", "application/json")
    req.Header.Set("Authorization", "Bearer "+client.APIKey)
    
    clientHTTP := &http.Client{Timeout: 30 * time.Second}
    resp, err := clientHTTP.Do(req)
    if err != nil {
        return "", err
    }
    defer resp.Body.Close()
    
    // Process response to extract bill number
    var result map[string]interface{}
    if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
        return "", err
    }
    
    if billNumber, ok := result["bill_number"].(string); ok {
        return billNumber, nil
    }
    
    return "", fmt.Errorf("failed to generate Sadad bill")
}

// VerifySadadPayment verifies if a Sadad payment has been completed
func (client *SadadClient) VerifyPayment(billNumber string) (bool, error) {
    if client.Sandbox {
        // In sandbox mode, simulate payment verification
        return true, nil
    }
    
    // In production, make actual API call to verify payment
    req, err := http.NewRequest("GET", fmt.Sprintf("%s/verify-payment/%s", client.APIURL, billNumber), nil)
    if err != nil {
        return false, err
    }
    
    req.Header.Set("Authorization", "Bearer "+client.APIKey)
    
    clientHTTP := &http.Client{Timeout: 30 * time.Second}
    resp, err := clientHTTP.Do(req)
    if err != nil {
        return false, err
    }
    defer resp.Body.Close()
    
    // Process response
    var result map[string]interface{}
    if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
        return false, err
    }
    
    if status, ok := result["status"].(string); ok && status == "paid" {
        return true, nil
    }
    
    return false, nil
}
```

## Frontend Implementation

### Payment Components

#### Mada Payment Component
```vue
<!-- src/components/MadaPayment.vue -->
<template>
  <div class="mada-payment">
    <h3 class="text-xl font-semibold mb-4">{{ $t('checkout.mada') }}</h3>
    
    <form @submit.prevent="processMadaPayment">
      <div class="mb-4">
        <label class="block text-gray-700 font-bold mb-2" :for="cardNumber">
          {{ $t('checkout.card_number') }}
        </label>
        <input
          v-model="paymentData.cardNumber"
          class="w-full px-3 py-2 border border-gray-300 rounded-md"
          :placeholder="$t('checkout.card_number_placeholder')"
          type="text"
          maxlength="16"
          required
        >
      </div>
      
      <div class="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label class="block text-gray-700 font-bold mb-2" :for="expiryMonth">
            {{ $t('checkout.expiry_month') }}
          </label>
          <select
            v-model="paymentData.expiryMonth"
            class="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          >
            <option value="" disabled>{{ $t('checkout.select_month') }}</option>
            <option v-for="n in 12" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>
        
        <div>
          <label class="block text-gray-700 font-bold mb-2" :for="expiryYear">
            {{ $t('checkout.expiry_year') }}
          </label>
          <select
            v-model="paymentData.expiryYear"
            class="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          >
            <option value="" disabled>{{ $t('checkout.select_year') }}</option>
            <option v-for="year in futureYears" :key="year" :value="year">{{ year }}</option>
          </select>
        </div>
      </div>
      
      <div class="mb-6">
        <label class="block text-gray-700 font-bold mb-2" :for="cvv">
          {{ $t('checkout.cvv') }}
        </label>
        <input
          v-model="paymentData.cvv"
          class="w-full px-3 py-2 border border-gray-300 rounded-md"
          :placeholder="$t('checkout.cvv_placeholder')"
          type="password"
          maxlength="4"
          required
        >
      </div>
      
      <button
        type="submit"
        class="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded focus:outline-none focus:shadow-outline"
      >
        {{ $t('checkout.pay_now') }}
      </button>
    </form>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

export default {
  name: 'MadaPayment',
  props: {
    orderTotal: {
      type: Number,
      required: true
    },
    orderID: {
      type: String,
      required: true
    }
  },
  emits: ['payment-success', 'payment-error'],
  setup(props, { emit }) {
    const { t } = useI18n()
    
    const paymentData = ref({
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: ''
    })
    
    const futureYears = computed(() => {
      const currentYear = new Date().getFullYear()
      return Array.from({ length: 10 }, (_, i) => currentYear + i)
    })
    
    const processMadaPayment = async () => {
      // In a real implementation, this would call the API
      // For demo purposes, we'll simulate a successful payment
      console.log('Processing Mada payment:', {
        ...paymentData.value,
        orderID: props.orderID,
        amount: props.orderTotal
      })
      
      // Simulate API call
      try {
        // const response = await api.post('/payments/mada', {
        //   ...paymentData.value,
        //   order_id: props.orderID,
        //   amount: props.orderTotal
        // })
        
        // For demo, we'll just emit success
        emit('payment-success', {
          method: 'mada',
          orderID: props.orderID,
          amount: props.orderTotal
        })
      } catch (error) {
        console.error('Mada payment failed:', error)
        emit('payment-error', error.message)
      }
    }
    
    return {
      paymentData,
      futureYears,
      processMadaPayment,
      t
    }
  }
}
</script>
```

#### Sadad Payment Component
```vue
<!-- src/components/SadadPayment.vue -->
<template>
  <div class="sadad-payment">
    <h3 class="text-xl font-semibold mb-4">{{ $t('checkout.sadad') }}</h3>
    
    <div class="mb-6 bg-blue-50 border border-blue-200 rounded p-4">
      <p class="text-blue-700 mb-2">{{ $t('checkout.sadad_instructions') }}</p>
      <p class="text-sm text-gray-600">{{ $t('checkout.sadad_instructions_details') }}</p>
    </div>
    
    <div class="mb-6 flex items-center">
      <div class="flex-1">
        <p class="text-lg font-bold">{{ $t('checkout.order_total') }}: {{ orderTotal }} SAR</p>
      </div>
      <button
        @click="generateSadadBill"
        class="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
      >
        {{ $t('checkout.generate_bill') }}
      </button>
    </div>
    
    <!-- Bill details will appear after generation -->
    <div v-if="billDetails" class="bg-gray-100 p-4 rounded mb-4">
      <h4 class="font-bold mb-2">{{ $t('checkout.bill_details') }}</h4>
      <p><span class="font-semibold">{{ $t('checkout.bill_number') }}:</span> {{ billDetails.billNumber }}</p>
      <p><span class="font-semibold">{{ $t('checkout.amount') }}:</span> {{ billDetails.amount }} SAR</p>
      <p><span class="font-semibold">{{ $t('checkout.due_date') }}:</span> {{ billDetails.dueDate }}</p>
      <p class="mt-3">{{ $t('checkout.sadad_payment_instructions') }}</p>
    </div>
    
    <div v-if="verificationStatus" class="mb-4 p-4 rounded" :class="verificationClass">
      <p>{{ verificationMessage }}</p>
      <button
        v-if="verificationStatus === 'pending'"
        @click="verifySadadPayment"
        class="mt-2 bg-blue-500 hover:bg-blue-600 text-white font-medium py-1 px-3 rounded text-sm"
      >
        {{ $t('checkout.verify_payment') }}
      </button>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

export default {
  name: 'SadadPayment',
  props: {
    orderTotal: {
      type: Number,
      required: true
    },
    orderID: {
      type: String,
      required: true
    }
  },
  emits: ['payment-success', 'payment-pending', 'payment-error'],
  setup(props, { emit }) {
    const { t } = useI18n()
    
    const billDetails = ref(null)
    const verificationStatus = ref(null) // null, 'pending', 'paid', 'failed'
    
    const generateSadadBill = async () => {
      // In a real implementation, this would call the API
      // For demo purposes, we'll simulate bill generation
      console.log('Generating Sadad bill for order:', props.orderID)
      
      // Simulate API call
      try {
        // const response = await api.post('/payments/sadad', {
        //   order_id: props.orderID,
        //   amount: props.orderTotal
        // })
        
        // For demo, create mock bill details
        billDetails.value = {
          billNumber: 'SADAD' + Math.floor(10000000 + Math.random() * 90000000), // 8-digit random number
          amount: props.orderTotal,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(), // 7 days from now
        }
        
        verificationStatus.value = 'pending'
        emit('payment-pending', {
          method: 'sadad',
          orderID: props.orderID,
          billNumber: billDetails.value.billNumber
        })
      } catch (error) {
        console.error('Sadad bill generation failed:', error)
        emit('payment-error', error.message)
      }
    }
    
    const verifySadadPayment = async () => {
      // In a real implementation, this would call the API
      // For demo purposes, we'll simulate verification
      console.log('Verifying Sadad payment for bill:', billDetails.value.billNumber)
      
      // Simulate API call to verify payment
      try {
        // const response = await api.get(`/payments/sadad/verify/${billDetails.value.billNumber}`)
        
        // For demo, randomly decide if payment is completed
        const paymentCompleted = Math.random() > 0.3 // 70% chance of success
        
        if (paymentCompleted) {
          verificationStatus.value = 'paid'
          emit('payment-success', {
            method: 'sadad',
            orderID: props.orderID,
            billNumber: billDetails.value.billNumber
          })
        } else {
          verificationStatus.value = 'pending'
          emit('payment-pending', {
            method: 'sadad',
            orderID: props.orderID,
            billNumber: billDetails.value.billNumber
          })
        }
      } catch (error) {
        console.error('Sadad verification failed:', error)
        emit('payment-error', error.message)
      }
    }
    
    const verificationClass = computed(() => {
      if (!verificationStatus.value) return ''
      
      switch (verificationStatus.value) {
        case 'paid': return 'bg-green-100 border border-green-200 text-green-700'
        case 'failed': return 'bg-red-100 border border-red-200 text-red-700'
        case 'pending': return 'bg-yellow-100 border border-yellow-200 text-yellow-700'
        default: return ''
      }
    })
    
    const verificationMessage = computed(() => {
      if (!verificationStatus.value) return ''
      
      switch (verificationStatus.value) {
        case 'paid': return t('checkout.sadad_payment_paid')
        case 'failed': return t('checkout.sadad_payment_failed')
        case 'pending': return t('checkout.sadad_payment_pending')
        default: return ''
      }
    })
    
    return {
      billDetails,
      verificationStatus,
      generateSadadBill,
      verifySadadPayment,
      verificationClass,
      verificationMessage,
      t
    }
  }
}
</script>
```

## Security Considerations

### PCI Compliance
- Ensure all card data is encrypted
- Never store sensitive card data
- Use secure connections (HTTPS) for all payment operations
- Implement proper input validation

### Data Encryption
```go
package utils

import (
    "crypto/aes"
    "crypto/cipher"
    "crypto/rand"
    "encoding/hex"
    "errors"
    "io"
)

// Encrypt card data before transmission
func EncryptCardData(data string, key string) (string, error) {
    if len(key) != 32 {
        return "", errors.New("key must be 32 bytes for AES-256")
    }
    
    block, err := aes.NewCipher([]byte(key))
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
    
    ciphertext := gcm.Seal(nonce, nonce, []byte(data), nil)
    return hex.EncodeToString(ciphertext), nil
}

// Decrypt card data
func DecryptCardData(data string, key string) (string, error) {
    if len(key) != 32 {
        return "", errors.New("key must be 32 bytes for AES-256")
    }
    
    ciphertext, err := hex.DecodeString(data)
    if err != nil {
        return "", err
    }
    
    block, err := aes.NewCipher([]byte(key))
    if err != nil {
        return "", err
    }
    
    gcm, err := cipher.NewGCM(block)
    if err != nil {
        return "", err
    }
    
    nonceSize := gcm.NonceSize()
    if len(ciphertext) < nonceSize {
        return "", errors.New("ciphertext too short")
    }
    
    nonce, ciphertext := ciphertext[:nonceSize], ciphertext[nonceSize:]
    plaintext, err := gcm.Open(nil, nonce, ciphertext, nil)
    if err != nil {
        return "", err
    }
    
    return string(plaintext), nil
}
```

## Payment Verification and Status Tracking

### Background Job for Payment Verification
```go
package jobs

import (
    "log"
    "time"
    
    "gold-commerce/config"
    "gold-commerce/models"
    "gold-commerce/services"
)

// VerifySadadPayments checks for pending Sadad payments and verifies their status
func VerifySadadPayments() {
    ticker := time.NewTicker(5 * time.Minute) // Check every 5 minutes
    defer ticker.Stop()
    
    for range ticker.C {
        var pendingSadadOrders []models.Order
        if err := config.DB.Where("payment_method = ? AND payment_status = ?", "sadad", "pending").Find(&pendingSadadOrders).Error; err != nil {
            log.Printf("Error fetching pending Sadad orders: %v", err)
            continue
        }
        
        // Initialize Sadad client
        sadadClient := &services.SadadClient{
            APIKey:  config.SadadAPIKey,
            APIURL:  config.SadadAPIURL,
            Sandbox: config.SadadSandboxMode,
        }
        
        for _, order := range pendingSadadOrders {
            // Verify payment status
            isPaid, err := sadadClient.VerifyPayment(order.SadadBillNumber)
            if err != nil {
                log.Printf("Error verifying Sadad payment for order %d: %v", order.ID, err)
                continue
            }
            
            if isPaid {
                // Update order status
                order.PaymentStatus = "paid"
                order.Status = "confirmed" // Move to confirmed since payment is complete
                if err := config.DB.Save(&order).Error; err != nil {
                    log.Printf("Error updating order %d status: %v", order.ID, err)
                    continue
                }
                
                log.Printf("Sadad payment verified for order %d", order.ID)
            }
        }
    }
}
```

## Error Handling and Logging

### Payment Error Handling
```go
// In the payment handlers, implement comprehensive error handling
func (h *PaymentHandler) ProcessMadaPayment(c *gin.Context) {
    // ... validation code ...
    
    // In a real implementation, call Mada payment gateway API
    madaClient := &services.MadaClient{
        APIKey:  config.MadaAPIKey,
        APIURL:  config.MadaAPIURL,
        Sandbox: config.MadaSandboxMode,
    }
    
    paymentSuccess, err := madaClient.ProcessPayment(
        req.OrderID,
        req.CardNumber,
        req.ExpiryMonth,
        req.ExpiryYear,
        req.CVV,
        req.Amount,
    )
    
    if err != nil {
        log.Printf("Mada payment error for order %s: %v", req.OrderID, err)
        
        // Update order status to failed
        order.PaymentStatus = "failed"
        order.Status = "cancelled" // or keep as pending based on business logic
        if err := config.DB.Save(&order).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{
                "status":  "error",
                "message": "Failed to update order status after payment error",
            })
            return
        }
        
        c.JSON(http.StatusInternalServerError, gin.H{
            "status":  "error",
            "message": "Payment processing failed",
        })
        return
    }
    
    if paymentSuccess {
        // Update order payment status
        order.PaymentStatus = "paid"
        order.PaymentMethod = "mada"
        order.Status = "confirmed" // Move to confirmed since payment is complete
        
        if err := config.DB.Save(&order).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{
                "status":  "error", 
                "message": "Failed to update order payment status",
            })
            return
        }
        
        c.JSON(http.StatusOK, gin.H{
            "status":     "success",
            "message":    "Mada payment processed successfully",
            "order_id":   order.ID,
            "payment_id": "mada_payment_" + req.OrderID,
        })
    } else {
        // Handle failed payment
        order.PaymentStatus = "failed"
        if err := config.DB.Save(&order).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{
                "status":  "error",
                "message": "Failed to update order payment status after failed payment",
            })
            return
        }
        
        c.JSON(http.StatusPaymentRequired, gin.H{
            "status":  "failed",
            "message": "Mada payment declined",
        })
    }
}
```

## Integration with Order Processing

The payment system integrates with the order processing flow:
1. After successful payment, order status changes to "confirmed"
2. Inventory is reduced accordingly
3. If payment fails, order remains in "pending" or is cancelled
4. For Sadad, order remains "pending" until payment is verified