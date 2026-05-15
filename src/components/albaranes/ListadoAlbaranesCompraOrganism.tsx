import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  Badge,
  Button,
  Card,
  DatePicker,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  Label,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@deipe/ui-react'
import { ChevronDown, ChevronUp, Download, Filter, Plus, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import styles from './ListadoAlbaranesCompraOrganism.module.css'

const TOTAL_REGISTROS = 1043
const PAGE_SIZE = 14
const TOTAL_PAGES = Math.ceil(TOTAL_REGISTROS / PAGE_SIZE)
const BUSQUEDA_DEBOUNCE_MS = 400

function rowMatchesBusqueda(row: Row, query: string) {
  if (!query) return true
  const q = query.toLowerCase()
  return (
    row.nAlba.toLowerCase().includes(q) ||
    row.docProveedor.toLowerCase().includes(q) ||
    row.ordenTrabajo.toLowerCase().includes(q)
  )
}

type Row = {
  id: string
  nAlba: string
  fechaEmision: string
  fechaInv: string
  fechaRecepcion: string
  proveedor: string
  docProveedor: string
  ordenTrabajo: string
  total: string
  tienda: string
  facturado: 'Si' | 'No'
  estado: 'COMPLETADO' | 'PENDIENTE'
}

type ColumnKey = keyof Omit<Row, 'id'>

const COLUMN_KEYS: ColumnKey[] = [
  'nAlba',
  'tienda',
  'fechaEmision',
  'fechaInv',
  'fechaRecepcion',
  'proveedor',
  'docProveedor',
  'ordenTrabajo',
  'facturado',
  'total',
  'estado',
]

const emptyColumnFilters = (): Record<ColumnKey, string> =>
  COLUMN_KEYS.reduce(
    (acc, k) => {
      acc[k] = ''
      return acc
    },
    {} as Record<ColumnKey, string>,
  )

/** Valores vacíos o guión largo de placeholder → celda en blanco. */
function displayOptional(value: string) {
  const v = value.trim()
  return !v || v === '—' ? '' : v
}

const MOCK_ROWS: Row[] = [
  {
    id: '1',
    nAlba: 'ALB-24001',
    fechaEmision: '12/04/2026',
    fechaInv: '13/04/2026',
    fechaRecepcion: '14/04/2026',
    proveedor: 'Distribuciones Norte S.L.',
    docProveedor: 'DP-99821',
    ordenTrabajo: 'OT-4412',
    total: '124,50€',
    tienda: 'Madrid Centro',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '2',
    nAlba: 'ALB-24002',
    fechaEmision: '11/04/2026',
    fechaInv: '12/04/2026',
    fechaRecepcion: '13/04/2026',
    proveedor: 'Óptica Mayorista',
    docProveedor: 'OM-22109',
    ordenTrabajo: '',
    total: '89,20€',
    tienda: 'Barcelona',
    facturado: 'Si',
    estado: 'COMPLETADO',
  },
  {
    id: '3',
    nAlba: 'ALB-24003',
    fechaEmision: '10/04/2026',
    fechaInv: '11/04/2026',
    fechaRecepcion: '12/04/2026',
    proveedor: 'Lentes Europa',
    docProveedor: 'LE-55001',
    ordenTrabajo: 'OT-4408',
    total: '210,00€',
    tienda: 'Valencia',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '4',
    nAlba: 'ALB-24004',
    fechaEmision: '09/04/2026',
    fechaInv: '10/04/2026',
    fechaRecepcion: '11/04/2026',
    proveedor: 'Suministros Visión',
    docProveedor: 'SV-778',
    ordenTrabajo: 'OT-4401',
    total: '45,99€',
    tienda: 'Sevilla',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '5',
    nAlba: 'ALB-24005',
    fechaEmision: '08/04/2026',
    fechaInv: '09/04/2026',
    fechaRecepcion: '10/04/2026',
    proveedor: 'Distribuciones Norte S.L.',
    docProveedor: 'DP-99702',
    ordenTrabajo: '',
    total: '312,75€',
    tienda: 'Madrid Centro',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '6',
    nAlba: 'ALB-24006',
    fechaEmision: '07/04/2026',
    fechaInv: '08/04/2026',
    fechaRecepcion: '09/04/2026',
    proveedor: 'Óptica Mayorista',
    docProveedor: 'OM-22088',
    ordenTrabajo: 'OT-4395',
    total: '68,00€',
    tienda: 'Bilbao',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '7',
    nAlba: 'ALB-24007',
    fechaEmision: '06/04/2026',
    fechaInv: '07/04/2026',
    fechaRecepcion: '08/04/2026',
    proveedor: 'Lentes Europa',
    docProveedor: 'LE-54990',
    ordenTrabajo: 'OT-4390',
    total: '156,30€',
    tienda: 'Barcelona',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '8',
    nAlba: 'ALB-24008',
    fechaEmision: '05/04/2026',
    fechaInv: '06/04/2026',
    fechaRecepcion: '07/04/2026',
    proveedor: 'Suministros Visión',
    docProveedor: 'SV-765',
    ordenTrabajo: '',
    total: '22,10€',
    tienda: 'Zaragoza',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '9',
    nAlba: 'ALB-24009',
    fechaEmision: '04/04/2026',
    fechaInv: '05/04/2026',
    fechaRecepcion: '06/04/2026',
    proveedor: 'Distribuciones Norte S.L.',
    docProveedor: 'DP-99650',
    ordenTrabajo: 'OT-4382',
    total: '77,40€',
    tienda: 'Málaga',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '10',
    nAlba: 'ALB-24010',
    fechaEmision: '03/04/2026',
    fechaInv: '04/04/2026',
    fechaRecepcion: '05/04/2026',
    proveedor: 'Óptica Mayorista',
    docProveedor: 'OM-22040',
    ordenTrabajo: '',
    total: '199,99€',
    tienda: 'Madrid Centro',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '11',
    nAlba: 'ALB-24011',
    fechaEmision: '02/04/2026',
    fechaInv: '03/04/2026',
    fechaRecepcion: '04/04/2026',
    proveedor: 'Lentes Europa',
    docProveedor: 'LE-54912',
    ordenTrabajo: 'OT-4375',
    total: '54,25€',
    tienda: 'Barcelona',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '12',
    nAlba: 'ALB-24012',
    fechaEmision: '01/04/2026',
    fechaInv: '02/04/2026',
    fechaRecepcion: '03/04/2026',
    proveedor: 'Suministros Visión',
    docProveedor: 'SV-740',
    ordenTrabajo: '',
    total: '33,00€',
    tienda: 'Valencia',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '13',
    nAlba: 'ALB-24013',
    fechaEmision: '31/03/2026',
    fechaInv: '01/04/2026',
    fechaRecepcion: '02/04/2026',
    proveedor: 'Distribuciones Norte S.L.',
    docProveedor: 'DP-99501',
    ordenTrabajo: 'OT-4368',
    total: '141,60€',
    tienda: 'Sevilla',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
  {
    id: '14',
    nAlba: 'ALB-24014',
    fechaEmision: '30/03/2026',
    fechaInv: '31/03/2026',
    fechaRecepcion: '01/04/2026',
    proveedor: 'Óptica Mayorista',
    docProveedor: 'OM-21999',
    ordenTrabajo: 'OT-4360',
    total: '63,66€',
    tienda: 'Bilbao',
    facturado: 'No',
    estado: 'COMPLETADO',
  },
]

function FilterableHead({
  children,
  className,
  colKey,
  value,
  onChange,
  align = 'start',
}: {
  children: ReactNode
  className?: string
  colKey: ColumnKey
  value: string
  onChange: (v: string) => void
  align?: 'start' | 'end'
}) {
  const active = value.trim().length > 0
  return (
    <TableHead tone="sunken" caps textAlign={align === 'end' ? 'end' : 'start'} className={className}>
      <span className={align === 'end' ? styles.flexInlineEnd : styles.flexInline}>
        {children}
        <span className={styles.sortChevrons} aria-hidden>
          <ChevronUp className={styles.iconFilter} />
          <ChevronDown className={cn(styles.iconFilter, styles.sortChevronOffset)} />
        </span>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={`Filtrar columna ${colKey}`}
              className={styles.filterHeadBtn}
              aria-pressed={active}
            >
              <Filter className={styles.iconFilter} />
            </button>
          </PopoverTrigger>
          <PopoverContent align={align} sideOffset={6} className={styles.popoverFilter}>
            <p className={styles.popoverFilterTitle}>{children}</p>
            <Input
              size="sm"
              surface="filter"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Escribe para filtrar…"
              className={styles.filterInputCompact}
              autoFocus
            />
            {active ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange('')}
                className={styles.clearFilterBtn}
              >
                <X className={styles.iconFilter} />
                Limpiar filtro
              </Button>
            ) : null}
          </PopoverContent>
        </Popover>
      </span>
    </TableHead>
  )
}

function StatusCount({ variant, count }: { variant: 'success' | 'warning' | 'brand'; count: number }) {
  return (
    <Badge variant={variant} shape="pill" size="sm">
      {count}
    </Badge>
  )
}

function formatImporte(total: string) {
  return `${total.replace(/€/g, '').trim()} €`
}

function estadoLabel(estado: Row['estado']) {
  return estado === 'COMPLETADO' ? 'Completado' : 'Pendiente'
}

function AlbaranRowCard({ row }: { row: Row }) {
  const completado = row.estado === 'COMPLETADO'
  const ordenTrabajo = displayOptional(row.ordenTrabajo)
  const fechaInv = displayOptional(row.fechaInv)

  return (
    <article className={styles.listRowCard}>
      <div className={styles.listRowCardRow}>
        <div className={styles.listRowCardRowMain}>
          <span className={styles.listRowCardAlba}>{row.nAlba}</span>
          <span className={styles.listRowCardDoc}>{row.docProveedor}</span>
          <Badge variant={completado ? 'success' : 'warning'} size="sm" shape="pill" className={styles.badgeShrink}>
            {estadoLabel(row.estado)}
          </Badge>
        </div>
        <span className={styles.listRowCardTotal}>{formatImporte(row.total)}</span>
      </div>

      <div className={styles.listRowCardRow}>
        <p className={styles.listRowCardSubtitle}>
          <strong className={styles.listRowCardTienda}>{row.tienda}</strong>
          <span className={styles.listRowCardSubtitleSep}> — </span>
          <span className={styles.listRowCardProveedor}>{row.proveedor}</span>
        </p>
        {ordenTrabajo ? <span className={styles.listRowCardOt}>{ordenTrabajo}</span> : null}
      </div>

      <div className={styles.listRowCardRow}>
        <span className={styles.listRowCardDates}>
          Emisión: {row.fechaEmision}
          <span className={styles.listRowCardDatesSep}> · </span>
          Recepción: {row.fechaRecepcion}
          {fechaInv ? (
            <>
              <span className={cn(styles.listRowCardDatesSep, styles.listRowCardDateInv)}> · </span>
              <span className={styles.listRowCardDateInv}>Inventariado: {fechaInv}</span>
            </>
          ) : null}
        </span>
        <div className={styles.listRowCardFactuBadges}>
          <Badge
            variant={row.facturado === 'Si' ? 'success' : 'neutral'}
            size="sm"
            shape="pill"
            className={styles.badgeShrink}
          >
            Facturado: {row.facturado}
          </Badge>
        </div>
      </div>
    </article>
  )
}

export function ListadoAlbaranesCompraOrganism() {
  const [tipoFecha, setTipoFecha] = useState('emision')
  const [desde, setDesde] = useState<Date | undefined>(new Date(2026, 3, 14))
  const [hasta, setHasta] = useState<Date | undefined>(new Date(2026, 4, 14))
  const [tienda, setTienda] = useState('todas')
  const [busquedaInput, setBusquedaInput] = useState('')
  const [busquedaAplicada, setBusquedaAplicada] = useState('')
  const [page, setPage] = useState(1)
  const [colFilters, setColFilters] = useState<Record<ColumnKey, string>>(emptyColumnFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const busquedaDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const applyBusqueda = (value: string) => {
    setBusquedaAplicada(value.trim())
    setPage(1)
  }

  const clearAllFilters = () => {
    setColFilters(emptyColumnFilters())
    setBusquedaInput('')
    if (busquedaDebounceRef.current) clearTimeout(busquedaDebounceRef.current)
    setBusquedaAplicada('')
    setPage(1)
  }

  const scheduleBusquedaDebounce = (value: string) => {
    if (busquedaDebounceRef.current) clearTimeout(busquedaDebounceRef.current)
    busquedaDebounceRef.current = setTimeout(() => {
      applyBusqueda(value)
    }, BUSQUEDA_DEBOUNCE_MS)
  }

  useEffect(
    () => () => {
      if (busquedaDebounceRef.current) clearTimeout(busquedaDebounceRef.current)
    },
    [],
  )

  const handleBusquedaInputChange = (value: string) => {
    setBusquedaInput(value)
    scheduleBusquedaDebounce(value)
  }

  const handleBusquedaKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (busquedaDebounceRef.current) clearTimeout(busquedaDebounceRef.current)
    applyBusqueda(busquedaInput)
  }

  const filteredRows = useMemo(
    () =>
      MOCK_ROWS.filter((row) => {
        if (!rowMatchesBusqueda(row, busquedaAplicada)) return false
        return COLUMN_KEYS.every((key) => {
          const q = colFilters[key].trim().toLowerCase()
          if (!q) return true
          return String(row[key]).toLowerCase().includes(q)
        })
      }),
    [colFilters, busquedaAplicada],
  )

  const hasColumnFilters = useMemo(
    () => COLUMN_KEYS.some((k) => colFilters[k].trim().length > 0) || busquedaAplicada.length > 0,
    [colFilters, busquedaAplicada],
  )

  const totalFiltrado = useMemo(
    () =>
      filteredRows.reduce((acc, r) => {
        const normalized = r.total.replace(/€/g, '').trim().replace(/\s/g, '').replace(',', '.')
        const n = Number.parseFloat(normalized)
        return acc + (Number.isFinite(n) ? n : 0)
      }, 0),
    [filteredRows],
  )

  return (
    <div className={styles.page}>
      <Card variant="default" radius="lg" padding="sm" overflow="hidden" className={styles.desktopOnlyBlock}>
        <h1 className={styles.desktopTitle}>Albaranes de Compra</h1>
      </Card>

      <Card variant="default" radius="lg" padding="md" overflow="hidden" className={styles.mobileOnlyShell}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Albaranes de Compra</h1>
          <div className={styles.pageHeaderActions}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="md" className={styles.iconAction} aria-label="Descargar">
                  <Download className={styles.iconSm} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={styles.dropdownMenuWide}>
                <DropdownMenuItem className={styles.dropdownItem}>
                  <Download className={styles.iconToolbar} />
                  Listado de albaranes
                </DropdownMenuItem>
                <DropdownMenuItem className={styles.dropdownItem}>
                  <Download className={styles.iconToolbar} />
                  Listado desglosado
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button type="button" variant="primary" size="md" className={styles.mobilePrimaryBtn}>
              <Plus className={styles.iconSm} />
              Nuevo
            </Button>
          </div>
        </div>
      </Card>

      <Card variant="default" radius="lg" padding="none" overflow="hidden" className={styles.mobileOnlyShell}>
        <div className={styles.mobileSearchRow}>
          <Input
            value={busquedaInput}
            onChange={(e) => handleBusquedaInputChange(e.target.value)}
            onKeyDown={handleBusquedaKeyDown}
            placeholder="Nº albarán o doc. proveedor"
            prefix={<Search className={styles.iconSm} />}
            surface="filter"
            size="md"
            className={styles.fullWidth}
            aria-label="Buscar por nº albarán, pedido o documento de proveedor"
          />
        </div>
        <div className={styles.mobileFiltersBar}>
          <Button
            type="button"
            variant="ghost"
            size="md"
            className={styles.mobileFiltersBtn}
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
          >
            <Filter className={styles.filtersBtnIcon} />
            Filtros
            <ChevronDown className={cn(styles.filtersBtnChevron, filtersOpen && styles.filtersChevronOpen)} />
          </Button>
        </div>
        {filtersOpen && (
          <div role="group" aria-label="Filtros de listado" className={styles.filtersPanel}>
            <div className={styles.filtersPanelGrid}>
              <div className={styles.filterField}>
                <Label htmlFor="mob-flt-tipo" className={styles.filterFieldLabel}>Tipo de fecha</Label>
                <Select value={tipoFecha} onValueChange={setTipoFecha}>
                  <SelectTrigger id="mob-flt-tipo" size="md" surface="filter" className={styles.fullWidth}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="emision">Fecha de Emisión</SelectItem>
                    <SelectItem value="recepcion">Fecha de Recepción</SelectItem>
                    <SelectItem value="inventario">Fecha Inventario</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className={styles.filterField}>
                <span className={styles.filterFieldLabel}>Desde</span>
                <DatePicker
                  value={desde}
                  onChange={setDesde}
                  placeholder="dd/mm/aaaa"
                  dateFormat="dd/MM/yyyy"
                  surface="filter"
                  className={styles.fullWidth}
                />
              </div>
              <div className={styles.filterField}>
                <span className={styles.filterFieldLabel}>Hasta</span>
                <DatePicker
                  value={hasta}
                  onChange={setHasta}
                  placeholder="dd/mm/aaaa"
                  dateFormat="dd/MM/yyyy"
                  surface="filter"
                  className={styles.fullWidth}
                />
              </div>
              <div className={styles.filterField}>
                <Label htmlFor="mob-flt-tienda" className={styles.filterFieldLabel}>Tienda</Label>
                <Select value={tienda} onValueChange={setTienda}>
                  <SelectTrigger id="mob-flt-tienda" size="md" surface="filter" className={styles.fullWidth}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas</SelectItem>
                    <SelectItem value="madrid">Madrid Centro</SelectItem>
                    <SelectItem value="bcn">Barcelona</SelectItem>
                    <SelectItem value="val">Valencia</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
      </Card>

      <Card variant="default" radius="md" padding="sm" overflow="hidden" className={styles.desktopOnlyBlock}>
        <div className={styles.toolbarActions}>
          <Button type="button" variant="ghost" size="toolbar">
            <Plus className={styles.iconToolbar} />
            Nuevo Albarán
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="toolbar">
                <Download className={styles.iconToolbar} />
                Descargar
                <ChevronDown className={styles.iconToolbar} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="bottom" className={styles.dropdownMenuWide}>
              <DropdownMenuItem className={styles.dropdownItemEnd}>
                Listado de albaranes
                <Download className={styles.iconToolbar} />
              </DropdownMenuItem>
              <DropdownMenuItem className={styles.dropdownItemEnd}>
                Listado de albaranes desglosados
                <Download className={styles.iconToolbar} />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </Card>

      <Card variant="default" radius="lg" padding="none" overflow="hidden">
        <div role="group" aria-label="Filtros de listado" className={styles.filtersRow}>
          <div className={styles.filtersLeading}>
            <div className={styles.filterGroup}>
              <Label htmlFor="flt-tipo-fecha" className={styles.filterLabel}>
                Tipo de fecha:
              </Label>
              <Select value={tipoFecha} onValueChange={setTipoFecha}>
                <SelectTrigger
                  id="flt-tipo-fecha"
                  size="md"
                  surface="filter"
                  className={styles.selectTipo}
                >
                  <SelectValue placeholder="Tipo de fecha" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="emision">Fecha de Emisión</SelectItem>
                  <SelectItem value="recepcion">Fecha de Recepción</SelectItem>
                  <SelectItem value="inventario">Fecha Inventario</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Desde:</span>
              <DatePicker
                value={desde}
                onChange={setDesde}
                placeholder="dd/mm/aaaa"
                dateFormat="dd/MM/yyyy"
                surface="filter"
                className={styles.inputFecha}
              />
            </div>

            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Hasta:</span>
              <DatePicker
                value={hasta}
                onChange={setHasta}
                placeholder="dd/mm/aaaa"
                dateFormat="dd/MM/yyyy"
                surface="filter"
                className={styles.inputFecha}
              />
            </div>

            <div className={styles.filterGroup}>
              <Label htmlFor="flt-tienda" className={styles.filterLabel}>
                Tienda:
              </Label>
              <Select value={tienda} onValueChange={setTienda}>
                <SelectTrigger id="flt-tienda" size="md" surface="filter" className={styles.selectTienda}>
                  <SelectValue placeholder="Tienda" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Tienda</SelectItem>
                  <SelectItem value="madrid">Madrid Centro</SelectItem>
                  <SelectItem value="bcn">Barcelona</SelectItem>
                  <SelectItem value="val">Valencia</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className={styles.searchGroup}>
            <Input
              value={busquedaInput}
              onChange={(e) => setBusquedaInput(e.target.value)}
              onKeyDown={handleBusquedaKeyDown}
              placeholder="Nº albarán, pedido o doc. proveedor"
              surface="filter"
              className={styles.searchInput}
            />
            <Button
              type="button"
              variant="primary"
              size="md"
              className={cn(styles.searchButton, styles.searchBtnDesktop)}
              onClick={() => {
                if (busquedaDebounceRef.current) clearTimeout(busquedaDebounceRef.current)
                applyBusqueda(busquedaInput)
              }}
            >
              Buscar
            </Button>
          </div>
        </div>

        <div className={styles.mobileOnly}>
          <p className={styles.resultsHint}>
            Total resultados: {TOTAL_REGISTROS.toLocaleString('es-ES')}
          </p>
        </div>

        <div className={styles.listBody}>
        {hasColumnFilters ? (
          <div className={styles.clearFiltersBar}>
            <Button type="button" variant="ghost" size="toolbar" className={styles.clearFiltersBtn} onClick={clearAllFilters}>
              <X className={styles.iconSm} />
              Limpiar filtros
            </Button>
          </div>
        ) : null}
        <div className={cn(styles.tableScroll, styles.desktopOnlyBlock)}>
          <Table>
            <TableHeader>
              <TableRow interactive={false} tone="sunken">
                <FilterableHead colKey="nAlba" value={colFilters.nAlba} onChange={(v) => setColFilters((p) => ({ ...p, nAlba: v }))}>Nº ALBA.</FilterableHead>
                <FilterableHead colKey="tienda" value={colFilters.tienda} onChange={(v) => setColFilters((p) => ({ ...p, tienda: v }))}>TIENDA</FilterableHead>
                <FilterableHead colKey="fechaEmision" className={styles.colDate} value={colFilters.fechaEmision} onChange={(v) => setColFilters((p) => ({ ...p, fechaEmision: v }))}>FECHA EMISIÓN</FilterableHead>
                <FilterableHead colKey="fechaInv" className={styles.colDate} value={colFilters.fechaInv} onChange={(v) => setColFilters((p) => ({ ...p, fechaInv: v }))}>INVENTARIADO</FilterableHead>
                <FilterableHead colKey="fechaRecepcion" className={styles.colDate} value={colFilters.fechaRecepcion} onChange={(v) => setColFilters((p) => ({ ...p, fechaRecepcion: v }))}>RECEPCIÓN</FilterableHead>
                <FilterableHead colKey="proveedor" className={styles.colProv} value={colFilters.proveedor} onChange={(v) => setColFilters((p) => ({ ...p, proveedor: v }))}>PROVEEDOR</FilterableHead>
                <FilterableHead colKey="docProveedor" value={colFilters.docProveedor} onChange={(v) => setColFilters((p) => ({ ...p, docProveedor: v }))}>DOC. PROVEEDOR</FilterableHead>
                <FilterableHead colKey="ordenTrabajo" value={colFilters.ordenTrabajo} onChange={(v) => setColFilters((p) => ({ ...p, ordenTrabajo: v }))}>ORDEN TRABAJO</FilterableHead>
                <FilterableHead colKey="facturado" className={styles.colFactu} value={colFilters.facturado} onChange={(v) => setColFilters((p) => ({ ...p, facturado: v }))}>FACTURADO</FilterableHead>
                <FilterableHead colKey="total" align="end" value={colFilters.total} onChange={(v) => setColFilters((p) => ({ ...p, total: v }))}>TOTAL</FilterableHead>
                <FilterableHead colKey="estado" value={colFilters.estado} onChange={(v) => setColFilters((p) => ({ ...p, estado: v }))}>ESTADO</FilterableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell emphasis="medium">{row.nAlba}</TableCell>
                  <TableCell emphasis="medium">{row.tienda}</TableCell>
                  <TableCell numeric emphasis="medium" className={styles.colDate}>{row.fechaEmision}</TableCell>
                  <TableCell numeric emphasis="medium" className={styles.colDate}>{row.fechaInv}</TableCell>
                  <TableCell numeric emphasis="medium" className={styles.colDate}>{row.fechaRecepcion}</TableCell>
                  <TableCell emphasis="medium" className={cn(styles.colProv, styles.colProvTruncate)}>
                    {row.proveedor}
                  </TableCell>
                  <TableCell numeric emphasis="medium">{row.docProveedor}</TableCell>
                  <TableCell numeric emphasis="medium">{displayOptional(row.ordenTrabajo)}</TableCell>
                  <TableCell numeric emphasis="medium" className={styles.colFactu}>{row.facturado}</TableCell>
                  <TableCell textAlign="end" numeric emphasis="semibold">{row.total}</TableCell>
                  <TableCell>
                    <Badge variant="success" size="sm" className={styles.badgeEstado}>
                      {row.estado}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter tone="sunken">
              <TableRow interactive={false}>
                <TableCell colSpan={9} className={styles.footerLabelCell} emphasis="semibold" />
                <TableCell textAlign="end" numeric emphasis="bold" className={styles.footerTotalCell}>
                  {totalFiltrado.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}€
                </TableCell>
                <TableCell>
                  <div className={styles.footerDots}>
                    <StatusCount variant="success" count={filteredRows.length} />
                    <StatusCount variant="warning" count={0} />
                    <StatusCount variant="brand" count={0} />
                  </div>
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>

        <div className={styles.listCardsList}>
          {filteredRows.map((row) => (
            <AlbaranRowCard key={row.id} row={row} />
          ))}
        </div>
        </div>

        <div className={styles.paginationBar}>
          <p className={cn(styles.paginationTotal, styles.desktopOnlyInline)}>
            Total resultados: {TOTAL_REGISTROS.toLocaleString('es-ES')}
          </p>
          <Pagination page={page} totalPages={TOTAL_PAGES} onPageChange={setPage} size="sm" />
        </div>
      </Card>
    </div>
  )
}
