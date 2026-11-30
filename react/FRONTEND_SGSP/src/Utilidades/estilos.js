import base from '../assets/css/style.css?inline'
import dashboardAdmin from '../assets/css/dashboard-admin.css?inline'
import supervisor from '../assets/css/supervisor.css?inline'
import responsive from '../assets/css/responsive.css?inline'
import dashboardEmpleado from '../assets/css/dashboard-empleado.css?inline'
import formularios from '../assets/css/formularios.css?inline'

export const BASE = { id: 'base', css: base, orden: 10 }
export const FAMILIA_ADMIN = { id: 'familia-admin', css: dashboardAdmin, orden: 20 }
export const FAMILIA_SUPERVISOR = { id: 'familia-supervisor', css: supervisor, orden: 20 }
export const FAMILIA_EMPLEADO = { id: 'familia-empleado', css: dashboardEmpleado, orden: 20 }
export const FORMULARIOS = { id: 'formularios', css: formularios, orden: 25 }
export const RESPONSIVE = { id: 'responsive', css: responsive, orden: 40 }
