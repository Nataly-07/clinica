console.log("JS cargado correctamente");

// Variables globales
let pacientes = [];
let citas = [];

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM cargado, inicializando eventos...");
    
    // Cargar datos al inicio
    listarPacientes();
    listarCitas();
    
    // Event listeners para pacientes
    document.getElementById('btn-agregar-paciente').addEventListener('click', agregarPaciente);
    
    // Event listeners para citas
    document.getElementById('btn-agregar-cita').addEventListener('click', agregarCita);
});

// ========== FUNCIONES DE NAVEGACIÓN ==========
function mostrarTab(tabName) {
    // Ocultar todas las pestañas
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remover clase active de todos los botones
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    
    // Mostrar la pestaña seleccionada
    document.getElementById(tabName + '-tab').classList.add('active');
    
    // Activar el botón correspondiente
    event.target.classList.add('active');
    
    // Recargar datos si es necesario
    if (tabName === 'citas') {
        cargarPacientesEnSelect();
    }
}

// ========== FUNCIONES DE PACIENTES ==========
function agregarPaciente() {
    const nombre = document.getElementById('nombre-paciente').value.trim();
    const documento = document.getElementById('documento-paciente').value.trim();
    const telefono = document.getElementById('telefono-paciente').value.trim();
    const correo = document.getElementById('correo-paciente').value.trim();

    if (nombre === "" || documento === "") {
        alert("El nombre y documento son obligatorios");
        return;
    }

    fetch('crear_paciente.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            nombre: nombre, 
            documento: documento, 
            telefono: telefono, 
            correo: correo 
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            listarPacientes();
            limpiarFormularioPaciente();
            alert("Paciente creado correctamente");
        } else {
            alert(data.message);
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Error al crear el paciente");
    });
}

function listarPacientes() {
    console.log("Cargando pacientes...");
    fetch('listar_pacientes.php')
        .then(res => {
            console.log("Respuesta recibida:", res.status);
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            console.log("Pacientes cargados:", data);
            pacientes = data;
            mostrarPacientes(data);
        })
        .catch(error => {
            console.error("Error al cargar pacientes:", error);
            const contenedor = document.getElementById('lista-pacientes');
            contenedor.innerHTML = '<li style="color: red;">Error al cargar los pacientes. Verifica la consola.</li>';
        });
}

function mostrarPacientes(pacientes) {
    const contenedor = document.getElementById('lista-pacientes');
    contenedor.innerHTML = '';

    if (pacientes.length === 0) {
        contenedor.innerHTML = '<li>No hay pacientes registrados</li>';
        return;
    }

    pacientes.forEach(paciente => {
        const li = document.createElement('li');
        li.classList.add('paciente-item');

        li.innerHTML = `
            <div class="paciente-info">
                <div class="paciente-nombre">${paciente.nombre}</div>
                <div class="paciente-documento">Doc: ${paciente.documento}</div>
                <div class="paciente-contacto">
                    ${paciente.telefono ? '📞 ' + paciente.telefono : ''}
                    ${paciente.correo ? ' ✉️ ' + paciente.correo : ''}
                </div>
            </div>
            <div class="botones">
                <button class="btn-editar" onclick="editarPaciente(${paciente.id})">✏️ Editar</button>
                <button class="btn-eliminar" onclick="eliminarPaciente(${paciente.id})">🗑️ Eliminar</button>
            </div>
        `;

        contenedor.appendChild(li);
    });
}

function eliminarPaciente(id) {
    if (confirm("¿Seguro que quieres eliminar este paciente?")) {
        fetch('eliminar_paciente.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id })
        })
        .then(res => res.json())
        .then(data => {
            if (data.exito) {
                listarPacientes();
                alert("Paciente eliminado correctamente");
            } else {
                alert(data.mensaje);
            }
        })
        .catch(error => {
            console.error("Error:", error);
            alert("Error al eliminar el paciente");
        });
    }
}

function editarPaciente(id) {
    const paciente = pacientes.find(p => p.id == id);
    if (!paciente) return;

    const nuevoNombre = prompt("Nuevo nombre:", paciente.nombre);
    if (nuevoNombre === null) return;

    const nuevoDocumento = prompt("Nuevo documento:", paciente.documento);
    if (nuevoDocumento === null) return;

    const nuevoTelefono = prompt("Nuevo teléfono:", paciente.telefono || "");
    const nuevoCorreo = prompt("Nuevo correo:", paciente.correo || "");

    fetch('actualizar_paciente.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            id: id,
            nombre: nuevoNombre, 
            documento: nuevoDocumento, 
            telefono: nuevoTelefono, 
            correo: nuevoCorreo 
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            listarPacientes();
            alert("Paciente actualizado correctamente");
        } else {
            alert(data.message);
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Error al actualizar el paciente");
    });
}

function limpiarFormularioPaciente() {
    document.getElementById('nombre-paciente').value = '';
    document.getElementById('documento-paciente').value = '';
    document.getElementById('telefono-paciente').value = '';
    document.getElementById('correo-paciente').value = '';
}

// ========== FUNCIONES DE CITAS ==========
function agregarCita() {
    const pacienteId = document.getElementById('paciente-cita').value;
    const fecha = document.getElementById('fecha-cita').value;
    const hora = document.getElementById('hora-cita').value;
    const odontologo = document.getElementById('odontologo-cita').value;
    const observaciones = document.getElementById('observaciones-cita').value.trim();

    if (!pacienteId || !fecha || !hora || !odontologo) {
        alert("Todos los campos son obligatorios");
        return;
    }

    fetch('crear_cita.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            paciente_id: pacienteId,
            fecha: fecha, 
            hora: hora, 
            odontologo: odontologo, 
            observaciones: observaciones 
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            listarCitas();
            limpiarFormularioCita();
            alert("Cita creada correctamente");
        } else {
            alert(data.message);
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Error al crear la cita");
    });
}

function listarCitas() {
    console.log("Cargando citas...");
    fetch('listar_citas.php')
        .then(res => {
            console.log("Respuesta recibida:", res.status);
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            console.log("Citas cargadas:", data);
            citas = data;
            mostrarCitas(data);
        })
        .catch(error => {
            console.error("Error al cargar citas:", error);
            const contenedor = document.getElementById('lista-citas');
            contenedor.innerHTML = '<li style="color: red;">Error al cargar las citas. Verifica la consola.</li>';
        });
}

function mostrarCitas(citas) {
    const contenedor = document.getElementById('lista-citas');
    contenedor.innerHTML = '';

    if (citas.length === 0) {
        contenedor.innerHTML = '<li>No hay citas registradas</li>';
        return;
    }

    citas.forEach(cita => {
        const li = document.createElement('li');
        li.classList.add('cita-item');

        const fechaFormateada = new Date(cita.fecha).toLocaleDateString('es-ES');
        const estadoClass = `estado-${cita.estado}`;

        li.innerHTML = `
            <div class="cita-info">
                <div class="cita-paciente">${cita.paciente_nombre}</div>
                <div class="cita-fecha">📅 ${fechaFormateada} - 🕐 ${cita.hora}</div>
                <div class="cita-detalles">👨‍⚕️ ${cita.odontologo}</div>
                ${cita.observaciones ? `<div class="cita-detalles">📝 ${cita.observaciones}</div>` : ''}
            </div>
            <div class="botones">
                <span class="estado-badge ${estadoClass}">${cita.estado.toUpperCase()}</span>
                ${cita.estado === 'pendiente' ? 
                    `<button class="btn-confirmar" onclick="cambiarEstadoCita(${cita.id}, 'confirmada')">✅ Confirmar</button>` : 
                    ''
                }
                <button class="btn-eliminar" onclick="eliminarCita(${cita.id})">🗑️ Eliminar</button>
            </div>
        `;

        contenedor.appendChild(li);
    });
}

function eliminarCita(id) {
    if (confirm("¿Seguro que quieres eliminar esta cita?")) {
        fetch('eliminar_cita.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id })
        })
        .then(res => res.json())
        .then(data => {
            if (data.exito) {
                listarCitas();
                alert("Cita eliminada correctamente");
            } else {
                alert(data.mensaje);
            }
        })
        .catch(error => {
            console.error("Error:", error);
            alert("Error al eliminar la cita");
        });
    }
}

function cambiarEstadoCita(id, nuevoEstado) {
    fetch('cambiar_estado_cita.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: id, estado: nuevoEstado })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            listarCitas();
            alert("Estado de la cita actualizado");
        } else {
            alert(data.message);
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Error al cambiar el estado de la cita");
    });
}

function cargarPacientesEnSelect() {
    const select = document.getElementById('paciente-cita');
    select.innerHTML = '<option value="">Seleccionar paciente...</option>';
    
    pacientes.forEach(paciente => {
        const option = document.createElement('option');
        option.value = paciente.id;
        option.textContent = `${paciente.nombre} (${paciente.documento})`;
        select.appendChild(option);
    });
}

function limpiarFormularioCita() {
    document.getElementById('paciente-cita').value = '';
    document.getElementById('fecha-cita').value = '';
    document.getElementById('hora-cita').value = '';
    document.getElementById('odontologo-cita').value = '';
    document.getElementById('observaciones-cita').value = '';
}






