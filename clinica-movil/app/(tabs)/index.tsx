import React, { useState, useEffect } from "react";
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  TextInput, 
  Button, 
  FlatList, 
  Modal, 
  ScrollView,
  Alert,
  RefreshControl
} from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { obtenerPacientes, agregarPaciente, eliminarPaciente, actualizarPaciente } from "../../api";
import { obtenerCitas, agregarCita, eliminarCita, actualizarCita, cambiarEstadoCita, obtenerEstadisticas } from "../../api";

export default function HomeScreen() {
  // Estados para pacientes
  const [pacientes, setPacientes] = useState([]);
  const [modalPacienteVisible, setModalPacienteVisible] = useState(false);
  const [nuevoPaciente, setNuevoPaciente] = useState({
    nombre: "",
    documento: "",
    telefono: "",
    correo: ""
  });

  // Estados para citas
  const [citas, setCitas] = useState([]);
  const [modalCitaVisible, setModalCitaVisible] = useState(false);
  const [nuevaCita, setNuevaCita] = useState({
    paciente_id: "",
    fecha: "",
    hora: "",
    odontologo: "",
    observaciones: ""
  });

  // Estado para la pestaña activa
  const [tabActiva, setTabActiva] = useState("inicio");
  const [refreshing, setRefreshing] = useState(false);
  
  // Estado para estadísticas
  const [estadisticas, setEstadisticas] = useState(null);

  // Estados para edición
  const [modalEditarPacienteVisible, setModalEditarPacienteVisible] = useState(false);
  const [pacienteEditando, setPacienteEditando] = useState(null);
  const [modalEditarCitaVisible, setModalEditarCitaVisible] = useState(false);
  const [citaEditando, setCitaEditando] = useState(null);

  // Estados para confirmación de eliminación
  const [modalConfirmarEliminarVisible, setModalConfirmarEliminarVisible] = useState(false);
  const [pacienteAEliminar, setPacienteAEliminar] = useState(null);
  const [modalEliminarConCitasVisible, setModalEliminarConCitasVisible] = useState(false);
  const [citaAEliminar, setCitaAEliminar] = useState(null);
  const [modalConfirmarEliminarCitaVisible, setModalConfirmarEliminarCitaVisible] = useState(false);

  // Lista de odontólogos
  const odontologos = ["Dr. García", "Dra. López", "Dra. Rodríguez"];

  // Función para mostrar mensajes bonitos
  const mostrarMensajeBonito = (titulo, mensaje, tipo = "info") => {
    const iconos = {
      exito: "🎉",
      error: "❌",
      advertencia: "⚠️",
      info: "ℹ️"
    };
    
    Alert.alert(
      `${iconos[tipo]} ${titulo}`,
      mensaje,
      [{ text: "✅ Entendido", style: "default" }]
    );
  };

  // ========== FUNCIONES DE CARGA ==========
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    await Promise.all([cargarPacientes(), cargarCitas(), cargarEstadisticas()]);
  };

  const cargarPacientes = async () => {
    try {
      console.log("🔄 Cargando pacientes...");
      const data = await obtenerPacientes();
      console.log("📋 Pacientes cargados:", data);
      setPacientes(data);
    } catch (error) {
      console.error("❌ Error cargando pacientes:", error);
    }
  };

  const cargarCitas = async () => {
    try {
      const data = await obtenerCitas();
      setCitas(data);
    } catch (error) {
      console.error("Error cargando citas:", error);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const data = await obtenerEstadisticas();
      if (data.success || data.exito) {
        setEstadisticas(data.estadisticas);
      }
    } catch (error) {
      console.error("Error cargando estadísticas:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await cargarDatos();
    setRefreshing(false);
  };

  // ========== FUNCIONES PARA PACIENTES ==========
  const handleAgregarPaciente = async () => {
    if (!nuevoPaciente.nombre.trim() || !nuevoPaciente.documento.trim()) {
      mostrarMensajeBonito("Campos Requeridos", "El nombre y documento son obligatorios", "advertencia");
      return;
    }
    try {
      const data = await agregarPaciente(nuevoPaciente);
      if (data.success) {
        setPacientes([...pacientes, { ...nuevoPaciente, id: Date.now() }]);
        setNuevoPaciente({ nombre: "", documento: "", telefono: "", correo: "" });
        setModalPacienteVisible(false);
        mostrarMensajeBonito("Paciente Creado", "El paciente ha sido registrado exitosamente en el sistema", "exito");
      } else {
        mostrarMensajeBonito("Error al Crear", data.message, "error");
      }
    } catch (error) {
      console.error("Error agregando paciente:", error);
      mostrarMensajeBonito("Error de Conexión", "No se pudo conectar con el servidor. Verifica tu conexión a internet.", "error");
    }
  };

  const handleEliminarPaciente = async (id) => {
    const paciente = pacientes.find(p => p.id === id);
    if (paciente) {
      // Verificar si el paciente tiene citas
      const citasDelPaciente = citas.filter(c => c.paciente_id === id.toString());
      if (citasDelPaciente.length > 0) {
        setPacienteAEliminar(paciente);
        setModalEliminarConCitasVisible(true);
      } else {
        setPacienteAEliminar(paciente);
        setModalConfirmarEliminarVisible(true);
      }
    } else {
      mostrarMensajeBonito("Error", "Paciente no encontrado", "error");
    }
  };

  const confirmarEliminarPaciente = async () => {
    try {
      const data = await eliminarPaciente(pacienteAEliminar.id);
      if (data.success || data.exito) {
        setPacientes(pacientes.filter((paciente) => paciente.id !== pacienteAEliminar.id));
        mostrarMensajeBonito("Paciente Eliminado", `${pacienteAEliminar.nombre} ha sido eliminado del sistema exitosamente`, "exito");
      } else {
        if (data.mensaje.includes("citas asociadas")) {
          setModalConfirmarEliminarVisible(false);
          setModalEliminarConCitasVisible(true);
        } else {
          mostrarMensajeBonito("Error al Eliminar", data.mensaje, "error");
        }
      }
    } catch (error) {
      console.error("Error eliminando paciente:", error);
      mostrarMensajeBonito("Error de Conexión", "No se pudo conectar con el servidor. Intenta nuevamente.", "error");
    } finally {
      setModalConfirmarEliminarVisible(false);
      setPacienteAEliminar(null);
    }
  };

  const eliminarPacienteConCitas = async () => {
    try {
      // Primero eliminar todas las citas del paciente
      const citasDelPaciente = citas.filter(c => c.paciente_id === pacienteAEliminar.id.toString());
      for (const cita of citasDelPaciente) {
        const dataCita = await eliminarCita(cita.id);
        if (dataCita.exito) {
          console.log("✓ Cita eliminada:", cita.id);
        } else {
          console.log("✗ Error eliminando cita:", cita.id, dataCita.mensaje);
        }
      }
      // Ahora eliminar el paciente
      const data = await eliminarPaciente(pacienteAEliminar.id);
      if (data.success || data.exito) {
        setPacientes(pacientes.filter((paciente) => paciente.id !== pacienteAEliminar.id));
        setCitas(citas.filter((cita) => cita.paciente_id !== pacienteAEliminar.id.toString()));
        mostrarMensajeBonito("Paciente y Citas Eliminados", `${pacienteAEliminar.nombre} y sus citas han sido eliminados del sistema exitosamente`, "exito");
      } else {
        mostrarMensajeBonito("Error al Eliminar", data.mensaje, "error");
      }
    } catch (error) {
      console.error("Error eliminando paciente con citas:", error);
      mostrarMensajeBonito("Error de Conexión", "No se pudo conectar con el servidor. Intenta nuevamente.", "error");
    } finally {
      setModalEliminarConCitasVisible(false);
      setPacienteAEliminar(null);
    }
  };

  const cancelarEliminarPaciente = () => {
    setModalConfirmarEliminarVisible(false);
    setPacienteAEliminar(null);
  };

  const handleEditarPaciente = (paciente) => {
    setPacienteEditando(paciente);
    setModalEditarPacienteVisible(true);
  };

  const handleActualizarPaciente = async () => {
    if (!pacienteEditando.nombre.trim() || !pacienteEditando.documento.trim()) {
      mostrarMensajeBonito("Campos Requeridos", "El nombre y documento son obligatorios", "advertencia");
      return;
    }
    try {
      const data = await actualizarPaciente(pacienteEditando.id, {
        nombre: pacienteEditando.nombre,
        documento: pacienteEditando.documento,
        telefono: pacienteEditando.telefono,
        correo: pacienteEditando.correo
      });

      if (data.success || data.exito) {
        await cargarPacientes();
        setModalEditarPacienteVisible(false);
        setPacienteEditando(null);
        mostrarMensajeBonito("Paciente Actualizado", "La información del paciente ha sido actualizada exitosamente", "exito");
      } else {
        mostrarMensajeBonito("Error al Actualizar", data.mensaje, "error");
      }
    } catch (error) {
      console.error("Error actualizando paciente:", error);
      mostrarMensajeBonito("Error de Conexión", "No se pudo conectar con el servidor. Intenta nuevamente.", "error");
    }
  };

  // ========== FUNCIONES PARA CITAS ==========
  const handleAgregarCita = async () => {
    if (!nuevaCita.paciente_id || !nuevaCita.fecha || !nuevaCita.hora || !nuevaCita.odontologo) {
      mostrarMensajeBonito("Campos Requeridos", "Todos los campos son obligatorios: paciente, fecha, hora y odontólogo", "advertencia");
      return;
    }

    // Validar que la fecha sea válida (no puede ser hoy o anterior)
    if (!validarFecha(nuevaCita.fecha)) {
      mostrarMensajeBonito("Fecha Inválida", "No se pueden agendar citas para hoy o fechas anteriores. Solo a partir de mañana.", "error");
      return;
    }
    try {
      const data = await agregarCita(nuevaCita);
      
      if (data.success) {
        await cargarCitas(); // Recargar citas para obtener la información del paciente
        setNuevaCita({ paciente_id: "", fecha: "", hora: "", odontologo: "", observaciones: "" });
        setModalCitaVisible(false);
        mostrarMensajeBonito("Cita Creada", "La cita médica ha sido programada exitosamente", "exito");
      } else {
        mostrarMensajeBonito("Error al Crear Cita", data.message, "error");
      }
    } catch (error) {
      console.error("Error en handleAgregarCita:", error);
      mostrarMensajeBonito("Error de Conexión", "No se pudo conectar con el servidor. Verifica tu conexión a internet.", "error");
    }
  };

  const handleEliminarCita = async (id) => {
    const cita = citas.find(c => c.id === id);
    const infoCita = cita ? `${cita.paciente_nombre} - ${formatDate(cita.fecha)} ${cita.hora}` : "esta cita";
    
    if (cita) {
      setCitaAEliminar(cita);
      setModalConfirmarEliminarCitaVisible(true);
    } else {
      mostrarMensajeBonito("Error", "Cita no encontrada", "error");
    }
  };

  const confirmarEliminarCita = async () => {
    try {
      const data = await eliminarCita(citaAEliminar.id);
      if (data.success || data.exito) {
        setCitas(citas.filter((cita) => cita.id !== citaAEliminar.id));
        mostrarMensajeBonito("Cita Eliminada", "La cita médica ha sido eliminada del sistema exitosamente", "exito");
      } else {
        mostrarMensajeBonito("Error al Eliminar", data.mensaje, "error");
      }
    } catch (error) {
      console.error("Error eliminando cita:", error);
      mostrarMensajeBonito("Error de Conexión", "No se pudo conectar con el servidor. Intenta nuevamente.", "error");
    } finally {
      setModalConfirmarEliminarCitaVisible(false);
      setCitaAEliminar(null);
    }
  };

  const cancelarEliminarCita = () => {
    setModalConfirmarEliminarCitaVisible(false);
    setCitaAEliminar(null);
  };

  const handleEditarCita = (cita) => {
    setCitaEditando(cita);
    setModalEditarCitaVisible(true);
  };

  const handleActualizarCita = async () => {
    console.log("🔄 Iniciando actualización de cita...");
    console.log("📋 Datos de la cita a actualizar:", citaEditando);
    
    if (!citaEditando.paciente_id || !citaEditando.fecha || !citaEditando.hora || !citaEditando.odontologo) {
      console.log("❌ Campos faltantes detectados");
      mostrarMensajeBonito("Campos Requeridos", "Todos los campos son obligatorios: paciente, fecha, hora y odontólogo", "advertencia");
      return;
    }

    // Validar que la fecha sea válida (no puede ser hoy o anterior)
    if (!validarFecha(citaEditando.fecha)) {
      console.log("❌ Fecha inválida detectada");
      mostrarMensajeBonito("Fecha Inválida", "No se pueden agendar citas para hoy o fechas anteriores. Solo a partir de mañana.", "error");
      return;
    }
    
    try {
      console.log("📤 Enviando datos al servidor...");
      const data = await actualizarCita(citaEditando.id, {
        paciente_id: citaEditando.paciente_id,
        fecha: citaEditando.fecha,
        hora: citaEditando.hora,
        odontologo: citaEditando.odontologo,
        observaciones: citaEditando.observaciones
      });

      console.log("📥 Respuesta del servidor:", data);

      if (data.success || data.exito) {
        console.log("✅ Cita actualizada exitosamente");
        await cargarCitas();
        setModalEditarCitaVisible(false);
        setCitaEditando(null);
        mostrarMensajeBonito("Cita Actualizada", "La información de la cita médica ha sido actualizada exitosamente", "exito");
      } else {
        console.log("❌ Error en la respuesta del servidor:", data.mensaje);
        mostrarMensajeBonito("Error al Actualizar", data.mensaje, "error");
      }
    } catch (error) {
      console.error("❌ Error actualizando cita:", error);
      mostrarMensajeBonito("Error de Conexión", "No se pudo conectar con el servidor. Intenta nuevamente.", "error");
    }
  };

  const handleCambiarEstadoCita = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === "pendiente" ? "confirmada" : "pendiente";
    try {
      const data = await cambiarEstadoCita(id, nuevoEstado);
      if (data.success) {
        setCitas(citas.map(cita =>
          cita.id === id ? { ...cita, estado: nuevoEstado } : cita
        ));
        mostrarMensajeBonito("Estado Actualizado", `La cita ha sido ${nuevoEstado === "confirmada" ? "confirmada" : "marcada como pendiente"}`, "exito");
      } else {
        mostrarMensajeBonito("Error al Cambiar Estado", data.message, "error");
      }
    } catch (error) {
      console.error("Error cambiando estado de cita:", error);
      mostrarMensajeBonito("Error de ConexiÃ³n", "No se pudo conectar con el servidor. Intenta nuevamente.", "error");
    }
  };

  // ========== FUNCIONES DE UTILIDAD ==========
  const getEstadoColor = (estado) => {
    switch (estado) {
      case "pendiente": return "#3B82F6"; // azul vibrante para pendientes
      case "confirmada": return "#059669"; // verde esmeralda para confirmadas
      case "cancelada": return "#DC2626"; // rojo elegante para canceladas
      default: return "#64748B"; // gris azulado
    }
  };

  const formatDate = (fecha) => {
    const date = new Date(fecha);
    return date.toLocaleDateString("es-ES");
  };

  // Generar horarios de 6:00 AM a 6:00 PM
  const generarHorarios = () => {
    const horarios = [];
    for (let hora = 6; hora <= 18; hora++) {
      const horaFormateada = hora.toString().padStart(2, '0');
      const hora12 = hora > 12 ? hora - 12 : hora === 0 ? 12 : hora;
      const ampm = hora >= 12 ? 'PM' : 'AM';
      const horaDisplay = `${hora12}:00 ${ampm}`;
      horarios.push({
        value: `${horaFormateada}:00`,
        label: horaDisplay
      });
    }
    return horarios;
  };

  // Obtener fecha mínima (mañana)
  const obtenerFechaMinima = () => {
    const manana = new Date();
    manana.setDate(manana.getDate() + 1);
    return manana.toISOString().split('T')[0];
  };

  // Validar si la fecha es vÃ¡lida (no puede ser hoy o anterior)
  const validarFecha = (fecha) => {
    const fechaSeleccionada = new Date(fecha);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return fechaSeleccionada > hoy;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>🦷 Clínica Odontológica</Text>
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tabActiva === "inicio" && styles.tabActiva]}
            onPress={() => setTabActiva("inicio")}
          >
            <Text style={[styles.tabText, tabActiva === "inicio" && styles.tabTextActiva]}>
              🏠 Inicio
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tabActiva === "pacientes" && styles.tabActiva]}
            onPress={() => setTabActiva("pacientes")}
          >
            <Text style={[styles.tabText, tabActiva === "pacientes" && styles.tabTextActiva]}>
              👥 Pacientes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tabActiva === "citas" && styles.tabActiva]}
            onPress={() => setTabActiva("citas")}
          >
            <Text style={[styles.tabText, tabActiva === "citas" && styles.tabTextActiva]}>
              📅 Citas
            </Text>
          </TouchableOpacity>
        </View>

      {/* Contenido de Inicio - Estadísticas */}
      {tabActiva === "inicio" && (
        <View style={styles.tabContent}>
          <ScrollView 
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {estadisticas && (
              <>
                {/* Tarjetas principales con gradientes reales */}
                <View style={styles.estadisticasContainer}>
                  <LinearGradient
                    colors={['#3B82F6', '#1D4ED8']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    style={styles.estadisticaCard}
                  >
                    <Text style={styles.estadisticaNumero}>{estadisticas.totalPacientes}</Text>
                    <Text style={styles.estadisticaLabel}>👥 Pacientes</Text>
                  </LinearGradient>
                  <LinearGradient
                    colors={['#2563EB', '#1E40AF']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    style={styles.estadisticaCard}
                  >
                    <Text style={styles.estadisticaNumero}>{estadisticas.totalCitas}</Text>
                    <Text style={styles.estadisticaLabel}>📅 Citas</Text>
                  </LinearGradient>
                </View>

                {/* Citas de hoy */}
                <View style={styles.seccionEstadisticas}>
                  <Text style={styles.seccionTitulo}>📊 Citas de Hoy</Text>
                  <LinearGradient
                    colors={['#1E40AF', '#1E3A8A']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    style={styles.estadisticaCardGrande}
                  >
                    <Text style={styles.estadisticaNumeroGrande}>{estadisticas.citasHoy}</Text>
                    <Text style={styles.estadisticaLabelGrande}>Citas programadas para hoy</Text>
                  </LinearGradient>
                </View>

                {/* Citas por estado */}
                <View style={styles.seccionEstadisticas}>
                  <Text style={styles.seccionTitulo}>📈 Estado de Citas</Text>
                  <View style={styles.estadisticasContainer}>
                    <LinearGradient
                      colors={['#0891B2', '#0E7490']}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                      style={styles.estadisticaCard}
                    >
                      <Text style={styles.estadisticaNumero}>{estadisticas.citasPorEstado.pendiente || 0}</Text>
                      <Text style={styles.estadisticaLabel}>⏳ Pendientes</Text>
                    </LinearGradient>
                    <LinearGradient
                      colors={['#059669', '#047857']}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                      style={styles.estadisticaCard}
                    >
                      <Text style={styles.estadisticaNumero}>{estadisticas.citasPorEstado.confirmada || 0}</Text>
                      <Text style={styles.estadisticaLabel}>✅ Confirmadas</Text>
                    </LinearGradient>
                    <LinearGradient
                      colors={['#DC2626', '#B91C1C']}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                      style={styles.estadisticaCard}
                    >
                      <Text style={styles.estadisticaNumero}>{estadisticas.citasPorEstado.cancelada || 0}</Text>
                      <Text style={styles.estadisticaLabel}>❌ Canceladas</Text>
                    </LinearGradient>
                  </View>
                </View>

                {/* Citas por odontólogo */}
                <View style={styles.seccionEstadisticas}>
                  <Text style={styles.seccionTitulo}>👨‍⚕️ Citas por Odontólogo</Text>
                  {Object.entries(estadisticas.citasPorOdontologo).map(([odontologo, cantidad]) => (
                    <View key={odontologo} style={styles.odontologoCard}>
                      <Text style={styles.odontologoNombre}>{odontologo}</Text>
                      <Text style={styles.odontologoCantidad}>{cantidad} citas</Text>
                    </View>
                  ))}
                </View>

                {/* Resumen semanal */}
                <View style={styles.seccionEstadisticas}>
                  <Text style={styles.seccionTitulo}>📅 Resumen Semanal</Text>
                  <View style={styles.estadisticasContainer}>
                    <LinearGradient
                      colors={['#1D4ED8', '#1E3A8A']}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                      style={styles.estadisticaCard}
                    >
                      <Text style={styles.estadisticaNumero}>{estadisticas.citasEstaSemana}</Text>
                      <Text style={styles.estadisticaLabel}>Esta Semana</Text>
                    </LinearGradient>
                    <LinearGradient
                      colors={['#2563EB', '#1D4ED8']}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                      style={styles.estadisticaCard}
                    >
                      <Text style={styles.estadisticaNumero}>{estadisticas.citasProximas}</Text>
                      <Text style={styles.estadisticaLabel}>Próximos 7 días</Text>
                    </LinearGradient>
                  </View>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      )}

      {/* Contenido de Pacientes */}
      {tabActiva === "pacientes" && (
        <View style={styles.tabContent}>
          <Button
            title="➕ Agregar Paciente"
            onPress={() => setModalPacienteVisible(true)}
            color="#3B82F6"
          />
          <FlatList
            data={pacientes}
            keyExtractor={(item) => item.id.toString()}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            renderItem={({ item }) => (
              <View style={styles.itemContainer}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitulo}>{item.nombre}</Text>
                  <Text style={styles.itemSubtitulo}>Doc: {item.documento}</Text>
                  {item.telefono && <Text style={styles.itemDetalle}>📞 {item.telefono}</Text>}
                  {item.correo && <Text style={styles.itemDetalle}>✉️ {item.correo}</Text>}
                </View>
                <View style={styles.botones}>
                  <TouchableOpacity
                    style={[styles.botonAccion, { backgroundColor: "#3B82F6" }]}
                    onPress={() => handleEditarPaciente(item)}
                  >
                    <Text style={styles.iconoBoton}>✏️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.botonAccion, { backgroundColor: "#DC2626" }]}
                    onPress={() => handleEliminarPaciente(item.id)}
                  >
                    <Text style={styles.iconoBoton}>🗑</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </View>
      )}

      {/* Contenido de Citas */}
      {tabActiva === "citas" && (
        <View style={styles.tabContent}>
          <Button
            title="📅 Agregar Cita"
            onPress={() => setModalCitaVisible(true)}
            color="#3B82F6"
          />
          <FlatList
            data={citas}
            keyExtractor={(item) => item.id.toString()}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            renderItem={({ item }) => (
              <View style={styles.itemContainer}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitulo}>{item.paciente_nombre}</Text>
                  <Text style={styles.itemSubtitulo}>
                    📅 {formatDate(item.fecha)} - 🕐 {item.hora}
                  </Text>
                  <Text style={styles.itemDetalle}>👨‍⚕️ {item.odontologo}</Text>
                  {item.observaciones && (
                    <Text style={styles.itemDetalle}>📝 {item.observaciones}</Text>
                  )}
                </View>
                <View style={styles.botones}>
                  <View style={[styles.estadoBadge, { backgroundColor: getEstadoColor(item.estado) }]}>
                    <Text style={styles.estadoText}>{item.estado.toUpperCase()}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.botonAccion, { backgroundColor: "#3B82F6" }]}
                    onPress={() => handleEditarCita(item)}
                  >
                    <Text style={styles.iconoBoton}>✏️</Text>
                  </TouchableOpacity>
                  {item.estado === "pendiente" && (
                    <TouchableOpacity
                      style={[styles.botonAccion, { backgroundColor: "#059669" }]}
                      onPress={() => handleCambiarEstadoCita(item.id, item.estado)}
                    >
                      <Text style={styles.iconoBoton}>✅</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[styles.botonAccion, { backgroundColor: "#DC2626" }]}
                    onPress={() => handleEliminarCita(item.id)}
                  >
                    <Text style={styles.iconoBoton}>🗑</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </View>
      )}

      {/* Modal para agregar paciente */}
      <Modal
        visible={modalPacienteVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitulo}>👤 Nuevo Paciente</Text>
          <TextInput
            style={styles.input}
            placeholder="Nombre completo"
            value={nuevoPaciente.nombre}
            onChangeText={(text) => setNuevoPaciente({ ...nuevoPaciente, nombre: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Número de documento"
            value={nuevoPaciente.documento}
            onChangeText={(text) => setNuevoPaciente({ ...nuevoPaciente, documento: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Teléfono"
            value={nuevoPaciente.telefono}
            onChangeText={(text) => setNuevoPaciente({ ...nuevoPaciente, telefono: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Correo electrónico"
            value={nuevoPaciente.correo}
            onChangeText={(text) => setNuevoPaciente({ ...nuevoPaciente, correo: text })}
          />
          <View style={styles.modalBotones}>
            <Button
              title="Cancelar"
              onPress={() => setModalPacienteVisible(false)}
              color="gray"
            />
            <Button
              title="💾 Guardar"
              onPress={handleAgregarPaciente}
              color="#3B82F6"
            />
          </View>
        </View>
      </Modal>

      {/* Modal para editar paciente */}
      <Modal
        visible={modalEditarPacienteVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitulo}>✏️ Editar Paciente</Text>
          <TextInput
            style={styles.input}
            placeholder="Nombre completo"
            value={pacienteEditando?.nombre || ""}
            onChangeText={(text) => setPacienteEditando({ ...pacienteEditando, nombre: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Número de documento"
            value={pacienteEditando?.documento || ""}
            onChangeText={(text) => setPacienteEditando({ ...pacienteEditando, documento: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Teléfono"
            value={pacienteEditando?.telefono || ""}
            onChangeText={(text) => setPacienteEditando({ ...pacienteEditando, telefono: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Correo electrónico"
            value={pacienteEditando?.correo || ""}
            onChangeText={(text) => setPacienteEditando({ ...pacienteEditando, correo: text })}
          />
          <View style={styles.modalBotones}>
            <Button
              title="🚫 Cancelar"
              onPress={() => {
                setModalEditarPacienteVisible(false);
                setPacienteEditando(null);
              }}
              color="gray"
            />
            <Button
              title="✅ Guardar"
              onPress={handleActualizarPaciente}
              color="#3B82F6"
            />
          </View>
        </View>
      </Modal>

      {/* Modal de confirmaciÃ³n para eliminar paciente */}
      <Modal
        visible={modalConfirmarEliminarVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelarEliminarPaciente}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalConfirmacion}>
            <Text style={styles.modalTituloConfirmacion}>🗑 Confirmar Eliminación</Text>
            <Text style={styles.modalMensaje}>
              ¿Estás seguro de que quieres eliminar a{" "}
              <Text style={styles.nombreDestacado}>
                {pacienteAEliminar?.nombre}
              </Text>?
            </Text>
            <Text style={styles.modalAdvertencia}>
              ⚠️ Esta acción no se puede deshacer.
            </Text>
            <View style={styles.modalBotonesConfirmacion}>
              <TouchableOpacity
                style={[styles.botonConfirmacion, styles.botonCancelar]}
                onPress={cancelarEliminarPaciente}
              >
                <Text style={styles.textoBotonCancelar}>🚫 Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.botonConfirmacion, styles.botonEliminar]}
                onPress={confirmarEliminarPaciente}
              >
                <Text style={styles.textoBotonEliminar}>✅ Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de confirmaciÃ³n para eliminar cita */}
      <Modal
        visible={modalConfirmarEliminarCitaVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelarEliminarCita}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalConfirmacion}>
            <Text style={styles.modalTituloConfirmacion}>🗑 Confirmar Eliminación</Text>
            <Text style={styles.modalMensaje}>
              ¿Estás seguro de que quieres eliminar la cita de{" "}
              <Text style={styles.nombreDestacado}>
                {citaAEliminar?.paciente_nombre}
              </Text>?
            </Text>
            <Text style={styles.modalDetalleCita}>
              📅 {citaAEliminar?.fecha} - 🕐 {citaAEliminar?.hora}
            </Text>
            <Text style={styles.modalAdvertencia}>
              ⚠️ Esta acción no se puede deshacer.
            </Text>
            <View style={styles.modalBotonesConfirmacion}>
              <TouchableOpacity
                style={[styles.botonConfirmacion, styles.botonCancelar]}
                onPress={cancelarEliminarCita}
              >
                <Text style={styles.textoBotonCancelar}>🚫 Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.botonConfirmacion, styles.botonEliminar]}
                onPress={confirmarEliminarCita}
              >
                <Text style={styles.textoBotonEliminar}>✅ Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal especial para eliminar paciente con citas */}
      <Modal
        visible={modalEliminarConCitasVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalEliminarConCitasVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalConfirmacion}>
            <Text style={styles.modalTituloConfirmacion}>⚠️ Paciente con Citas</Text>
            <Text style={styles.modalMensaje}>
              <Text style={styles.nombreDestacado}>
                {pacienteAEliminar?.nombre}
              </Text>{" "}
              tiene{" "}
              <Text style={styles.numeroCitas}>
                {citas.filter(c => c.paciente_id === pacienteAEliminar?.id.toString()).length}
              </Text>{" "}
              cita(s) médica(s) registrada(s).
            </Text>
            <View style={styles.listaCitas}>
              {citas
                .filter(c => c.paciente_id === pacienteAEliminar?.id.toString())
                .map((cita, index) => (
                  <Text key={index} style={styles.detalleCita}>
                    📅 {formatDate(cita.fecha)} - 🕐 {cita.hora} - 👨‍⚕️ {cita.odontologo}
                  </Text>
                ))}
            </View>
            <Text style={styles.modalAdvertencia}>
              ⚠️ Si eliminas este paciente, también se eliminarán todas sus citas.
            </Text>
            <View style={styles.modalBotonesConfirmacion}>
              <TouchableOpacity
                style={[styles.botonConfirmacion, styles.botonCancelar]}
                onPress={() => {
                  setModalEliminarConCitasVisible(false);
                  setPacienteAEliminar(null);
                }}
              >
                <Text style={styles.textoBotonCancelar}>🚫 Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.botonConfirmacion, styles.botonEliminar]}
                onPress={eliminarPacienteConCitas}
              >
                <Text style={styles.textoBotonEliminar}>🗑 Eliminar Todo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para agregar cita */}
      <Modal
        visible={modalCitaVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitulo}>📅 Nueva Cita</Text>
          <ScrollView>
            <Text style={styles.label}>Paciente:</Text>
            <View style={styles.pickerContainer}>
              {pacientes.map((paciente) => (
                <TouchableOpacity
                  key={paciente.id}
                  style={[
                    styles.pickerOption,
                    nuevaCita.paciente_id === paciente.id.toString() && styles.pickerOptionSeleccionada
                  ]}
                  onPress={() => setNuevaCita({ ...nuevaCita, paciente_id: paciente.id.toString() })}
                >
                  <Text>{paciente.nombre} ({paciente.documento})</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Fecha:</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={nuevaCita.fecha}
              onChangeText={(text) => setNuevaCita({ ...nuevaCita, fecha: text })}
            />
            {nuevaCita.fecha && !validarFecha(nuevaCita.fecha) && (
              <Text style={styles.errorText}>⚠️ Solo se permiten citas a partir de mañana</Text>
            )}
            <Text style={styles.label}>Hora:</Text>
            <View style={styles.pickerContainer}>
              {generarHorarios().map((horario) => (
                <TouchableOpacity
                  key={horario.value}
                  style={[
                    styles.pickerOption,
                    nuevaCita.hora === horario.value && styles.pickerOptionSeleccionada
                  ]}
                  onPress={() => setNuevaCita({ ...nuevaCita, hora: horario.value })}
                >
                  <Text>{horario.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Odontólogo:</Text>
            <View style={styles.pickerContainer}>
              {odontologos.map((odontologo) => (
                <TouchableOpacity
                  key={odontologo}
                  style={[
                    styles.pickerOption,
                    nuevaCita.odontologo === odontologo && styles.pickerOptionSeleccionada
                  ]}
                  onPress={() => setNuevaCita({ ...nuevaCita, odontologo })}
                >
                  <Text>{odontologo}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Observaciones:</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Observaciones adicionales (opcional)"
              value={nuevaCita.observaciones}
              onChangeText={(text) => setNuevaCita({ ...nuevaCita, observaciones: text })}
              multiline
              numberOfLines={3}
            />
          </ScrollView>
          <View style={styles.modalBotones}>
            <Button
              title="Cancelar"
              onPress={() => setModalCitaVisible(false)}
              color="gray"
            />
            <Button
              title="✅ Guardar"
              onPress={handleAgregarCita}
              color="#3B82F6"
            />
          </View>
        </View>
      </Modal>

      {/* Modal para editar cita */}
      <Modal
        visible={modalEditarCitaVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitulo}>📝 Editar Cita</Text>
          <ScrollView>
            <Text style={styles.label}>Paciente:</Text>
            <View style={styles.pickerContainer}>
              {pacientes.map((paciente) => (
                <TouchableOpacity
                  key={paciente.id}
                  style={[
                    styles.pickerOption,
                    citaEditando?.paciente_id === paciente.id.toString() && styles.pickerOptionSeleccionada
                  ]}
                  onPress={() => setCitaEditando({ ...citaEditando, paciente_id: paciente.id.toString() })}
                >
                  <Text>{paciente.nombre} ({paciente.documento})</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Fecha:</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={citaEditando?.fecha || ""}
              onChangeText={(text) => setCitaEditando({ ...citaEditando, fecha: text })}
            />
            {citaEditando?.fecha && !validarFecha(citaEditando.fecha) && (
              <Text style={styles.errorText}>⚠️ Solo se permiten citas a partir de mañana</Text>
            )}
            <Text style={styles.label}>Hora:</Text>
            <View style={styles.pickerContainer}>
              {generarHorarios().map((horario) => (
                <TouchableOpacity
                  key={horario.value}
                  style={[
                    styles.pickerOption,
                    citaEditando?.hora === horario.value && styles.pickerOptionSeleccionada
                  ]}
                  onPress={() => setCitaEditando({ ...citaEditando, hora: horario.value })}
                >
                  <Text>{horario.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Odontólogo:</Text>
            <View style={styles.pickerContainer}>
              {odontologos.map((odontologo) => (
                <TouchableOpacity
                  key={odontologo}
                  style={[
                    styles.pickerOption,
                    citaEditando?.odontologo === odontologo && styles.pickerOptionSeleccionada
                  ]}
                  onPress={() => setCitaEditando({ ...citaEditando, odontologo })}
                >
                  <Text>{odontologo}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Observaciones:</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Observaciones adicionales (opcional)"
              value={citaEditando?.observaciones || ""}
              onChangeText={(text) => setCitaEditando({ ...citaEditando, observaciones: text })}
              multiline
              numberOfLines={3}
            />
          </ScrollView>
          <View style={styles.modalBotones}>
            <Button
              title="🚫 Cancelar"
              onPress={() => {
                setModalEditarCitaVisible(false);
                setCitaEditando(null);
              }}
              color="gray"
            />
            <Button
              title="💾 Guardar"
              onPress={handleActualizarCita}
              color="#3B82F6"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F8FAFC", // Un fondo más suave y elegante
    paddingTop: 50,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 18,
    textAlign: "center",
    color: "#1E40AF", // Azul más profundo y elegante
    textShadowColor: "rgba(30, 64, 175, 0.2)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  tabs: {
    flexDirection: "row",
    marginBottom: 18,
    backgroundColor: "#E0E7FF", // Azul muy claro para el fondo de tabs
    borderRadius: 14,
    padding: 4,
    shadowColor: "#1E40AF",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  tabActiva: {
    backgroundColor: "#3B82F6", // Azul vibrante para tab activa
    shadowColor: "#3B82F6",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B", // Gris azulado para tabs inactivas
  },
  tabTextActiva: {
    color: "#FFFFFF",
  },
  tabContent: {
    flex: 1,
  },
  itemContainer: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    marginBottom: 12,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderLeftWidth: 5,
    borderLeftColor: "#3B82F6",
    shadowColor: "#1E40AF",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 5,
  },
  itemSubtitulo: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 3,
  },
  itemDetalle: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 2,
  },
  botones: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  botonAccion: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  iconoBoton: {
    fontSize: 18,
    color: "white",
  },
  estadoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  estadoText: {
    color: "white",
    fontSize: 11,
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: "#FFFFFF",
  },
  modalTitulo: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#1E40AF",
  },
  input: {
    borderWidth: 2,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 14,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: "#F8FAFC",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#1E293B",
  },
  pickerContainer: {
    marginBottom: 15,
  },
  pickerOption: {
    padding: 14,
    borderWidth: 2,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: "#F8FAFC",
  },
  pickerOptionSeleccionada: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  modalBotones: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalConfirmacion: {
    backgroundColor: "white",
    padding: 24,
    borderRadius: 20,
    margin: 20,
    minWidth: 300,
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTituloConfirmacion: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
    color: "#1E40AF",
  },
  modalMensaje: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 15,
    lineHeight: 24,
    color: "#475569",
  },
  nombreDestacado: {
    fontWeight: "bold",
    color: "#3B82F6",
  },
  modalDetalleCita: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 10,
    color: "#64748B",
    fontStyle: "italic",
  },
  numeroCitas: {
    fontWeight: "bold",
    color: "#3B82F6",
    fontSize: 18,
  },
  listaCitas: {
    backgroundColor: "#F1F5F9",
    padding: 12,
    borderRadius: 12,
    marginVertical: 10,
    maxHeight: 120,
  },
  detalleCita: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 5,
    textAlign: "center",
  },
  modalAdvertencia: {
    fontSize: 14,
    color: "#3B82F6",
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "500",
  },
  modalBotonesConfirmacion: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
  },
  botonConfirmacion: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  botonCancelar: {
    backgroundColor: "#F1F5F9",
    borderWidth: 2,
    borderColor: "#E2E8F0",
  },
  botonEliminar: {
    backgroundColor: "#1E40AF",
  },
  textoBotonCancelar: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 16,
  },
  textoBotonEliminar: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 5,
    marginBottom: 10,
    fontStyle: "italic",
  },
  // Estilos optimizados para estadísticas con tamaños más profesionales
  estadisticasContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 10,
  },
  estadisticaCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    minHeight: 100,
    justifyContent: "center",
    shadowColor: "#1E40AF",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  estadisticaNumero: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    marginBottom: 6,
    textShadowColor: "rgba(0, 0, 0, 0.25)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  estadisticaLabel: {
    fontSize: 12,
    color: "white",
    textAlign: "center",
    fontWeight: "500",
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  seccionEstadisticas: {
    marginBottom: 24,
  },
  seccionTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 14,
    textAlign: "center",
    textShadowColor: "rgba(30, 41, 59, 0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  estadisticaCardGrande: {
    padding: 24,
    borderRadius: 18,
    alignItems: "center",
    minHeight: 120,
    justifyContent: "center",
    shadowColor: "#1E40AF",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  estadisticaNumeroGrande: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    marginBottom: 8,
    textShadowColor: "rgba(0, 0, 0, 0.25)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  estadisticaLabelGrande: {
    fontSize: 14,
    color: "white",
    textAlign: "center",
    fontWeight: "500",
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  odontologoCard: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderLeftWidth: 4,
    borderLeftColor: "#3B82F6",
    shadowColor: "#1E40AF",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  odontologoNombre: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E293B",
  },
  odontologoCantidad: {
    fontSize: 13,
    color: "#3B82F6",
    fontWeight: "600",
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
});
