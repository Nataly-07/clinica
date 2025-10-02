<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

include "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);
$id = isset($datos['id']) ? intval($datos['id']) : 0;
$nombre = isset($datos['nombre']) ? trim($datos['nombre']) : "";
$documento = isset($datos['documento']) ? trim($datos['documento']) : "";
$telefono = isset($datos['telefono']) ? trim($datos['telefono']) : "";
$correo = isset($datos['correo']) ? trim($datos['correo']) : "";

// Validar que el ID sea positivo
if ($id <= 0) {
    echo json_encode([
        "success" => false,
        "mensaje" => "ID inválido"
    ]);
    exit;
}

if (empty($nombre) || empty($documento)) {
    echo json_encode([
        "success" => false,
        "mensaje" => "El nombre y documento son obligatorios"
    ]);
    exit;
}

// Verificar si el documento ya existe en otro paciente
$stmt = $conexion->prepare("SELECT id FROM pacientes WHERE documento = ? AND id != ?");
$stmt->bind_param("si", $documento, $id);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows > 0) {
    echo json_encode([
        "success" => false,
        "mensaje" => "Ya existe otro paciente con este documento"
    ]);
    $stmt->close();
    exit;
}
$stmt->close();

$sql = "UPDATE pacientes SET nombre = '$nombre', documento = '$documento', telefono = '$telefono', correo = '$correo' WHERE id = $id";
if ($conexion->query($sql)) {
    echo json_encode([
        "success" => true,
        "mensaje" => "Paciente actualizado correctamente"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "mensaje" => "Error al actualizar: " . $conexion->error
    ]);
}
?>
