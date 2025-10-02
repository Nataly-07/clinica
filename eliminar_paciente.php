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

// Verificar si el paciente tiene citas
$stmt = $conexion->prepare("SELECT COUNT(*) as total FROM citas WHERE paciente_id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$resultado = $stmt->get_result();
$fila = $resultado->fetch_assoc();
$stmt->close();

if ($fila['total'] > 0) {
    echo json_encode([
        "success" => false,
        "mensaje" => "No se puede eliminar el paciente porque tiene " . $fila['total'] . " cita(s) asociada(s). Primero elimina las citas del paciente."
    ]);
    exit;
}

$sql = "DELETE FROM pacientes WHERE id = $id";
if ($conexion->query($sql)) {
    echo json_encode([
        "success" => true,
        "mensaje" => "Paciente eliminado correctamente"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "mensaje" => "Error al eliminar: " . $conexion->error
    ]);
}
?>
