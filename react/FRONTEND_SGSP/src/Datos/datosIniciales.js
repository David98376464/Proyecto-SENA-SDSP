export const rolesIniciales = [
    { id: "Rol_1", nombre: "Administrador", descripcion: "Gestiona todo el sistema" },
    { id: "Rol_2", nombre: "Supervisor", descripcion: "Supervisa proyectos, tareas y materiales" },
    { id: "Rol_3", nombre: "Empleado", descripcion: "Ejecuta las tareas asignadas" }
];

export const especialidadesIniciales = [];

export const estadosClienteIniciales = [
    { id: "estCli_1", nombre: "Activo", descripcion: "Cliente con relación vigente" },
    { id: "estCli_2", nombre: "Inactivo", descripcion: "Cliente sin proyectos vigentes" }
];

export const estadosProyectoIniciales = [
    { id: "EstPro_1", nombre: "Pendiente", descripcion: "Aún no inicia" },
    { id: "EstPro_2", nombre: "En progreso", descripcion: "En ejecución" },
    { id: "EstPro_3", nombre: "Completado", descripcion: "Finalizado" }
];

export const estadosTareaIniciales = [
    { id: "EstTar_1", nombre: "Pendiente", descripcion: "Aún no inicia" },
    { id: "EstTar_2", nombre: "En progreso", descripcion: "En ejecución" },
    { id: "EstTar_3", nombre: "Completada", descripcion: "Finalizada" }
];

export const estadosUsuarioIniciales = [
    { id: "EstUsr_1", nombre: "Activo", descripcion: "Puede iniciar sesión" },
    { id: "EstUsr_2", nombre: "Inactivo", descripcion: "Sin acceso al sistema" }
];

export const unidadesMedidaIniciales = [];

export const tiposMovimientoIniciales = [
    { id: "TipMov_1", nombre: "Entrada", efecto: "Suma", descripcion: "Ingreso de material al inventario" },
    { id: "TipMov_2", nombre: "Salida", efecto: "Resta", descripcion: "Uso o retiro de material" }
];

export const usuariosIniciales = [
    {
        id: "Usr_1",
        nombre: "Administrador",
        documento: "",
        telefono: "",
        correo: "ADMINSGSP@gmail.com",
        clave: "CLAVEADMIN123",
        idRol: "Rol_1",
        idEspecialidad: "",
        idEstadoUsuario: "EstUsr_1"
    },
    {
        id: "Usr_2",
        nombre: "Supervisor",
        documento: "",
        telefono: "",
        correo: "SUPERVISORSGSP@gmail.com",
        clave: "CLAVESUPERVISOR123",
        idRol: "Rol_2",
        idEspecialidad: "",
        idEstadoUsuario: "EstUsr_1"
    },
    {
        id: "Usr_3",
        nombre: "Empleado",
        documento: "",
        telefono: "",
        correo: "EMPLEADOSGSP@gmail.com",
        clave: "CLAVEEMPLEADO123",
        idRol: "Rol_3",
        idEspecialidad: "",
        idEstadoUsuario: "EstUsr_1"
    }
];

export const clientesIniciales = [];

export const proyectosIniciales = [];

export const asignacionesIniciales = [];

export const tareasIniciales = [];

export const consumiblesIniciales = [];

export const herramientasIniciales = [];

export const movimientosIniciales = [];

export const incidenciasIniciales = [];
