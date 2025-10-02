<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

include "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);
$id = isset($datos['id']) ? intval($datos['id']) : 0;
$paciente_id = isset($datos['paciente_id']) ? intval($datos['paciente_id']) : 0;
$fecha = isset($datos['fecha']) ? trim($datos['fecha']) : "";
$hora = isset($datos['hora']) ? trim($datos['hora']) : "";
$odontologo = isset($datos['odontologo']) ? trim($datos['odontologo']) : "";
$observaciones = isset($datos['observaciones']) ? trim($datos['observaciones']) : "";

// Validar que el ID sea positivo
if ($id <= 0) {
    echo json_encode([
        "success" => false,
        "mensaje" => "ID inválido"
    ]);
    exit;
}

// Validar campos obligatorios
if (empty($paciente_id) || empty($fecha) || empty($hora) || empty($odontologo)) {
    echo json_encode([
        "success" => false,
        "mensaje" => "Todos los campos son obligatorios (paciente_id, fecha, hora, odontologo)"
    ]);
    exit;
}

// Verificar que el paciente existe
$stmt = $conexion->prepare("SELECT id FROM pacientes WHERE id = ?");
$stmt->bind_param("i", $paciente_id);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows == 0) {
    echo json_encode([
        "success" => false,
        "mensaje" => "El paciente no existe"
    ]);
    $stmt->close();
    exit;
}
$stmt->close();

// Verificar que no haya conflicto de horario (excluyendo la cita actual)
$stmt = $conexion->prepare("SELECT id FROM citas WHERE fecha = ? AND hora = ? AND odontologo = ? AND id != ? AND estado != 'cancelada'");
$stmt->bind_param("sssi", $fecha, $hora, $odontologo, $id);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows > 0) {
    echo json_encode([
        "success" => false,
        "mensaje" => "Ya existe otra cita en ese horario con ese odontólogo"
    ]);
    $stmt->close();
    exit;
}
$stmt->close();

// Actualizar la cita
$stmt = $conexion->prepare("UPDATE citas SET paciente_id = ?, fecha = ?, hora = ?, odontologo = ?, observaciones = ? WHERE id = ?");
$stmt->bind_param("issssi", $paciente_id, $fecha, $hora, $odontologo, $observaciones, $id);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "mensaje" => "Cita actualizada correctamente"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "mensaje" => "Error al actualizar la cita: " . $conexion->error
    ]);
}

$stmt->close();
$conexion->close();
?>






