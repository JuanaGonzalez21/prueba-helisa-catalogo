# Catálogo de cuentas (PUC)

Módulo para administrar el catálogo de cuentas contables: una API en NestJS que aplica las reglas del PUC y una pantalla en React que muestra el árbol, crea cuentas y elimina las que no tienen hijas.

| Carpeta | Qué hay | Puerto |
|---------|---------|:------:|
| `api/` | NestJS 12 (ESM) con Clean Architecture | 3000 |
| `web/` | React 19 + Vite + TypeScript | 5173 |

## Cómo correrlo

Requisitos: **Node 22** (`nvm use` lee `.nvmrc`) y **npm 10 o superior**.

```bash
npm install     # instala la raíz, api/ y web/
npm run dev     # levanta la API y el front juntos
```

Abre http://localhost:5173. Arranca con el catálogo precargado:

```text
1 Activo (DEBITO) > 11 Disponible > 1105 Caja > 110505 Caja general, 110510 Caja menor
2 Pasivo (CREDITO) > 21 Obligaciones financieras > 2105 Bancos nacionales
```

| Script | Qué hace |
|--------|----------|
| `npm run dev` | API y front en modo watch |
| `npm test` | Pruebas unitarias de la API (dominio, casos de uso y repositorio) |
| `npm run test:e2e --prefix api` | Pruebas del contrato HTTP con supertest |
| `npm run build` | Compila los dos |
| `npm run lint` | oxlint en los dos |

**Si el 5173 está ocupado**, Vite salta solo al siguiente puerto y no hay que hacer nada: sin `WEB_ORIGIN`, la API acepta cualquier `http://localhost:<puerto>`. Para fijar un origen exacto (por ejemplo, fuera de desarrollo), define `WEB_ORIGIN`.

**Si el 3000 está ocupado**, la API toma `PORT` y el front busca la API en `VITE_API_URL`:

```bash
PORT=3011 VITE_API_URL=http://localhost:3011 \
  npx concurrently "npm run start:dev --prefix api" "npm run dev --prefix web"
```

## Contrato de la API

| Método | Ruta | Respuestas |
|--------|------|------------|
| `GET` | `/cuentas` | `200` árbol |
| `POST` | `/cuentas` `{ codigo, nombre, naturaleza? }` | `201` cuenta · `400` inválido · `409` duplicado · `422` padre no existe |
| `DELETE` | `/cuentas/:codigo` | `204` · `404` no existe · `409` tiene hijas |

Nodo: `{ codigo, nombre, nivel, naturaleza, admiteMovimientos, hijas: [] }`.
Error: `{ "error": "PADRE_NO_EXISTE", "mensaje": "La cuenta padre 12 no existe", "campo": "codigo" }`. Los errores que no son del dominio (JSON mal escrito, cuerpo que no es objeto, ruta inexistente, fallo inesperado) usan la misma forma sin `campo`: `SOLICITUD_INVALIDA`, `RECURSO_NO_EXISTE`, `ERROR_INTERNO`.

## Decisiones

### Arquitectura: Clean Architecture con dependencias hacia adentro

```text
api/src/catalogo/
  dominio/          TypeScript puro, sin Nest: reglas del negocio
  aplicacion/       casos de uso: crear, eliminar, obtener árbol
  infraestructura/  Nest y detalles: controller, filtro HTTP, repositorio en memoria
```

- **El dominio no conoce Nest ni HTTP.** Las reglas se prueban sin levantar nada, y si mañana cambia el framework no hay que reescribirlas.
- **El repositorio es un puerto.** `CuentaRepositorio` es una interfaz del dominio; la versión en memoria es solo un adaptador. Para cambiar a una base de datos se escribe otro adaptador y se cambia una línea en `catalogo.module.ts`.
- **Un archivo por caso de uso.** Al ver la carpeta se entiende qué hace el sistema, y cada caso depende solo de lo que usa. Los casos de uso son clases simples, sin `@Injectable`; el módulo los conecta con `useFactory`.

### Dominio

- **`CodigoCuenta` es un objeto de valor.** Su constructor es privado y solo se crea validado: solo dígitos, longitud 1/2/4/6. Calcula su nivel y su padre (`110505 → 1105 → 11 → 1`). Se guarda como string para no perder ceros y poder sacar el padre con `slice`.
- **La naturaleza solo se guarda en las clases.** Los descendientes la heredan y se calcula al armar el árbol, igual que `admiteMovimientos` (que es verdadero si no tiene hijas). Ningún dato derivado se guarda, así que no puede quedar desincronizado.
- **`construirArbol` arma un Composite en una pasada.** Ordena por código, así cada padre llega antes que sus hijas porque su código es un prefijo de los de ellas.
- **Errores de dominio sin códigos HTTP.** `ErrorDominio` lleva un tipo (`PADRE_NO_EXISTE`…) y el filtro de infraestructura lo traduce al status. El mapa usa `Record<TipoErrorDominio, HttpStatus>`, así que un tipo de error nuevo sin status no compila.
- **Estricto con la entrada.** `" 11"` se rechaza (el recorte de espacios es solo para el nombre), igual que `"debito"` en minúsculas, un código enviado como número o `"naturaleza": null` en una cuenta que no es clase (enviar el campo cuenta como enviarlo, aunque sea `null`).

### Front

- **Contenedor y presentación.** `useCatalogo` habla con la API y guarda el estado; `App` lo conecta; `ArbolCuentas`, `NodoCuenta` (recursivo) y `FormularioCuenta` solo reciben props.
- **El servidor es la única fuente de verdad.** Después de crear o eliminar se vuelve a pedir el árbol, en vez de copiar en el cliente la herencia de naturaleza o `admiteMovimientos`.
- **El formulario no duplica reglas.** No usa `required` ni `pattern`: muestra el `mensaje` que devuelve la API y marca el campo que indica `campo`. "Eliminar" se deshabilita en cuentas con hijas, pero el backend igual responde 409.
- **Sin librerías extra.** Solo React y `fetch`; el estado de este tamaño no necesita una librería.

### Pruebas

- **TDD en el backend:** cada pieza empezó con su prueba fallando. Hay 80 pruebas unitarias y 20 e2e que verifican cada respuesta del contrato.
- **Casos de uso sin mocks:** se prueban con el repositorio en memoria real, que es más simple y prueba la integración de verdad.

## Qué dejé afuera

- **Persistencia real:** los datos viven en memoria y se reinician al reiniciar la API.
- **Pruebas del front:** no hay librería de testing instalada y la consigna pedía no sumar librerías. Lo verifiqué a mano en el navegador: árbol, 422 con su mensaje, creación y eliminación.
- **Editar cuentas**, confirmar antes de eliminar, buscar o colapsar ramas del árbol.
- **Documentación OpenAPI/Swagger y class-validator**, excluidos a propósito. El cuerpo del POST se valida a mano en el controller.

## Qué haría con más tiempo

1. Un adaptador con SQLite o Postgres que cumpla `CuentaRepositorio`, con métodos `async`.
2. Pruebas del front con Vitest y Testing Library: formulario, errores y árbol recursivo.
3. Editar el nombre de una cuenta y pedir confirmación al eliminar.
4. Buscador y ramas colapsables para catálogos grandes.
5. CI que corra lint, build, pruebas unitarias y e2e en cada push.
