<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

include "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);
$paciente_id = isset($datos['paciente_id'])? intval($datos['paciente_id']):0;
$fecha = isset($datos['fecha'])? trim($datos['fecha']):"";
$hora = isset($datos['hora'])? trim($datos['hora']):"";
$odontologo = isset($datos['odontologo'])? trim($datos['odontologo']):"";
$observaciones = isset($datos['observaciones'])? trim($datos['observaciones']):"";

if (empty($paciente_id) || empty($fecha) || empty($hora) || empty($odontologo)) {
    echo json_encode([
        "success" => false,
        "message" => "Todos los campos son obligatorios (paciente_id, fecha, hora, odontologo)"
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
        "message" => "El paciente no existe"
    ]);
    $stmt->close();
    exit;
}
$stmt->close();

// Verificar que no haya conflicto de horario
$stmt = $conexion->prepare("SELECT id FROM citas WHERE fecha = ? AND hora = ? AND odontologo = ? AND estado != 'cancelada'");
$stmt->bind_param("sss", $fecha, $hora, $odontologo);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows > 0) {
    echo json_encode([
        "success" => false,
        "message" => "Ya existe una cita en ese horario con ese odontólogo"
    ]);
    $stmt->close();
    exit;
}
$stmt->close();

$stmt = $conexion->prepare("INSERT INTO citas (paciente_id, fecha, hora, odontologo, observaciones) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("issss", $paciente_id, $fecha, $hora, $odontologo, $observaciones);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Cita creada correctamente"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Error al crear la cita: " . $conexion->error
    ]);
}

$stmt->close();
$conexion->close();
?>
