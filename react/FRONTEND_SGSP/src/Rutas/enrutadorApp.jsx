import { Navigate, Route, Routes } from 'react-router-dom'
import RutaProtegida from '../Componentes/Proteccion/rutaProtegida'
import DisenoPrincipal from '../Layouts/disenoPrincipal'
import DisenoProyecto from '../Layouts/diseñoProyecto'npm install xlsx
import Login from '../Paginas/Autenticacion/Login'
import Dashboard from '../Paginas/Dashboard/dashboard'
import Proyectos from '../Paginas/Proyectos/proyectos'
import DetalleEmpleado from '../Paginas/Proyectos/detalleEmpleado'
import ResumenGeneral from '../Paginas/Proyectos/DetalleProyecto/resumenGeneral'
import PersonalAsignado from '../Paginas/Proyectos/DetalleProyecto/personalAsignado'
import ConsumibleProyecto from '../Paginas/Proyectos/DetalleProyecto/consumible'
import Seguimiento from '../Paginas/Proyectos/DetalleProyecto/seguimiento'
import Usuarios from '../Paginas/Usuarios/usuarios'
import Configuracion from '../Paginas/Usuarios/configuracion'
import Perfil from '../Paginas/Usuarios/perfil'
import Tareas from '../Paginas/Tareas/tareas'
import Consumibles from '../Paginas/Consumibles/consumibles'
import Movimientos from '../Paginas/Consumibles/movimientos'
import Herramientas from '../Paginas/Herramientas/herramientas'
import Incidencias from '../Paginas/Incidencias/incidencias'
import Clientes from '../Paginas/Clientes/clientes'
import Roles from '../Paginas/Catalogos/roles'
import Especialidades from '../Paginas/Catalogos/especialidades'
import Estados from '../Paginas/Catalogos/estados'
import UnidadMedida from '../Paginas/Catalogos/unidadMedida'
import TipoMovimiento from '../Paginas/Catalogos/tipoMovimiento'
import Reportes from '../Paginas/Reportes/reportes'
import Avances from '../Paginas/Avances/avances'
import Gantt from '../Paginas/Gantt/gantt'

export default function EnrutadorApp() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/admin" element={<RutaProtegida rol="Administrador"><DisenoPrincipal rol="Administrador" /></RutaProtegida>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="proyectos" element={<Proyectos />} />
        <Route path="proyectos/:id" element={<DisenoProyecto />}>
          <Route index element={<ResumenGeneral />} />
          <Route path="personal" element={<PersonalAsignado />} />
          <Route path="materiales" element={<ConsumibleProyecto />} />
          <Route path="seguimiento" element={<Seguimiento />} />
        </Route>
        <Route path="empleados" element={<Usuarios />} />
        <Route path="tareas" element={<Tareas />} />
        <Route path="materiales" element={<Consumibles />} />
        <Route path="herramientas" element={<Herramientas />} />
        <Route path="incidencias" element={<Incidencias />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="roles" element={<Roles />} />
        <Route path="especialidades" element={<Especialidades />} />
        <Route path="estados" element={<Estados />} />
        <Route path="unidades" element={<UnidadMedida />} />
        <Route path="tipos-movimiento" element={<TipoMovimiento />} />
        <Route path="movimientos" element={<Movimientos />} />
        <Route path="reportes" element={<Reportes />} />
        <Route path="configuracion" element={<Configuracion />} />
      </Route>

      <Route path="/supervisor" element={<RutaProtegida rol="Supervisor"><DisenoPrincipal rol="Supervisor" /></RutaProtegida>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="proyectos" element={<Proyectos />} />
        <Route path="proyectos/:id" element={<DisenoProyecto />}>
          <Route index element={<ResumenGeneral />} />
          <Route path="personal" element={<PersonalAsignado />} />
          <Route path="materiales" element={<ConsumibleProyecto />} />
          <Route path="seguimiento" element={<Seguimiento />} />
        </Route>
        <Route path="materiales" element={<Consumibles />} />
        <Route path="tareas" element={<Tareas />} />
        <Route path="incidencias" element={<Incidencias />} />
        <Route path="avances" element={<Avances />} />
        <Route path="reportes" element={<Reportes />} />
        <Route path="gantt" element={<Gantt />} />
        <Route path="configuracion" element={<Configuracion />} />
      </Route>

      <Route path="/empleado" element={<RutaProtegida rol="Empleado"><DisenoPrincipal rol="Empleado" /></RutaProtegida>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="proyectos" element={<Proyectos />} />
        <Route path="proyectos/:id" element={<DetalleEmpleado />} />
        <Route path="tareas" element={<Tareas />} />
        <Route path="materiales" element={<Consumibles />} />
        <Route path="avances" element={<Avances />} />
        <Route path="perfil" element={<Perfil />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
