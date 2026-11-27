import type { Nodo } from '../tipos'

interface Props {
  nodo: Nodo
  onEliminar: (codigo: string) => void
}

/** Composite leaf/branch: renders itself and, recursively, its children. */
export function NodoCuenta({ nodo, onEliminar }: Props) {
  const tieneHijas = nodo.hijas.length > 0

  return (
    <li>
      <div className="nodo">
        <span className="codigo">{nodo.codigo}</span>
        <span className="nombre">{nodo.nombre}</span>
        <span className="etiqueta">{nodo.nivel}</span>
        <span className="etiqueta">{nodo.naturaleza}</span>
        {nodo.admiteMovimientos && (
          <span className="etiqueta movimientos">Admite movimientos</span>
        )}
        <button
          type="button"
          onClick={() => onEliminar(nodo.codigo)}
          disabled={tieneHijas}
          title={tieneHijas ? 'No se puede eliminar: tiene cuentas hijas' : undefined}
          aria-label={`Eliminar cuenta ${nodo.codigo}`}
        >
          Eliminar
        </button>
      </div>

      {tieneHijas && (
        <ul>
          {nodo.hijas.map((hija) => (
            <NodoCuenta key={hija.codigo} nodo={hija} onEliminar={onEliminar} />
          ))}
        </ul>
      )}
    </li>
  )
}
