<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

include "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);
$nombre = isset($datos['nombre'])? trim($datos['nombre']):"";
$documento = isset($datos['documento'])? trim($datos['documento']):"";
$telefono = isset($datos['telefono'])? trim($datos['telefono']):"";
$correo = isset($datos['correo'])? trim($datos['correo']):"";

if (empty($nombre) || empty($documento)) {
    echo json_encode([
        "success" => false,
        "message" => "El nombre y documento son obligatorios"
    ]);
    exit;
}

// Verificar si el documento ya existe
$stmt = $conexion->prepare("SELECT id FROM pacientes WHERE documento = ?");
$stmt->bind_param("s", $documento);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows > 0) {
    echo json_encode([
        "success" => false,
        "message" => "Ya existe un paciente con este documento"
    ]);
    $stmt->close();
    exit;
}
$stmt->close();

$stmt = $conexion->prepare("INSERT INTO pacientes (nombre, documento, telefono, correo) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $nombre, $documento, $telefono, $correo);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Paciente creado correctamente"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Error al crear el paciente: " . $conexion->error
    ]);
}

$stmt->close();
$conexion->close();
?>
