<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

echo "🔍 Probando conexión...\n";

// Incluir configuración
include "config.php";

echo "📋 Configuración cargada:\n";
echo "Servidor: " . $servidor . "\n";
echo "Usuario: " . $usuario . "\n";
echo "Base de datos: " . $base_datos . "\n";

// Intentar conexión
$conexion = new mysqli($servidor, $usuario, $contrasena, $base_datos);

if ($conexion->connect_error) {
    echo "❌ Error de conexión: " . $conexion->connect_error . "\n";
} else {
    echo "✅ Conexión exitosa!\n";
    
    // Verificar si la tabla pacientes existe
    $resultado = $conexion->query("SHOW TABLES LIKE 'pacientes'");
    if ($resultado->num_rows > 0) {
        echo "✅ Tabla 'pacientes' existe\n";
        
        // Contar pacientes
        $resultado = $conexion->query("SELECT COUNT(*) as total FROM pacientes");
        $row = $resultado->fetch_assoc();
        echo "📊 Total de pacientes: " . $row['total'] . "\n";
        
        // Listar algunos pacientes
        $resultado = $conexion->query("SELECT * FROM pacientes LIMIT 3");
        echo "👥 Primeros 3 pacientes:\n";
        while ($row = $resultado->fetch_assoc()) {
            echo "- " . $row['nombre'] . " (Doc: " . $row['documento'] . ")\n";
        }
    } else {
        echo "❌ Tabla 'pacientes' NO existe\n";
        echo "🔧 Ejecuta el script database_setup.sql\n";
    }
    
    $conexion->close();
}
?>
