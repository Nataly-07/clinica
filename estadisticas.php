<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

include "conexion.php";

try {
    // Contar total de pacientes
    $resultado = $conexion->query("SELECT COUNT(*) as total FROM pacientes");
    $totalPacientes = $resultado->fetch_assoc()['total'];
    
    // Contar total de citas
    $resultado = $conexion->query("SELECT COUNT(*) as total FROM citas");
    $totalCitas = $resultado->fetch_assoc()['total'];
    
    // Contar citas por estado
    $resultado = $conexion->query("SELECT estado, COUNT(*) as cantidad FROM citas GROUP BY estado");
    $citasPorEstado = [];
    while ($row = $resultado->fetch_assoc()) {
        $citasPorEstado[$row['estado']] = $row['cantidad'];
    }
    
    // Contar citas por odontólogo
    $resultado = $conexion->query("SELECT odontologo, COUNT(*) as cantidad FROM citas GROUP BY odontologo");
    $citasPorOdontologo = [];
    while ($row = $resultado->fetch_assoc()) {
        $citasPorOdontologo[$row['odontologo']] = $row['cantidad'];
    }
    
    // Citas de hoy
    $hoy = date('Y-m-d');
    $resultado = $conexion->query("SELECT COUNT(*) as total FROM citas WHERE fecha = '$hoy'");
    $citasHoy = $resultado->fetch_assoc()['total'];
    
    // Citas de esta semana
    $inicioSemana = date('Y-m-d', strtotime('monday this week'));
    $finSemana = date('Y-m-d', strtotime('sunday this week'));
    $resultado = $conexion->query("SELECT COUNT(*) as total FROM citas WHERE fecha BETWEEN '$inicioSemana' AND '$finSemana'");
    $citasEstaSemana = $resultado->fetch_assoc()['total'];
    
    // Citas próximas (próximos 7 días)
    $proximos7Dias = date('Y-m-d', strtotime('+7 days'));
    $resultado = $conexion->query("SELECT COUNT(*) as total FROM citas WHERE fecha BETWEEN '$hoy' AND '$proximos7Dias'");
    $citasProximas = $resultado->fetch_assoc()['total'];
    
    echo json_encode([
        'success' => true,
        'estadisticas' => [
            'totalPacientes' => (int)$totalPacientes,
            'totalCitas' => (int)$totalCitas,
            'citasPorEstado' => $citasPorEstado,
            'citasPorOdontologo' => $citasPorOdontologo,
            'citasHoy' => (int)$citasHoy,
            'citasEstaSemana' => (int)$citasEstaSemana,
            'citasProximas' => (int)$citasProximas
        ]
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'mensaje' => 'Error al obtener estadísticas: ' . $e->getMessage()
    ]);
}

$conexion->close();
?>




