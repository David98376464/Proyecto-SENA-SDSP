import { usarApp } from '../../Contexto/appContext'
import TareaAdmin from './tareaAdmin'
import TareaSupervisor from './tareaSupervisor'
import TareaEmpleado from './tareaEmpleado'

export default function Tareas() {
  const { sesion } = usarApp()
  if (sesion.rol === 'Administrador') return <TareaAdmin />
  if (sesion.rol === 'Supervisor') return <TareaSupervisor />
  return <TareaEmpleado />
}
