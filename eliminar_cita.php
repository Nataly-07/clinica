<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

include "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);
$id = isset($datos['id']) ? intval($datos['id']) : 0;

// Validar que el ID sea positivo
if ($id <= 0) {
    echo json_encode([
        "success" => false,
        "mensaje" => "ID invalido"
    ]);
    exit;
}

$sql = "DELETE FROM citas WHERE id = $id";
if ($conexion->query($sql)) {
    echo json_encode([
        "success" => true,
        "mensaje" => "Cita eliminada correctamente"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "mensaje" => "Error al eliminar: " . $conexion->error
    ]);
}
?>
