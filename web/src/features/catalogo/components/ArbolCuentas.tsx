import type { Nodo } from '../tipos'
import { NodoCuenta } from './NodoCuenta'

interface Props {
  arbol: Nodo[]
  onEliminar: (codigo: string) => void
}

export function ArbolCuentas({ arbol, onEliminar }: Props) {
  if (arbol.length === 0) return <p>No hay cuentas en el catálogo.</p>

  return (
    <ul className="arbol">
      {arbol.map((nodo) => (
        <NodoCuenta key={nodo.codigo} nodo={nodo} onEliminar={onEliminar} />
      ))}
    </ul>
  )
}
