import { usarApp } from '../../Contexto/appContext'
import DashboardAdmin from './dashboardAdmin'
import DashboardSupervisor from './dashboardSupervisor'
import DashboardEmpleado from './dashboardEmpleado'

export default function Dashboard() {
  const { sesion } = usarApp()
  if (sesion.rol === 'Administrador') return <DashboardAdmin />
  if (sesion.rol === 'Supervisor') return <DashboardSupervisor />
  return <DashboardEmpleado />
}
