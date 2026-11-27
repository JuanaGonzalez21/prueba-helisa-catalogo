import { ArbolCuentas } from './features/catalogo/components/ArbolCuentas'
import { FormularioCuenta } from './features/catalogo/components/FormularioCuenta'
import { useCatalogo } from './features/catalogo/useCatalogo'

/** Container: owns the state through useCatalogo; components only render. */
function App() {
  const { arbol, cargando, error, crear, eliminar } = useCatalogo()
  // An empty tree after a failed load means "unknown", not "no accounts".
  const cargaFallida = error !== null && arbol.length === 0

  return (
    <main>
      <h1>Catálogo de cuentas</h1>

      <FormularioCuenta onCrear={crear} />

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      {cargando ? (
        <p>Cargando catálogo…</p>
      ) : (
        !cargaFallida && <ArbolCuentas arbol={arbol} onEliminar={eliminar} />
      )}
    </main>
  )
}

export default App
