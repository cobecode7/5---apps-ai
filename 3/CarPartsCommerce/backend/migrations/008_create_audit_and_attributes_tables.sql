-- Table: audit_logs
CREATE TABLE audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_id BIGINT,
  entity_type VARCHAR(64),
  entity_id BIGINT,
  action VARCHAR(64),
  payload JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: attributes
CREATE TABLE attributes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL, -- e.g., "make", "model", "year", "OEM number"
  description TEXT,
  data_type ENUM('text','number','boolean','json') DEFAULT 'text',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: product_attributes
CREATE TABLE product_attributes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NOT NULL,
  attribute_id BIGINT NOT NULL,
  value TEXT, -- attribute value
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pa_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_pa_attribute FOREIGN KEY (attribute_id) REFERENCES attributes(id)
);

-- Indexes
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id);
CREATE INDEX idx_product_attributes_product ON product_attributes(product_id);
CREATE INDEX idx_product_attributes_attribute ON product_attributes(attribute_id);

-- Insert common attributes for car parts
INSERT INTO attributes (name, description, data_type) VALUES
('make', 'Car manufacturer (e.g., Toyota, Ford)', 'text'),
('model', 'Car model (e.g., Camry, F-150)', 'text'),
('year', 'Manufacturing year', 'number'),
('engine_type', 'Engine type (e.g., V6, I4)', 'text'),
('oem_number', 'Original Equipment Manufacturer part number', 'text'),
('compatible_cars', 'Compatible car models (JSON array)', 'json'),
('warranty_period', 'Warranty period in months', 'number');