import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usarApp } from '../../Contexto/appContext'
import { restablecerClave as guardarNuevaClave } from '../../Servicios/servicioAuth'
import { usarEstilos } from '../../Utilidades/usarEstilos'
import { BASE, RESPONSIVE } from '../../Utilidades/estilos'
import { RUTA_BASE } from '../../Permisos/permisos'
import estilosLogin from '../../assets/css/login.css?inline'
import estilosRecuperar from '../../assets/css/recuperar-password.css?inline'
import logo from '../../assets/img/logo.pnj.jpeg'

const OPCIONES_ROL = ['Administrador', 'Supervisor', 'Empleado']
const CODIGO_PRUEBA = '123456'
const LARGO_CODIGO = 6
const NOMBRES_PASOS = ['correo', 'codigo', 'clave', 'listo']

const correoValido = (correo) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)

export default function Login() {
  usarEstilos(BASE, { id: 'login', css: estilosLogin, orden: 30 }, { id: 'recuperar', css: estilosRecuperar, orden: 30 }, RESPONSIVE)

  const navegar = useNavigate()
  const { ingresar } = usarApp()

  const [rolElegido, setRolElegido] = useState(null)
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [errores, setErrores] = useState({})

  function enviarLogin(evento) {
    evento.preventDefault()
    const nuevosErrores = {}
    if (!rolElegido) nuevosErrores.rol = 'Por favor, selecciona un tipo de usuario.'
    if (!correo.trim()) nuevosErrores.correo = 'Por favor, ingresa tu correo electrónico.'
    if (!clave.trim()) nuevosErrores.clave = 'Por favor, ingresa tu contraseña.'
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    const resultado = ingresar(correo.trim(), clave, rolElegido)
    if (!resultado.ok) {
      setErrores({ general: resultado.mensaje })
      return
    }
    navegar(`${RUTA_BASE[resultado.rol]}/dashboard`)
  }

  const [recuperarAbierto, setRecuperarAbierto] = useState(false)
  const [paso, setPaso] = useState(0)
  const [correoRec, setCorreoRec] = useState('')
  const [digitos, setDigitos] = useState(Array(LARGO_CODIGO).fill(''))
  const [nuevaClave, setNuevaClave] = useState('')
  const [confirmarClave, setConfirmarClave] = useState('')
  const [verNueva, setVerNueva] = useState(false)
  const [verConfirmar, setVerConfirmar] = useState(false)
  const [erroresRec, setErroresRec] = useState({})
  const casillas = useRef([])

  function abrirRecuperar(evento) {
    evento.preventDefault()
    setPaso(0)
    setErroresRec({})
    setRecuperarAbierto(true)
  }

  function cerrarRecuperar() {
    setRecuperarAbierto(false)
    setCorreoRec('')
    setDigitos(Array(LARGO_CODIGO).fill(''))
    setNuevaClave('')
    setConfirmarClave('')
    setErroresRec({})
  }

  function enviarCorreo(evento) {
    evento.preventDefault()
    if (!correoValido(correoRec.trim())) {
      setErroresRec({ correo: 'Escribe un correo válido.' })
      return
    }
    setErroresRec({})
    setPaso(1)
  }

  function cambiarDigito(posicion, valor) {
    const soloNumero = valor.replace(/\D/g, '').slice(-1)
    const copia = [...digitos]
    copia[posicion] = soloNumero
    setDigitos(copia)
    if (soloNumero && posicion < LARGO_CODIGO - 1) casillas.current[posicion + 1]?.focus()
  }

  function teclaDigito(posicion, evento) {
    if (evento.key === 'Backspace' && !digitos[posicion] && posicion > 0) casillas.current[posicion - 1]?.focus()
  }

  function verificarCodigo(evento) {
    evento.preventDefault()
    const codigo = digitos.join('')
    if (codigo.length < LARGO_CODIGO) {
      setErroresRec({ codigo: 'Escribe los 6 dígitos del código.' })
      return
    }
    if (codigo !== CODIGO_PRUEBA) {
      setErroresRec({ codigo: 'El código no es correcto.' })
      return
    }
    setErroresRec({})
    setPaso(2)
  }

  const reglas = {
    longitud: nuevaClave.length >= 8,
    mayuscula: /[A-ZÁÉÍÓÚÑ]/.test(nuevaClave),
    numero: /\d/.test(nuevaClave),
  }

  function restablecerClave(evento) {
    evento.preventDefault()
    const nuevos = {}
    if (!(reglas.longitud && reglas.mayuscula && reglas.numero)) nuevos.nueva = 'La contraseña no cumple las reglas.'
    if (nuevaClave !== confirmarClave) nuevos.confirmar = 'Las contraseñas no coinciden.'
    if (Object.keys(nuevos).length === 0 && !guardarNuevaClave(correoRec, nuevaClave)) nuevos.nueva = 'No encontramos una cuenta con ese correo.'
    setErroresRec(nuevos)
    if (Object.keys(nuevos).length === 0) setPaso(3)
  }

  return (
    <>
      <main className="login-container">
        <section className="login-left">
          <div className="logo">
            <img src={logo} alt="Logo SGSP" />
          </div>

          <div className="login-header">
            <h1>Bienvenido a SGSP</h1>
            <p>Sistema de Gestión y Seguimiento de Proyectos</p>
          </div>

          <form id="loginForm" onSubmit={enviarLogin} noValidate>
            <div className="input-group">
              <label>Tipo de usuario</label>
              <div className="roles">
                {OPCIONES_ROL.map((rol) => (
                  <button
                    key={rol}
                    type="button"
                    className={`role-btn${rolElegido === rol ? ' active' : ''}${errores.rol ? ' input-error' : ''}`}
                    onClick={() => {
                      setRolElegido(rol)
                      setErrores({ ...errores, rol: '' })
                    }}
                  >
                    {rol}
                  </button>
                ))}
              </div>
              <span className={`error-message${errores.rol ? ' show' : ''}`}>{errores.rol && `⚠ ${errores.rol}`}</span>
            </div>

            <div className="input-group">
              <label>Correo electrónico</label>
              <input
                type="email"
                className={errores.correo ? 'input-error' : ''}
                placeholder="correo@empresa.com"
                value={correo}
                onChange={(e) => {
                  setCorreo(e.target.value)
                  if (e.target.value.trim()) setErrores({ ...errores, correo: '' })
                }}
              />
              <span className={`error-message${errores.correo ? ' show' : ''}`}>{errores.correo && `⚠ ${errores.correo}`}</span>
            </div>

            <div className="input-group">
              <label>Contraseña</label>
              <div className="password-box">
                <input
                  type={verClave ? 'text' : 'password'}
                  className={errores.clave ? 'input-error' : ''}
                  placeholder="********"
                  value={clave}
                  onChange={(e) => {
                    setClave(e.target.value)
                    if (e.target.value.trim()) setErrores({ ...errores, clave: '' })
                  }}
                />
                <button type="button" className="show-password" onClick={() => setVerClave(!verClave)}>
                  {verClave ? '🙈' : '👁'}
                </button>
              </div>
              <span className={`error-message${errores.clave ? ' show' : ''}`}>{errores.clave && `⚠ ${errores.clave}`}</span>
            </div>

            <div className="options">
              <label>
                <input type="checkbox" /> Recordarme
              </label>
              <a href="#" onClick={abrirRecuperar}>
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            <span className={`error-message${errores.general ? ' show' : ''}`}>{errores.general && `⚠ ${errores.general}`}</span>
            <button type="submit" className="login-btn">
              Iniciar sesión
            </button>
          </form>
        </section>

        <section className="login-right">
          <div className="bg-photo"></div>
          <div className="bg-grid"></div>
          <span className="floating-shape shape-1"></span>
          <span className="floating-shape shape-2"></span>
          <span className="floating-shape shape-3"></span>
          <div className="overlay">
            <div className="hero-content">
              <span className="badge">SGSP</span>
              <h2>Sistema de Gestión y Seguimiento de Proyectos</h2>
              <p>Gestiona proyectos, empleados, materiales y tareas</p>
              <div className="slider-dots">
                <span></span>
                <span className="active"></span>
                <span></span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <div className="fp-overlay" hidden={!recuperarAbierto} onClick={(e) => e.target === e.currentTarget && cerrarRecuperar()}>
        <div className="fp-card">
          <button type="button" className="fp-close" onClick={cerrarRecuperar}>
            ×
          </button>

          <div className="fp-progress" hidden={paso === 3}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`fp-dot${paso === i ? ' active' : ''}${paso > i ? ' done' : ''}`}></span>
            ))}
          </div>

          <form className="fp-step" hidden={NOMBRES_PASOS[paso] !== 'correo'} onSubmit={enviarCorreo} noValidate>
            <div className="fp-icon">🔑</div>
            <h2>¿Olvidaste tu contraseña?</h2>
            <p className="fp-text">No te preocupes. Escribe el correo con el que te registraste y te enviaremos un código.</p>
            <div className="fp-field">
              <label>Correo electrónico</label>
              <input type="email" className={erroresRec.correo ? 'fp-invalid' : ''} placeholder="correo@empresa.com" value={correoRec} onChange={(e) => setCorreoRec(e.target.value)} />
              <span className="fp-error">{erroresRec.correo}</span>
            </div>
            <button type="submit" className="fp-btn">
              Enviar código
            </button>
            <div className="fp-links">
              <button type="button" className="fp-link" onClick={cerrarRecuperar}>
                ← Volver al inicio de sesión
              </button>
            </div>
          </form>

          <form className="fp-step" hidden={NOMBRES_PASOS[paso] !== 'codigo'} onSubmit={verificarCodigo} noValidate>
            <div className="fp-icon">✉️</div>
            <h2>Revisa tu correo</h2>
            <p className="fp-text">
              Enviamos un código de 6 dígitos a <strong>{correoRec}</strong>
            </p>
            <div className="fp-code-wrap">
              <div className="fp-code">
                {digitos.map((digito, i) => (
                  <input
                    key={i}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    className={erroresRec.codigo ? 'fp-invalid' : ''}
                    value={digito}
                    ref={(el) => (casillas.current[i] = el)}
                    onChange={(e) => cambiarDigito(i, e.target.value)}
                    onKeyDown={(e) => teclaDigito(i, e)}
                  />
                ))}
              </div>
              <span className="fp-error">{erroresRec.codigo}</span>
            </div>
            <div className="fp-demo-hint">
              <strong>Modo prototipo:</strong> no se envía un correo real. Usa el código <strong className="fp-demo-code">{CODIGO_PRUEBA}</strong>.
            </div>
            <button type="submit" className="fp-btn">
              Verificar código
            </button>
            <div className="fp-links">
              <button type="button" className="fp-link" onClick={() => setDigitos(Array(LARGO_CODIGO).fill(''))}>
                Reenviar código
              </button>
              <button type="button" className="fp-link muted" onClick={() => setPaso(0)}>
                Cambiar correo
              </button>
            </div>
          </form>

          <form className="fp-step" hidden={NOMBRES_PASOS[paso] !== 'clave'} onSubmit={restablecerClave} noValidate>
            <div className="fp-icon">🔒</div>
            <h2>Crea tu nueva contraseña</h2>
            <p className="fp-text">Elige una contraseña segura que no hayas usado antes.</p>
            <div className="fp-field">
              <label>Nueva contraseña</label>
              <div className="fp-password-box">
                <input type={verNueva ? 'text' : 'password'} className={erroresRec.nueva ? 'fp-invalid' : ''} placeholder="********" value={nuevaClave} onChange={(e) => setNuevaClave(e.target.value)} />
                <button type="button" className="fp-eye" onClick={() => setVerNueva(!verNueva)}>
                  {verNueva ? '🙈' : '👁'}
                </button>
              </div>
              <span className="fp-error">{erroresRec.nueva}</span>
            </div>
            <ul className="fp-rules">
              <li className={reglas.longitud ? 'ok' : ''}>Mínimo 8 caracteres</li>
              <li className={reglas.mayuscula ? 'ok' : ''}>Una letra mayúscula</li>
              <li className={reglas.numero ? 'ok' : ''}>Un número</li>
            </ul>
            <div className="fp-field">
              <label>Confirmar contraseña</label>
              <div className="fp-password-box">
                <input type={verConfirmar ? 'text' : 'password'} className={erroresRec.confirmar ? 'fp-invalid' : ''} placeholder="********" value={confirmarClave} onChange={(e) => setConfirmarClave(e.target.value)} />
                <button type="button" className="fp-eye" onClick={() => setVerConfirmar(!verConfirmar)}>
                  {verConfirmar ? '🙈' : '👁'}
                </button>
              </div>
              <span className="fp-error">{erroresRec.confirmar}</span>
            </div>
            <button type="submit" className="fp-btn">
              Restablecer contraseña
            </button>
          </form>

          <div className="fp-step" hidden={NOMBRES_PASOS[paso] !== 'listo'}>
            <div className="fp-icon success">✓</div>
            <h2>¡Contraseña actualizada!</h2>
            <p className="fp-text">Tu contraseña se restableció correctamente. Ya puedes iniciar sesión.</p>
            <button type="button" className="fp-btn" onClick={cerrarRecuperar}>
              Ir a iniciar sesión
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
