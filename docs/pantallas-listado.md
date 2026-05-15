# Pantallas de listado
Convención de layout para **todos los listados** del producto (tablas en desktop, cards en mobile/tablet). Implementación de referencia: `src/components/albaranes/ListadoAlbaranesCompraOrganism.tsx`.

**Estilos:** la app no usa Tailwind en TSX; maquetación en `*.module.css` (flex/grid) y apariencia en `@deipe/ui-react` (props `variant`, `tone`, `align`, `emphasis`, etc.).
## Objetivo
Unificar la experiencia entre módulos: misma jerarquía visual, mismas zonas (header, toolbar, body), mismos componentes del design system (`@deipe/ui-react`) y mismos breakpoints.
## Breakpoints
| Rango | Comportamiento |
|-------|----------------|
| `< 1024px` | Mobile / tablet: cards, filtros colapsables, paginador centrado |
| `≥ 1024px` | Desktop: tabla con filtros por columna, toolbar en fila, paginador a la derecha |
Breakpoint principal de cambio de patrón: **1024px** (`lg`).
---
## Estructura general (3 secciones verticales)
Toda pantalla de listado es una columna con `gap` consistente (p. ej. `1rem`) entre bloques envueltos en `Card` con `radius="lg"` cuando corresponda.
1. HEADER — Módulo / título
2. TOOLBAR — Acciones 
3. BODY — Filtros + datos + pie
---
## Desktop (≥ 1024px)
### 1. Header
- **Contenido:** nombre del módulo o pantalla (un solo `h1`).
- **Ubicación:** primera `Card`, padding compacto.
- **Sin acciones** en esta franja (las acciones van en la toolbar).
### 2. Toolbar
- **Contenedor:** `Card` separada bajo el header.
- **Distribución horizontal** (`justify-content: space-between`):
  - **Izquierda — acciones de gestión:** crear, editar masivo, operaciones sobre el conjunto de registros (p. ej. «Nuevo …»).
  - **Derecha — acciones de documentos:** exportar, descargar, informes, impresión.
- **Componentes:** `Button` con `size="toolbar"`; menús con `DropdownMenu` alineado `end` en acciones de documento.
### 3. Body (una `Card` principal)
#### 3.1 Header del body — Filtros globales
- **Fila única** con `justify-content: space-between`:
  - **Izquierda:** filtros de contexto (fechas, tienda, estado, etc.) en `filtersLeading`.
  - **Derecha:** búsqueda global + botón «Buscar» en `searchGroup`.
- **Controles:** `Input` / `Select` / `DatePicker` con `surface="filter"`.
- **`role="group"`** y `aria-label="Filtros de listado"`.
#### 3.2 Body del body — Tabla
- **Tabla:** átomo `Table` de `@deipe/ui-react`.
- **Cabecera:** una fila con **filtros por columna** y **ordenación** (patrón `FilterableHead` o equivalente con `@tanstack/react-table` en features).
- **Barra auxiliar** (opcional): si hay filtros activos, fila superior con «Limpiar filtros» alineada a la **derecha**.
- **Scroll:** contenedor horizontal solo en la tabla (`tableScroll`), no en toda la página.
- **Footer de tabla** (si aplica totales por columna): `TableFooter` con `tone="sunken"`.
#### 3.3 Footer del body — Paginación y resultados
- **Contenedor:** `paginationBar` con borde superior.
- **Izquierda:** texto `Total resultados: {n}` (`paginationTotal`), formato locale `es-ES`, cifras tabulares.
- **Derecha:** componente `Pagination` (`size="sm"`).
- **Regla fija:** en desktop el paginador **nunca** queda centrado; `justify-content: space-between` desde `lg`.
---
## Mobile / Tablet (< 1024px)
### 1. Header
- **Misma `Card`**, layout en fila:
  - **Izquierda:** título del módulo (`h1`).
  - **Derecha:** acciones prioritarias (icono descarga, CTA «Nuevo», etc.).
- Las acciones de gestión/documento que no caben pueden ir a menú overflow.
### 2. Filtros globales
- **Búsqueda rápida** visible (input ancho completo, debounce + Enter).
- **Resto de filtros:** **colapsados por defecto** tras botón «Filtros» (`aria-expanded`).
- Panel expandido: grid 1 columna (&lt; 640px) o 2 columnas (≥ 640px).
- Mismos campos que en desktop; no duplicar reglas de negocio, solo presentación.
### 3. Body del listado
#### Header interno
- **Total resultados** visible **antes** del listado de cards (no en el footer).
#### Body
- **Sin tabla:** listado de **cards** específicas del dominio (p. ej. `AlbaranRowCard`).
- Cada card es un componente molécula en `features/.../listado/components/` o `components/[dominio]/`.
#### Footer
- **Paginador centrado** (`justify-content: center` entre `sm` y `lg`).
- El texto de total puede ocultarse en el footer si ya está en el header (evitar duplicado en la misma vista).
---