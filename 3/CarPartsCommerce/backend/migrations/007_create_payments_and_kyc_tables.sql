-- Table: payments
CREATE TABLE payments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT,
  provider VARCHAR(64),
  provider_payment_id VARCHAR(255),
  amount DECIMAL(18,4),
  currency VARCHAR(8),
  status VARCHAR(64),
  metadata JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- Table: kyc_requests
CREATE TABLE kyc_requests (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT,
  order_id BIGINT,
  status ENUM('required','submitted','verified','rejected') DEFAULT 'required',
  reason TEXT,
  documents JSON, -- pointers to storage (S3 paths)
  submitted_at TIMESTAMP NULL,
  verified_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_kyc_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_kyc_order FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- Indexes
CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_kyc_requests_order ON kyc_requests(order_id);
CREATE INDEX idx_kyc_requests_status ON kyc_requests(status);