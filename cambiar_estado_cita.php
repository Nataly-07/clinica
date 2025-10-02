<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

include "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);
$id = intval($datos['id']);
$estado = isset($datos['estado'])? trim($datos['estado']):"";

// Validar estado
if (!in_array($estado, ['pendiente', 'confirmada', 'cancelada'])) {
    echo json_encode([
        "success" => false,
        "message" => "Estado invalido"
    ]);
    exit;
}

$sql = "UPDATE citas SET estado = '$estado' WHERE id = $id";
if ($conexion->query($sql)) {
    echo json_encode([
        "success" => true,
        "message" => "Estado cambiado correctamente" 
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Error al cambiar el estado: " . $conexion->error
    ]);
}
?>
