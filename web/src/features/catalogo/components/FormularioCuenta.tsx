import { useState, type FormEvent } from 'react'
import type { Naturaleza, NuevaCuenta } from '../tipos'
import type { ErrorFormulario } from '../useCatalogo'

interface Props {
  onCrear: (datos: NuevaCuenta) => Promise<ErrorFormulario | null>
}

export function FormularioCuenta({ onCrear }: Props) {
  const [codigo, setCodigo] = useState('')
  const [nombre, setNombre] = useState('')
  const [naturaleza, setNaturaleza] = useState<Naturaleza>('DEBITO')
  const [error, setError] = useState<ErrorFormulario | null>(null)
  const [enviando, setEnviando] = useState(false)

  // Only classes (1 digit) declare naturaleza; the rest inherit it.
  const esClase = codigo.length === 1

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setEnviando(true)
    const resultado = await onCrear({
      codigo,
      nombre,
      naturaleza: esClase ? naturaleza : undefined,
    })
    setEnviando(false)
    setError(resultado)
    if (!resultado) {
      setCodigo('')
      setNombre('')
    }
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <h2>Nueva cuenta</h2>

      <label>
        Código
        <input
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          inputMode="numeric"
          placeholder="Ej. 110515"
          aria-invalid={error?.campo === 'codigo'}
        />
        <small>1, 2, 4 o 6 dígitos. El padre debe existir.</small>
      </label>

      <label>
        Nombre
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej. Caja auxiliar"
          aria-invalid={error?.campo === 'nombre'}
        />
      </label>

      <label>
        Naturaleza
        <select
          value={naturaleza}
          onChange={(e) => setNaturaleza(e.target.value as Naturaleza)}
          disabled={!esClase}
          aria-invalid={error?.campo === 'naturaleza'}
        >
          <option value="DEBITO">Débito</option>
          <option value="CREDITO">Crédito</option>
        </select>
        <small>
          {esClase ? 'Obligatoria para una clase.' : 'Se hereda de la clase.'}
        </small>
      </label>

      <button type="submit" disabled={enviando}>
        {enviando ? 'Creando…' : 'Crear cuenta'}
      </button>

      {error && (
        <p role="alert" className="error">
          {error.mensaje}
        </p>
      )}
    </form>
  )
}
