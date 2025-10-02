<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

include "conexion.php";

try {
    $resultado = $conexion->query("SELECT * FROM pacientes ORDER BY nombre ASC");
    
    if (!$resultado) {
        throw new Exception("Error en la consulta: " . $conexion->error);
    }
    
    $pacientes = [];
    
    while ($fila = $resultado->fetch_assoc()) {
        $pacientes[] = $fila;
    }
    
    echo json_encode($pacientes);
    
} catch (Exception $e) {
    echo json_encode([
        "error" => true,
        "message" => $e->getMessage()
    ]);
}

$conexion->close();
?>