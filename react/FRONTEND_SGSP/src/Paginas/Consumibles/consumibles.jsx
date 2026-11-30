import { usarApp } from '../../Contexto/appContext'
import ConsumibleAdmin from './consumibleAdmin'
import ConsumibleSupervisor from './consumibleSupervisor'
import ConsumibleEmpleado from './consumibleEmpleado'

export default function Consumibles() {
  const { sesion } = usarApp()
  if (sesion.rol === 'Administrador') return <ConsumibleAdmin />
  if (sesion.rol === 'Supervisor') return <ConsumibleSupervisor />
  return <ConsumibleEmpleado />
}
