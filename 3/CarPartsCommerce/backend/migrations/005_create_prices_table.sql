-- Table: prices
CREATE TABLE prices (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT,
  currency VARCHAR(8) DEFAULT 'SAR',
  base_price DECIMAL(18,4) NOT NULL, -- supplier or base price
  markup_percent DECIMAL(5,2) DEFAULT 0, -- retailer markup
  discount_percent DECIMAL(5,2) DEFAULT 0,
  effective_from TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  effective_to TIMESTAMP NULL,
  created_by BIGINT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_prices_product FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Indexes
CREATE INDEX idx_prices_product ON prices(product_id);
CREATE INDEX idx_prices_effective_dates ON prices(effective_from, effective_to);