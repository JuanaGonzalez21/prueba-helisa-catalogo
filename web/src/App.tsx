import { ArbolCuentas } from './features/catalogo/components/ArbolCuentas'
import { FormularioCuenta } from './features/catalogo/components/FormularioCuenta'
import { useCatalogo } from './features/catalogo/useCatalogo'

/** Container: owns the state through useCatalogo; components only render. */
function App() {
  const { arbol, cargando, error, crear, eliminar } = useCatalogo()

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
        <ArbolCuentas arbol={arbol} onEliminar={eliminar} />
      )}
    </main>
  )
}

export default App
