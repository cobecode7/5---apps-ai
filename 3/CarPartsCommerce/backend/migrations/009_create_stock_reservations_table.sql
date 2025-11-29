-- Table: stock_reservations
CREATE TABLE stock_reservations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  reservation_key VARCHAR(255) UNIQUE NOT NULL,
  product_id BIGINT NOT NULL,
  warehouse_id BIGINT NOT NULL,
  quantity INT NOT NULL,
  user_id BIGINT,
  order_id BIGINT,
  status ENUM('active','committed','released','expired') DEFAULT 'active',
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sr_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_sr_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
  CONSTRAINT fk_sr_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_sr_order FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- Indexes
CREATE INDEX idx_stock_reservations_reservation_key ON stock_reservations(reservation_key);
CREATE INDEX idx_stock_reservations_product_warehouse ON stock_reservations(product_id, warehouse_id);
CREATE INDEX idx_stock_reservations_expires_at ON stock_reservations(expires_at);
CREATE INDEX idx_stock_reservations_status ON stock_reservations(status);