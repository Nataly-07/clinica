import axios from "axios";
import Constants from "expo-constants";

// Inicialización de API
let API_URL = "http://localhost/clinica_odontologica";

try {
  // Para Expo SDK nuevo
  const debuggerHost =
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    Constants.expoConfig?.hostUri ||
    Constants.manifest?.debuggerHost;

  if (debuggerHost) {
    const ip = debuggerHost.split(":").shift();
    API_URL = `http://${ip}/clinica_odontologica`;
  }
} catch (e) {
  // Usar localhost por defecto para desarrollo web
  API_URL = "http://localhost/clinica_odontologica";
}

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// ========== FUNCIONES PARA PACIENTES ==========
export const obtenerPacientes = async () => {
  try {
    console.log("🔍 Intentando obtener pacientes desde:", API_URL + "/listar_pacientes.php");
    const { data } = await api.get("/listar_pacientes.php");
    console.log("📊 Datos recibidos:", data);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("❌ Error al obtener pacientes:", error.message);
    if (error.response) {
      console.error("📄 Respuesta del servidor:", error.response.data);
      console.error("🔢 Status code:", error.response.status);
    }
    return [];
  }
};

export const agregarPaciente = async (paciente) => {
  try {
    const { data } = await api.post("/crear_paciente.php", paciente);
    return data;
  } catch (error) {
    console.error("Error al agregar paciente:", error.message);
    return { success: false, message: "No se pudo agregar el paciente" };
  }
};

export const eliminarPaciente = async (id) => {
  try {
    const { data } = await api.post("/eliminar_paciente.php", { id });
    return data;
  } catch (error) {
    console.error("Error al eliminar paciente:", error.message);
    return { success: false, message: "No se pudo eliminar el paciente: " + error.message };
  }
};

export const actualizarPaciente = async (id, paciente) => {
  try {
    const { data } = await api.post("/actualizar_paciente.php", { id, ...paciente });
    return data;
  } catch (error) {
    console.error("Error al actualizar paciente:", error.message);
    return { success: false, message: "No se pudo actualizar el paciente" };
  }
};

// ========== FUNCIONES PARA CITAS ==========
export const obtenerCitas = async () => {
  try {
    const { data } = await api.get("/listar_citas.php");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error al obtener citas:", error.message);
    return [];
  }
};

export const agregarCita = async (cita) => {
  try {
    console.log("📅 Intentando crear cita:", cita);
    console.log("🌐 URL completa:", API_URL + "/crear_cita.php");
    
    const { data } = await api.post("/crear_cita.php", cita);
    console.log("✅ Respuesta del servidor:", data);
    return data;
  } catch (error) {
    console.error("❌ Error al agregar cita:", error.message);
    if (error.response) {
      console.error("📄 Respuesta del servidor:", error.response.data);
      console.error("🔢 Status code:", error.response.status);
    }
    return { success: false, message: "No se pudo agregar la cita: " + error.message };
  }
};

export const eliminarCita = async (id) => {
  try {
    const { data } = await api.post("/eliminar_cita.php", { id });
    return data;
  } catch (error) {
    console.error("Error al eliminar cita:", error.message);
    return { success: false, message: "No se pudo eliminar la cita: " + error.message };
  }
};

export const actualizarCita = async (id, cita) => {
  try {
    console.log("📤 API: Enviando actualización de cita:", { id, ...cita });
    console.log("🌐 API: URL completa:", API_URL + "/actualizar_cita.php");
    
    const { data } = await api.post("/actualizar_cita.php", { id, ...cita });
    console.log("📥 API: Respuesta del servidor:", data);
    return data;
  } catch (error) {
    console.error("❌ API: Error al actualizar cita:", error.message);
    if (error.response) {
      console.error("📄 API: Respuesta del servidor:", error.response.data);
      console.error("🔢 API: Status code:", error.response.status);
    }
    return { success: false, message: "No se pudo actualizar la cita" };
  }
};

export const cambiarEstadoCita = async (id, estado) => {
  try {
    const { data } = await api.post("/cambiar_estado_cita.php", {
      id,
      estado,
    });
    return data;
  } catch (error) {
    console.error("Error al cambiar estado de cita:", error.message);
    return { success: false, message: "No se pudo cambiar el estado" };
  }
};

// ========== FUNCIONES PARA ESTADÍSTICAS ==========
export const obtenerEstadisticas = async () => {
  try {
    const { data } = await api.get("/estadisticas.php");
    return data;
  } catch (error) {
    console.error("Error al obtener estadísticas:", error.message);
    return { exito: false, mensaje: "No se pudieron obtener las estadísticas" };
  }
};

export default {
  // Pacientes
  obtenerPacientes,
  agregarPaciente,
  eliminarPaciente,
  actualizarPaciente,
  // Citas
  obtenerCitas,
  agregarCita,
  eliminarCita,
  cambiarEstadoCita,
};