Crea CLAUDE.md en la raíz con este contenido exacto y no hagas nada más:

# Prueba técnica Helisa: catálogo de cuentas (PUC)

## Cómo trabajar conmigo
- Soy desarrolladora Full Stack Junior en una prueba grabada de 2 horas y explico en voz alta.
- Actúa como un senior que acompaña: propón, explica el porqué en máximo 3 líneas y déjame decidir.
- Piezas pequeñas, un archivo o una función a la vez.
- Estoy en un Mac prestado y no lo conozco. Cuando deba hacer algo fuera del código (terminal, atajos, abrir archivos, navegador), dime exactamente qué tecla (⌘ Cmd, ⌥ Option, ⌃ Control), qué menú o qué botón, y cómo verifico que funcionó.
- Si algo falla, explica la causa antes de cambiar código.
- Meta: terminar completo, no perfecto. Si el tiempo no alcanza, se recorta backend para que el front funcione.
- Commits pequeños, conventional y en español. Haz commit cuando desarrollemos commits convetionals feat fix docs  chore .

## Entorno
- Mac, terminal zsh. Comandos: npm run dev (API :3000, web :5173), npm test (Vitest de la API), npm run build, npm run lint.
- API: NestJS 12 en modo ESM: los imports internos llevan extensión .js (./cuenta.js). Pruebas con Vitest, no Jest.
- Web: React 19 + Vite + TypeScript, sin librerías extra.
- No instalar class-validator, Swagger, ORM ni librerías de estado.

## Reglas de negocio
1. Cada cuenta tiene código (solo dígitos, guardado como string) y nombre (obligatorio, sin espacios sobrantes).
2. La longitud define el nivel: 1 CLASE, 2 GRUPO, 4 CUENTA, 6 SUBCUENTA. Otra longitud es inválida.
3. El padre es el prefijo del nivel anterior: 110505 -> 1105 -> 11 -> 1. Las clases no tienen padre.
4. No se crea una cuenta si su padre no existe.
5. No se elimina una cuenta con hijas.
6. Solo las cuentas sin hijas admiten movimientos (admiteMovimientos es calculado, no se guarda).
7. El código es único.
8. La naturaleza (DEBITO o CREDITO) es obligatoria al crear una clase; en otro nivel es error 400. Los descendientes la heredan y se calcula al armar el árbol.

## Arquitectura (Clean Architecture + Composite)
Regla: infraestructura -> aplicacion -> dominio, nunca al revés.
api/src/catalogo/
  dominio/ (TypeScript puro, sin @nestjs): codigo-cuenta.ts, cuenta.ts, naturaleza.ts, errores.ts, cuenta.repositorio.ts (interfaz + token Symbol), construir-arbol.ts (lista plana -> árbol Composite)
  aplicacion/: crear-cuenta.caso-uso.ts, obtener-arbol.caso-uso.ts, eliminar-cuenta.caso-uso.ts
  infraestructura/: persistencia/cuenta-en-memoria.repositorio.ts, http/cuentas.controller.ts, http/filtro-errores-dominio.ts
  catalogo.module.ts
web/src/features/catalogo/: tipos.ts, api.ts, useCatalogo.ts, components/ArbolCuentas.tsx, NodoCuenta.tsx (recursivo), FormularioCuenta.tsx
Pruebas *.spec.ts junto al archivo que prueban.

## Contrato de la API
- POST /cuentas { codigo, nombre, naturaleza? } -> 201 cuenta | 400 inválido | 409 duplicado | 422 padre no existe
- GET /cuentas -> 200 árbol
- DELETE /cuentas/:codigo -> 204 | 404 no existe | 409 tiene hijas
Nodo: { codigo, nombre, nivel, naturaleza, admiteMovimientos, hijas: [] }
Error: { error: "PADRE_NO_EXISTE", mensaje: "La cuenta padre 11 no existe", campo: "codigo" }

## Catálogo precargado
1 Activo (DEBITO) > 11 Disponible > 1105 Caja > 110505 Caja general, 110510 Caja menor
2 Pasivo (CREDITO) > 21 Obligaciones financieras > 2105 Bancos nacionales

## Entrega (según el enunciado)
- Borrar la pantalla de prueba que trae web/.
- Reemplazar el README por uno propio: cómo se corre, qué decisiones tomé, qué dejé afuera y qué haría con más tiempo.
- Las decisiones de capas, entidades, repositorios y manejo de estado son mías y debo poder explicarlas en voz alta: anotar el porqué de cada una para el README.