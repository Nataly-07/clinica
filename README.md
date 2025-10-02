# Clínica Odontológica 🦷

Sistema de gestión de citas para clínica odontológica, basado en la estructura del proyecto de tareas.

## 📁 Estructura del Proyecto

```
clinica_odontologica/
├── conexion.php              # Conexión a base de datos
├── crear_paciente.php        # Crear nuevo paciente
├── listar_pacientes.php      # Listar todos los pacientes
├── eliminar_paciente.php     # Eliminar paciente
├── actualizar_paciente.php   # Actualizar paciente
├── crear_cita.php           # Crear nueva cita
├── listar_citas.php         # Listar todas las citas
├── eliminar_cita.php        # Eliminar cita
├── cambiar_estado_cita.php  # Cambiar estado de cita
├── index.html               # Interfaz web
├── script.js                # JavaScript
├── estilos.css              # Estilos CSS
├── database_setup.sql       # Script de base de datos
└── clinica-movil/           # Aplicación móvil
    ├── app.js               # Componente principal
    ├── api.js               # Servicios API
    ├── package.json         # Dependencias
    └── README.md           # Documentación móvil
```

## 🚀 Instalación

### 1. Base de Datos
1. Abrir phpMyAdmin
2. Ejecutar el script `database_setup.sql`
3. Verificar que se creó la base de datos `clinica_db`

### 2. Interfaz Web
1. Abrir `http://localhost/clinica_odontologica/index.html`
2. Usar las pestañas para navegar entre Pacientes y Citas

### 3. Aplicación Móvil
1. Navegar a la carpeta `clinica-movil`
2. Ejecutar `npm install`
3. Configurar la IP en `app.js`
4. Ejecutar `npx expo start`
5. Escanear QR con Expo Go

## 📱 Funcionalidades

### Gestión de Pacientes
- ✅ Crear, listar, editar, eliminar pacientes
- ✅ Validación de documento único
- ✅ Formularios con validación

### Gestión de Citas
- ✅ Crear, listar, eliminar citas
- ✅ Cambiar estado (pendiente/confirmada/cancelada)
- ✅ Validación de horarios disponibles
- ✅ Información del paciente en cada cita

### Interfaz
- ✅ Navegación por pestañas
- ✅ Diseño responsivo
- ✅ Validaciones en tiempo real
- ✅ Manejo de errores

## 🔧 Configuración

### Base de Datos
```php
// conexion.php
$servidor = "localhost:3307";
$usuario = "root";
$contrasena = "Admin";
$base_datos = "clinica_db";
```

### API Móvil
```javascript
// clinica-movil/app.js
"http://TU_IP_LOCAL/clinica_odontologica/listar_pacientes.php"
```

## 📊 Base de Datos

### Tabla: pacientes
- `id` (INT, AUTO_INCREMENT, PRIMARY KEY)
- `nombre` (VARCHAR(100), NOT NULL)
- `documento` (VARCHAR(50), UNIQUE, NOT NULL)
- `telefono` (VARCHAR(20))
- `correo` (VARCHAR(100))
- `fecha_registro` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)

### Tabla: citas
- `id` (INT, AUTO_INCREMENT, PRIMARY KEY)
- `paciente_id` (INT, FOREIGN KEY)
- `fecha` (DATE, NOT NULL)
- `hora` (TIME, NOT NULL)
- `odontologo` (VARCHAR(100), NOT NULL)
- `estado` (ENUM: 'pendiente', 'confirmada', 'cancelada')
- `observaciones` (TEXT)
- `fecha_creacion` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)

## 🎯 Uso

### Interfaz Web
- Navegar entre pestañas "Pacientes" y "Citas"
- Usar formularios para agregar datos
- Usar botones para editar/eliminar

### Aplicación Móvil
- Navegar entre pestañas "👥 Pacientes" y "📅 Citas"
- Tocar botones para agregar datos
- Usar modales para formularios
- Pull-to-refresh para actualizar

## 🚨 Solución de Problemas

### Error de Conexión
- Verificar que XAMPP esté ejecutándose
- Verificar que la IP sea correcta
- Verificar que ambos dispositivos estén en la misma red WiFi

### Error al Cargar Datos
- Verificar que los archivos PHP estén funcionando
- Revisar la consola para más detalles
- Probar las URLs directamente en el navegador

## 📝 Notas

- El proyecto sigue la misma estructura que el proyecto de tareas
- Cada operación tiene su propio archivo PHP
- La aplicación móvil detecta automáticamente la IP
- Se implementan validaciones tanto en frontend como backend

¡Listo para usar! 🚀






