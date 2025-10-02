# Clínica Odontológica Móvil 🦷

Esta es una aplicación móvil para la gestión de citas de una clínica odontológica, desarrollada con React Native y Expo.

## Características

- ✅ **Gestión de Pacientes**: Crear, listar y eliminar pacientes
- ✅ **Gestión de Citas**: Crear, listar, eliminar y cambiar estado de citas
- ✅ **Interfaz Intuitiva**: Navegación por pestañas
- ✅ **Formularios Modales**: Para agregar pacientes y citas
- ✅ **Estados de Citas**: Pendiente, Confirmada, Cancelada
- ✅ **Pull-to-Refresh**: Actualizar datos deslizando hacia abajo

## Tecnologías

- **React Native** con Expo
- **Axios** para peticiones HTTP
- **Backend PHP** con archivos separados
- **Base de datos MySQL**

## Estructura del Proyecto

```
clinica-movil/
├── app.js              # Componente principal
├── api.js              # Servicios para comunicación con API
├── package.json        # Dependencias del proyecto
├── app.json           # Configuración de Expo
└── README.md          # Este archivo
```

## Instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar la IP del servidor:**
   - Editar el archivo `app.js`
   - Cambiar la URL en las funciones fetch:
   ```javascript
   const response = await fetch("http://TU_IP_LOCAL/clinica_odontologica/...");
   ```

3. **Iniciar la aplicación:**
   ```bash
   npx expo start
   ```

4. **Escanear QR con Expo Go** en tu dispositivo móvil

## Configuración de la IP

La aplicación detecta automáticamente la IP de tu computadora cuando usas Expo, pero puedes configurarla manualmente:

```javascript
// En app.js, cambiar estas URLs:
"http:// 192.168.100.134/clinica_odontologica/listar_pacientes.php"
"http:// 192.168.100.134/clinica_odontologica/crear_paciente.php"
// etc...
```

## Funcionalidades

### Gestión de Pacientes
- **Agregar**: Toca el botón "➕ Agregar Paciente"
- **Listar**: Se muestran todos los pacientes con su información
- **Eliminar**: Toca el botón "🗑️" para eliminar un paciente

### Gestión de Citas
- **Agregar**: Toca el botón "📅 Agregar Cita"
- **Listar**: Se muestran todas las citas con información del paciente
- **Cambiar Estado**: Toca "✅" para confirmar citas pendientes
- **Eliminar**: Toca el botón "🗑️" para eliminar una cita

### Estados de Citas
- 🟠 **Pendiente**: Cita creada, esperando confirmación
- 🟢 **Confirmada**: Cita confirmada por el paciente
- 🔴 **Cancelada**: Cita cancelada

## Backend Requerido

Esta aplicación requiere que tengas configurado el backend PHP con los siguientes archivos:

- `conexion.php`
- `crear_paciente.php`
- `listar_pacientes.php`
- `eliminar_paciente.php`
- `crear_cita.php`
- `listar_citas.php`
- `eliminar_cita.php`
- `cambiar_estado_cita.php`

## Solución de Problemas

### Error de Conexión
- Verificar que XAMPP esté ejecutándose
- Verificar que la IP en el código sea correcta
- Verificar que ambos dispositivos estén en la misma red WiFi

### Error al Cargar Datos
- Verificar que los archivos PHP estén funcionando
- Revisar la consola de Expo para más detalles
- Probar las URLs directamente en el navegador

### Error en la App
- Reiniciar Expo Go
- Limpiar caché: `npx expo start --clear`
- Verificar que todas las dependencias estén instaladas

## Desarrollo

Para desarrollar esta aplicación:

1. **Editar código**: Modificar `app.js` para cambios en la interfaz
2. **Agregar funcionalidades**: Modificar `api.js` para nuevos servicios
3. **Probar cambios**: La app se actualiza automáticamente con Expo

## Estructura de Datos

### Paciente
```javascript
{
  id: number,
  nombre: string,
  documento: string,
  telefono: string,
  correo: string
}
```

### Cita
```javascript
{
  id: number,
  paciente_id: number,
  fecha: string, // YYYY-MM-DD
  hora: string,  // HH:MM
  odontologo: string,
  estado: string, // pendiente, confirmada, cancelada
  observaciones: string,
  paciente_nombre: string,
  paciente_documento: string,
  paciente_telefono: string
}
```

## Próximas Mejoras

- [ ] Editar pacientes existentes
- [ ] Editar citas existentes
- [ ] Filtros por fecha y estado
- [ ] Notificaciones push
- [ ] Modo offline
- [ ] Reportes y estadísticas

## Soporte

Si encuentras problemas:

1. Verificar la consola de Expo
2. Revisar los logs del servidor
3. Verificar la configuración de red
4. Probar con un dispositivo diferente

¡Disfruta usando la aplicación de gestión de citas! 🦷✨