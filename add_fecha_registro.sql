-- Agregar columna fecha_registro a la tabla pacientes existente
USE clinica_db;

-- Agregar la columna fecha_registro
ALTER TABLE pacientes 
ADD COLUMN fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Actualizar registros existentes con la fecha actual
UPDATE pacientes 
SET fecha_registro = NOW() 
WHERE fecha_registro IS NULL;
