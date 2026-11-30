import { usarApp } from '../../Contexto/appContext'
import ProyectoAdmin from './proyectoAdmin'
import ProyectoSupervisor from './proyectoSupervisor'
import ProyectoEmpleado from './proyectoEmpleado'

export default function Proyectos() {
  const { sesion } = usarApp()
  if (sesion.rol === 'Administrador') return <ProyectoAdmin />
  if (sesion.rol === 'Supervisor') return <ProyectoSupervisor />
  return <ProyectoEmpleado />
}
