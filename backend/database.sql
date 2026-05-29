CREATE DATABASE IF NOT EXISTS arrendamiento_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE arrendamiento_db;

CREATE TABLE IF NOT EXISTS inquilinos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(100) NOT NULL,
  apellido     VARCHAR(100) NOT NULL,
  email        VARCHAR(150) NOT NULL,
  telefono     VARCHAR(20),
  propiedad    VARCHAR(200) NOT NULL,
  monto_mensual DECIMAL(10,2) NOT NULL,
  fecha_ingreso DATE NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS comprobantes (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  inquilino_id   INT NOT NULL,
  monto          DECIMAL(10,2) NOT NULL,
  fecha_pago     DATE NOT NULL,
  periodo        VARCHAR(50) NOT NULL,
  metodo_pago    ENUM('Efectivo','Transferencia','Depósito','Cheque') DEFAULT 'Efectivo',
  notas          TEXT,
  correo_enviado BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (inquilino_id) REFERENCES inquilinos(id) ON DELETE CASCADE
);

-- Datos de ejemplo
INSERT INTO inquilinos (nombre, apellido, email, telefono, propiedad, monto_mensual, fecha_ingreso)
VALUES
  ('Carlos', 'Mendoza', 'carlos@ejemplo.com', '5551234567', 'Casa Av. Principal #10', 3500.00, '2024-01-01'),
  ('Ana', 'García', 'ana@ejemplo.com', '5559876543', 'Apartamento B-2 Torre Norte', 2800.00, '2024-03-15');
