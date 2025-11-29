-- Table: warehouses
CREATE TABLE warehouses (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  location JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: product_stocks
CREATE TABLE product_stocks (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NOT NULL,
  warehouse_id BIGINT NOT NULL,
  quantity INT DEFAULT 0,
  reserved INT DEFAULT 0, -- reserved for pending orders
  batch VARCHAR(128),
  serial VARCHAR(255),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ps_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_ps_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
);

-- Indexes
CREATE INDEX idx_product_stocks_product ON product_stocks(product_id);
CREATE INDEX idx_product_stocks_warehouse ON product_stocks(warehouse_id);