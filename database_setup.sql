-- Script de configuración de base de datos para Clínica Odontológica
-- Ejecutar este script en phpMyAdmin o MySQL Workbench

-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS clinica_db;
USE clinica_db;

-- Crear tabla de pacientes
CREATE TABLE IF NOT EXISTS pacientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    documento VARCHAR(50) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    correo VARCHAR(100),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de citas
CREATE TABLE IF NOT EXISTS citas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    odontologo VARCHAR(100) NOT NULL,
    estado ENUM('pendiente', 'confirmada', 'cancelada') DEFAULT 'pendiente',
    observaciones TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
);

-- Insertar algunos datos de ejemplo (opcional)
INSERT INTO pacientes (nombre, documento, telefono, correo) VALUES
('Juan Pérez', '12345678', '3001234567', 'juan@email.com'),
('María García', '87654321', '3007654321', 'maria@email.com'),
('Carlos López', '11223344', '3009876543', 'carlos@email.com');

INSERT INTO citas (paciente_id, fecha, hora, odontologo, estado, observaciones) VALUES
(1, '2024-01-15', '09:00:00', 'Dr. García', 'confirmada', 'Limpieza dental'),
(2, '2024-01-16', '10:30:00', 'Dra. López', 'pendiente', 'Consulta general'),
(3, '2024-01-17', '14:00:00', 'Dra. Rodríguez', 'confirmada', 'Extracción molar');

-- Verificar que las tablas se crearon correctamente
SHOW TABLES;
SELECT COUNT(*) as total_pacientes FROM pacientes;
SELECT COUNT(*) as total_citas FROM citas;
