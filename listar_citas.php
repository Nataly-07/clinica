<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

include "conexion.php";

$resultado = $conexion->query("
    SELECT c.*, p.nombre as paciente_nombre, p.documento as paciente_documento, p.telefono as paciente_telefono
    FROM citas c 
    INNER JOIN pacientes p ON c.paciente_id = p.id 
    ORDER BY c.fecha ASC, c.hora ASC
");
$citas = [];

while ($fila = $resultado->fetch_assoc()) {
    $citas[] = $fila;
}

echo json_encode($citas);
?>
