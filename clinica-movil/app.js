import React, { useState, useEffect } from "react";
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  Button, 
  FlatList, 
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  RefreshControl
} from "react-native";

export default function App() {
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
  const [tabActiva, setTabActiva] = useState("pacientes");
  const [refreshing, setRefreshing] = useState(false);

  const odontologos = [
    "Dr. Carlos Mendoza",
    "Dra. Ana Ruiz", 
    "Dr. Luis García",
    "Dra. María López"
  ];

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    await Promise.all([cargarPacientes(), cargarCitas()]);
  };

  const cargarPacientes = async () => {
    try {
      const response = await fetch("http:// 192.168.100.134/clinica_odontologica/listar_pacientes.php");
      const data = await response.json();
      setPacientes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error cargando pacientes:", error);
    }
  };

  const cargarCitas = async () => {
    try {
      const response = await fetch("http:// 192.168.100.134/clinica_odontologica/listar_citas.php");
      const data = await response.json();
      setCitas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error cargando citas:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await cargarDatos();
    setRefreshing(false);
  };

  // ========== FUNCIONES PARA PACIENTES ==========
  const agregarPaciente = async () => {
    if (!nuevoPaciente.nombre.trim() || !nuevoPaciente.documento.trim()) {
      Alert.alert("Error", "El nombre y documento son obligatorios");
      return;
    }

    try {
      const response = await fetch("http:// 192.168.100.134/clinica_odontologica/crear_paciente.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoPaciente),
      });

      const data = await response.json();
      if (data.success) {
        setPacientes([...pacientes, { ...nuevoPaciente, id: Date.now() }]);
        setNuevoPaciente({ nombre: "", documento: "", telefono: "", correo: "" });
        setModalPacienteVisible(false);
        Alert.alert("Éxito", "Paciente creado correctamente");
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (error) {
      console.error("Error agregando paciente:", error);
      Alert.alert("Error", "No se pudo crear el paciente");
    }
  };

  const eliminarPaciente = async (id) => {
    Alert.alert(
      "Confirmar eliminación",
      "¿Estás seguro de que quieres eliminar este paciente?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await fetch("http:// 192.168.100.134/clinica_odontologica/eliminar_paciente.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
              });

              const data = await response.json();
              if (data.exito) {
                setPacientes(pacientes.filter((paciente) => paciente.id !== id));
                Alert.alert("Éxito", "Paciente eliminado correctamente");
              } else {
                Alert.alert("Error", data.mensaje);
              }
            } catch (error) {
              console.error("Error eliminando paciente:", error);
              Alert.alert("Error", "No se pudo eliminar el paciente");
            }
          },
        },
      ]
    );
  };

  // ========== FUNCIONES PARA CITAS ==========
  const agregarCita = async () => {
    if (!nuevaCita.paciente_id || !nuevaCita.fecha || !nuevaCita.hora || !nuevaCita.odontologo) {
      Alert.alert("Error", "Todos los campos son obligatorios");
      return;
    }

    try {
      const response = await fetch("http:// 192.168.100.134/clinica_odontologica/crear_cita.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaCita),
      });

      const data = await response.json();
      if (data.success) {
        await cargarCitas(); // Recargar citas para obtener la información del paciente
        setNuevaCita({ paciente_id: "", fecha: "", hora: "", odontologo: "", observaciones: "" });
        setModalCitaVisible(false);
        Alert.alert("Éxito", "Cita creada correctamente");
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (error) {
      console.error("Error agregando cita:", error);
      Alert.alert("Error", "No se pudo crear la cita");
    }
  };

  const eliminarCita = async (id) => {
    Alert.alert(
      "Confirmar eliminación",
      "¿Estás seguro de que quieres eliminar esta cita?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await fetch("http:// 192.168.100.134/clinica_odontologica/eliminar_cita.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
              });

              const data = await response.json();
              if (data.exito) {
                setCitas(citas.filter((cita) => cita.id !== id));
                Alert.alert("Éxito", "Cita eliminada correctamente");
              } else {
                Alert.alert("Error", data.mensaje);
              }
            } catch (error) {
              console.error("Error eliminando cita:", error);
              Alert.alert("Error", "No se pudo eliminar la cita");
            }
          },
        },
      ]
    );
  };

  const cambiarEstadoCita = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === "pendiente" ? "confirmada" : "pendiente";
    
    try {
      const response = await fetch("http:// 192.168.100.134/clinica_odontologica/cambiar_estado_cita.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, estado: nuevoEstado }),
      });

      const data = await response.json();
      if (data.success) {
        setCitas(citas.map((cita) => 
          cita.id === id ? { ...cita, estado: nuevoEstado } : cita
        ));
        Alert.alert("Éxito", "Estado de la cita actualizado");
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (error) {
      console.error("Error actualizando cita:", error);
      Alert.alert("Error", "No se pudo actualizar el estado");
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case "confirmada": return "#4CAF50";
      case "pendiente": return "#FF9800";
      case "cancelada": return "#F44336";
      default: return "#757575";
    }
  };

  const formatDate = (fecha) => {
    const date = new Date(fecha);
    return date.toLocaleDateString("es-ES");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>🦷 Clínica Odontológica</Text>

      {/* Navegación por pestañas */}
      <View style={styles.tabs}>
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

      {/* Contenido de Pacientes */}
      {tabActiva === "pacientes" && (
        <View style={styles.tabContent}>
          <Button
            title="➕ Agregar Paciente"
            onPress={() => setModalPacienteVisible(true)}
            color="#2E7D32"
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
                  <Button
                    title="🗑️"
                    onPress={() => eliminarPaciente(item.id)}
                    color="red"
                  />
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
            color="#2E7D32"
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
                  {item.estado === "pendiente" && (
                    <Button
                      title="✅"
                      onPress={() => cambiarEstadoCita(item.id, item.estado)}
                      color="green"
                    />
                  )}
                  <Button
                    title="🗑️"
                    onPress={() => eliminarCita(item.id)}
                    color="red"
                  />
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
          <Text style={styles.modalTitulo}>Nuevo Paciente</Text>
          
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
              title="Guardar"
              onPress={agregarPaciente}
              color="#2E7D32"
            />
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
          <Text style={styles.modalTitulo}>Nueva Cita</Text>
          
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

            <Text style={styles.label}>Hora:</Text>
            <TextInput
              style={styles.input}
              placeholder="HH:MM"
              value={nuevaCita.hora}
              onChangeText={(text) => setNuevaCita({ ...nuevaCita, hora: text })}
            />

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
              placeholder="Observaciones adicionales..."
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
              title="Guardar"
              onPress={agregarCita}
              color="#2E7D32"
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
    backgroundColor: "#fff",
    paddingTop: 50,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#2E7D32",
  },
  tabs: {
    flexDirection: "row",
    marginBottom: 20,
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
    padding: 5,
  },
  tab: {
    flex: 1,
    padding: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  tabActiva: {
    backgroundColor: "#2E7D32",
  },
  tabText: {
    fontSize: 16,
    color: "#666",
  },
  tabTextActiva: {
    color: "#fff",
    fontWeight: "bold",
  },
  tabContent: {
    flex: 1,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#2E7D32",
  },
  itemInfo: {
    flex: 1,
  },
  itemTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  itemSubtitulo: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  itemDetalle: {
    fontSize: 12,
    color: "#888",
  },
  botones: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  estadoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 5,
  },
  estadoText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
    paddingTop: 50,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#2E7D32",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    marginBottom: 15,
    borderRadius: 8,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
    marginTop: 10,
  },
  pickerContainer: {
    marginBottom: 15,
  },
  pickerOption: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 5,
    backgroundColor: "#f9f9f9",
  },
  pickerOptionSeleccionada: {
    backgroundColor: "#2E7D32",
    borderColor: "#2E7D32",
  },
  modalBotones: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
  },
});