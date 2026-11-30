export default function VentanaFormulario({ abierto = true, titulo, alCerrar, ancha = false, children }) {
  if (!abierto) return null
  return (
    <div className="sgsp-modal">
      <div className="sgsp-modal-overlay" onClick={alCerrar}></div>
      <div className={`sgsp-modal-box${ancha ? ' ancho' : ''}`}>
        <div className="sgsp-modal-header">
          <h2>{titulo}</h2>
          <button type="button" className="sgsp-modal-close" onClick={alCerrar}>✕</button>
        </div>
        <div className="sgsp-modal-content">{children}</div>
      </div>
    </div>
  )
}

export function Campo({ etiqueta, completo = false, children }) {
  return (
    <div className={`sgsp-form-group${completo ? ' full-width' : ''}`}>
      <label>{etiqueta}</label>
      {children}
    </div>
  )
}

export function AccionesFormulario({ alCancelar, textoGuardar = 'Guardar', textoCancelar = 'Cancelar' }) {
  return (
    <div className="sgsp-form-actions">
      <button type="button" className="sgsp-cancel-btn" onClick={alCancelar}>{textoCancelar}</button>
      {textoGuardar && <button type="submit" className="sgsp-save-btn">{textoGuardar}</button>}
    </div>
  )
}

export function DetalleGrid({ datos }) {
  return (
    <div className="sgsp-detalle-grid">
      {datos.map((fila) => (
        <div key={fila[0]}><strong>{fila[0]}</strong><span>{fila[1]}</span></div>
      ))}
    </div>
  )
}

export function VentanaSimple({ titulo, alCerrar, children }) {
  return (
    <VentanaFormulario titulo={titulo} alCerrar={alCerrar}>
      {children}
    </VentanaFormulario>
  )
}

export function FilaDetalle({ etiqueta, valor }) {
  return (
    <p style={{ margin: '8px 0', display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}>
      <span style={{ color: '#6B7280' }}>{etiqueta}</span>
      <strong>{valor}</strong>
    </p>
  )
}
