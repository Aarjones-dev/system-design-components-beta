import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  Badge,
  Button,
  Card,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Input,
  Label,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from '@deipe/ui-react'
import {
  Archive,
  ArrowLeft,
  ClipboardList,
  Calculator,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Download,
  FileText,
  MessageSquare,
  MoreVertical,
  Package,
  Pencil,
  Printer,
  ReceiptText,
  RefreshCw,
  Save,
  Search,
  ShoppingCart,
  Tag,
  Trash2,
  X,
  Plus,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import styles from './FichaAlbaranCompraOrganism.module.css'

// ── Types ────────────────────────────────────────────────────────────────────

type LineaArticulo = {
  id: string
  fila: number
  imagenUrl: string
  codigo: string
  codArticulo: string
  descripcion: string
  cantidad: number
  unidades: number
  pUndCompra: string
  pCompra: string
  pctDescuento: number
  pctImp: number
  pctRecargo: number
  pVenta: string
  total: string
  costoTienda: string
  costoCentral: string
  pvo: string
  pctDescPvo: number
  fechaInventariado: string
}

type GastoLinea = {
  id: string
  codigo: string
  descripcion: string
  importe: string
}

type ImpuestoLinea = {
  id: string
  tipo: string
  base: string
  porcentaje: number
  cuota: string
}

// ── Mock data ─────────────────────────────────────────────────────────────────

const MOCK_LINEAS: LineaArticulo[] = [
  {
    id: '1', fila: 1,
    imagenUrl: 'https://picsum.photos/seed/c0006259/96/96',
    codigo: 'C0006259', codArticulo: 'INT-88421',
    descripcion: 'MULTILENS SILICO…', cantidad: 1, unidades: 1,
    pUndCompra: '0,00€', pCompra: '0,00€', pctDescuento: 0, pctImp: 10,
    pctRecargo: 0, pVenta: '20,00€', total: '0,00€',
    costoTienda: '12,50€', costoCentral: '10,00€', pvo: '20,00€', pctDescPvo: 0,
    fechaInventariado: '',
  },
  {
    id: '2', fila: 2,
    imagenUrl: 'https://picsum.photos/seed/c0006179/96/96',
    codigo: 'C0006179', codArticulo: 'INT-88422',
    descripcion: 'MULTILENS 1-DAY (…', cantidad: 1, unidades: 2,
    pUndCompra: '0,00€', pCompra: '0,00€', pctDescuento: 0, pctImp: 10,
    pctRecargo: 0, pVenta: '20,00€', total: '0,00€',
    costoTienda: '11,80€', costoCentral: '9,50€', pvo: '19,50€', pctDescPvo: 5,
    fechaInventariado: '',
  },
  {
    id: '3', fila: 3,
    imagenUrl: 'https://picsum.photos/seed/c0009008/96/96',
    codigo: 'C0009008', codArticulo: 'INT-90108',
    descripcion: 'MULTILENS PRO (3)', cantidad: 1, unidades: 1,
    pUndCompra: '0,00€', pCompra: '0,00€', pctDescuento: 0, pctImp: 21,
    pctRecargo: 0, pVenta: '21,00€', total: '0,00€',
    costoTienda: '14,20€', costoCentral: '12,00€', pvo: '21,00€', pctDescPvo: 0,
    fechaInventariado: '',
  },
  {
    id: '4', fila: 4,
    imagenUrl: 'https://picsum.photos/seed/c0009009/96/96',
    codigo: 'C0009009', codArticulo: 'INT-90109',
    descripcion: 'MULTILENS PRO (3)', cantidad: 1, unidades: 3,
    pUndCompra: '0,00€', pCompra: '0,00€', pctDescuento: 0, pctImp: 21,
    pctRecargo: 0, pVenta: '21,00€', total: '0,00€',
    costoTienda: '13,00€', costoCentral: '11,25€', pvo: '22,50€', pctDescPvo: 10,
    fechaInventariado: '',
  },
]

const MOCK_GASTOS: GastoLinea[] = [
  { id: 'g1', codigo: 'G-001', descripcion: 'Portes', importe: '12,50€' },
]

const MOCK_IMPUESTOS: ImpuestoLinea[] = [
  { id: '1', tipo: 'IVA 10%', base: '0,00€', porcentaje: 10, cuota: '0,00€' },
  { id: '2', tipo: 'IVA 21%', base: '0,00€', porcentaje: 21, cuota: '0,00€' },
]

const PROVEEDOR_LABELS: Record<string, string> = {
  coopervision: 'COOPERVISION',
  alcon: 'ALCON',
  'johnsonjohnson': 'JOHNSON & JOHNSON',
}

function formatFecha(d: Date | undefined) {
  if (!d) return '—'
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

type DocFormSnapshot = {
  proveedor: string
  usuario: string
  docProveedor: string
  ordenTrabajo: string
  fechaEmision: Date | undefined
  fechaRecepcion: Date | undefined
  formaPago: string
  dobleCostoActivo: boolean
  conRecargoActivo: boolean
}

type LineaCostosSum = {
  costoTienda: number
  costoCentral: number
  pvo: number
}

/** Acciones del documento en modo consulta (Guardar/Cancelar solo en cabecera al editar). */
function DocViewMenuItems({ onEdit }: { onEdit?: () => void }) {
  return (
    <>
      <DropdownMenuItem className={styles.dropdownItem} onSelect={onEdit}>
        <Pencil className={styles.iconToolbar} />
        Editar
      </DropdownMenuItem>
      <DropdownMenuItem className={styles.dropdownItem}>
        <ClipboardList className={styles.iconToolbar} />
        Inventariar
      </DropdownMenuItem>
      <DropdownMenuItem className={styles.dropdownItem}>
        <FileText className={styles.iconToolbar} />
        Facturar
      </DropdownMenuItem>
      <DropdownMenuItem className={styles.dropdownItem}>
        <RefreshCw className={styles.iconToolbar} />
        Recargar
      </DropdownMenuItem>

      <DropdownMenuSeparator />

      <DropdownMenuItem className={styles.dropdownItem}>
        <Printer className={styles.iconToolbar} />
        Imprimir
      </DropdownMenuItem>
      <DropdownMenuItem className={styles.dropdownItem}>
        <Download className={styles.iconToolbar} />
        Descargar Líneas
      </DropdownMenuItem>
      <DropdownMenuItem className={styles.dropdownItem}>
        <Tag className={styles.iconToolbar} />
        Etiquetas
      </DropdownMenuItem>

      <DropdownMenuSeparator />

      <DropdownMenuItem className={styles.dropdownItemDanger}>
        <Trash2 className={styles.iconToolbar} />
        Borrar
      </DropdownMenuItem>
    </>
  )
}

function DesktopToolbarDocActions() {
  return (
    <>
      <Button type="button" variant="ghost" size="toolbar">
        <Archive className={styles.iconToolbar} />
        Inventariar
      </Button>
      <Button type="button" variant="ghost" size="toolbar" className={styles.btnDangerGhost}>
        <Trash2 className={styles.iconToolbar} />
        Borrar
      </Button>
      <span className={styles.toolbarDivider} aria-hidden />
      <Button type="button" variant="ghost" size="toolbar">
        <FileText className={styles.iconToolbar} />
        Facturar
      </Button>
      <Button type="button" variant="ghost" size="toolbar">
        <RefreshCw className={styles.iconToolbar} />
        Recargar
      </Button>
    </>
  )
}

function DesktopToolbarOutputActions() {
  return (
    <>
      <Button type="button" variant="ghost" size="toolbar">
        <Printer className={styles.iconToolbar} />
        Imprimir
      </Button>
      <Button type="button" variant="ghost" size="toolbar">
        <Download className={styles.iconToolbar} />
        Descargar Líneas
      </Button>
      <Button type="button" variant="ghost" size="toolbar">
        <Tag className={styles.iconToolbar} />
        Etiquetas
      </Button>
    </>
  )
}

function parsePrecioField(value: string) {
  return value.replace(/€/g, '').trim()
}

function formatPrecioField(value: string) {
  const n = parsePrecioField(value)
  return n.length > 0 ? `${n}€` : '0,00€'
}

function parseImporteEs(value: string) {
  const cleaned = value.replace(/€/g, '').trim().replace(/\./g, '').replace(',', '.')
  const n = Number.parseFloat(cleaned)
  return Number.isFinite(n) ? n : 0
}

function formatImporteEs(n: number) {
  return `${n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}€`
}

function calcCostoTotalTienda(linea: LineaArticulo) {
  return linea.unidades * parseImporteEs(linea.costoTienda)
}

function calcCostoTotalCentral(linea: LineaArticulo) {
  return linea.unidades * parseImporteEs(linea.costoCentral)
}

function calcTotalPvo(linea: LineaArticulo) {
  const bruto = linea.unidades * parseImporteEs(linea.pvo)
  return bruto * (1 - linea.pctDescPvo / 100)
}

function sumLineasCostos(lineas: LineaArticulo[]): LineaCostosSum {
  return lineas.reduce(
    (acc, linea) => ({
      costoTienda: acc.costoTienda + calcCostoTotalTienda(linea),
      costoCentral: acc.costoCentral + calcCostoTotalCentral(linea),
      pvo: acc.pvo + calcTotalPvo(linea),
    }),
    { costoTienda: 0, costoCentral: 0, pvo: 0 },
  )
}

type ColumnAlign = 'left' | 'center' | 'right'
type ColumnFooterKind = 'none' | 'uds' | 'totalCompra' | 'totalCostoTienda' | 'totalCostoCentral' | 'totalPvo'

type ArticuloColumnDef = {
  id: string
  label: string
  align: ColumnAlign
  cellClass?: string
  cellProps?: {
    align?: 'start' | 'center' | 'end'
    numeric?: boolean
    emphasis?: 'default' | 'medium' | 'bold' | 'semibold'
  }
  footer: ColumnFooterKind
  render: (linea: LineaArticulo) => ReactNode
}

function tableHeadAlign(align: ColumnAlign): 'start' | 'center' | 'end' {
  if (align === 'center') return 'center'
  if (align === 'right') return 'end'
  return 'start'
}

function getArticulosColumnas(dobleCostoActivo: boolean, conRecargoActivo: boolean): ArticuloColumnDef[] {
  const colPctImp: ArticuloColumnDef = {
    id: 'pctImp',
    label: '% IMP.',
    align: 'right',
    footer: 'none',
    render: (linea) => (
      <Badge variant="neutral" size="sm" className={styles.badgeTabular}>
        {linea.pctImp}%
      </Badge>
    ),
  }

  const colPctRecargo: ArticuloColumnDef = {
    id: 'pctRecargo',
    label: '% RECARGO',
    align: 'right',
    cellProps: { align: "end", numeric: true, emphasis: "medium" },
    footer: 'none',
    render: (linea) => `${linea.pctRecargo}%`,
  }

  const colFechaInventariado: ArticuloColumnDef = {
    id: 'fechaInventariado',
    label: 'FECHA INVENTARIADO',
    align: 'left',
    cellClass: styles.colCellMuted,
    footer: 'none',
    render: (linea) => linea.fechaInventariado || '—',
  }

  const base: ArticuloColumnDef[] = [
    {
      id: 'fila',
      label: '#',
      align: 'left',
      cellClass: styles.colCellFila,
      footer: 'none',
      render: (linea) => linea.fila,
    },
    {
      id: 'img',
      label: 'IMG',
      align: 'center',
      cellClass: styles.colCellImg,
      footer: 'none',
      render: (linea) => <ArticleThumb linea={linea} size="sm" />,
    },
    {
      id: 'codigo',
      label: 'CÓDIGO',
      align: 'left',
      footer: 'none',
      render: (linea) => (
        <Badge variant="neutral" size="sm" className={styles.badgeMono}>
          {linea.codigo}
        </Badge>
      ),
    },
    {
      id: 'codArticulo',
      label: 'COD ARTÍCULO',
      align: 'left',
      footer: 'none',
      render: (linea) => (
        <Badge variant="info" size="sm" shape="pill" className={styles.badgeMono}>
          {linea.codArticulo}
        </Badge>
      ),
    },
    {
      id: 'descripcion',
      label: 'DESCRIPCIÓN',
      align: 'left',
      cellClass: styles.colCellDesc,
      footer: 'none',
      render: (linea) => linea.descripcion,
    },
    {
      id: 'cantidad',
      label: 'CANT.',
      align: 'center',
      footer: 'none',
      render: (linea) => (
        <Badge variant="info" shape="pill" size="sm" className={styles.badgeTabular}>
          {linea.cantidad}
        </Badge>
      ),
    },
    {
      id: 'unidades',
      label: 'UDS.',
      align: 'center',
      footer: 'uds',
      render: (linea) => (
        <Badge variant="info" shape="pill" size="sm" className={styles.badgeTabular}>
          {linea.unidades}
        </Badge>
      ),
    },
  ]

  if (!dobleCostoActivo) {
    return [
      ...base,
      {
        id: 'pCompra',
        label: 'P. COMPRA',
        align: 'right',
        cellProps: { align: "end", numeric: true, emphasis: "medium" },
        footer: 'none',
        render: (linea) => linea.pCompra,
      },
      {
        id: 'pctDescuento',
        label: '% DTO.',
        align: 'right',
        cellProps: { align: "end", numeric: true, emphasis: "medium" },
        footer: 'none',
        render: (linea) => `${linea.pctDescuento}%`,
      },
      colPctImp,
      ...(conRecargoActivo ? [colPctRecargo] : []),
      {
        id: 'pVenta',
        label: 'P.V.P.',
        align: 'right',
        cellProps: { align: "end", numeric: true, emphasis: "medium" },
        footer: 'none',
        render: (linea) => linea.pVenta,
      },
      {
        id: 'total',
        label: 'TOTAL',
        align: 'right',
        cellProps: { align: "end", numeric: true, emphasis: "bold" },
        footer: 'totalCompra',
        render: (linea) => linea.total,
      },
      colFechaInventariado,
    ]
  }

  return [
    ...base,
    {
      id: 'pvo',
      label: 'P.V.O.',
      align: 'right',
      cellProps: { align: "end", numeric: true, emphasis: "medium" },
      footer: 'none',
      render: (linea) => linea.pvo,
    },
    {
      id: 'pctDescPvo',
      label: '% DTO.',
      align: 'right',
      cellProps: { align: "end", numeric: true, emphasis: "medium" },
      footer: 'none',
      render: (linea) => `${linea.pctDescPvo}%`,
    },
    {
      id: 'costoTienda',
      label: 'COSTE TIENDA',
      align: 'right',
      cellProps: { align: "end", numeric: true, emphasis: "medium" },
      footer: 'none',
      render: (linea) => linea.costoTienda,
    },
    {
      id: 'costoCentral',
      label: 'COSTE CENTRAL',
      align: 'right',
      cellProps: { align: "end", numeric: true, emphasis: "medium" },
      footer: 'none',
      render: (linea) => linea.costoCentral,
    },
    colPctImp,
    {
      id: 'pVenta',
      label: 'P.V.P.',
      align: 'right',
      cellProps: { align: "end", numeric: true, emphasis: "medium" },
      footer: 'none',
      render: (linea) => linea.pVenta,
    },
    {
      id: 'totalPvo',
      label: 'TOTAL P.V.O.',
      align: 'right',
      cellProps: { align: "end", numeric: true, emphasis: "bold" },
      footer: 'totalPvo',
      render: (linea) => formatImporteEs(calcTotalPvo(linea)),
    },
    {
      id: 'costoTotalTienda',
      label: 'TOTAL TIENDA',
      align: 'right',
      cellProps: { align: "end", numeric: true, emphasis: "medium" },
      footer: 'totalCostoTienda',
      render: (linea) => formatImporteEs(calcCostoTotalTienda(linea)),
    },
    {
      id: 'costoTotalCentral',
      label: 'TOTAL CENTRAL',
      align: 'right',
      cellProps: { align: "end", numeric: true, emphasis: "medium" },
      footer: 'totalCostoCentral',
      render: (linea) => formatImporteEs(calcCostoTotalCentral(linea)),
    },
    colFechaInventariado,
  ]
}

function renderColumnFooter(
  footer: ColumnFooterKind,
  totalUni: number,
  costosSum: LineaCostosSum,
) {
  switch (footer) {
    case 'uds':
      return (
        <Badge variant="info" shape="pill" size="sm" className={styles.badgeTabular}>
          {totalUni}
        </Badge>
      )
    case 'totalCompra':
      return <>Total: 0,00€</>
    case 'totalCostoTienda':
      return formatImporteEs(costosSum.costoTienda)
    case 'totalCostoCentral':
      return formatImporteEs(costosSum.costoCentral)
    case 'totalPvo':
      return formatImporteEs(costosSum.pvo)
    default:
      return null
  }
}

function ArticulosTable({
  lineas,
  dobleCostoActivo,
  conRecargoActivo,
  totalUni,
}: {
  lineas: LineaArticulo[]
  dobleCostoActivo: boolean
  conRecargoActivo: boolean
  totalUni: number
}) {
  const columnas = useMemo(
    () => getArticulosColumnas(dobleCostoActivo, conRecargoActivo),
    [dobleCostoActivo, conRecargoActivo],
  )
  const costosSum = useMemo(() => sumLineasCostos(lineas), [lineas])

  return (
    <div className={cn(styles.tableScroll, dobleCostoActivo && styles.tableScrollCostos, styles.desktopOnlyBlock)}>
      <Table>
        <TableHeader>
          <TableRow interactive={false} tone="sunken">
            {columnas.map((col) => (
              <TableHead key={col.id} tone="sunken" caps textAlign={tableHeadAlign(col.align)}>
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {lineas.map((linea) => (
            <TableRow key={linea.id} >
              {columnas.map((col) => (
                <TableCell key={col.id} textAlign={col.cellProps?.align ?? (col.align === "right" ? "end" : col.align === "center" ? "center" : "start")} numeric={col.cellProps?.numeric} emphasis={col.cellProps?.emphasis} className={col.cellClass}>
                  {col.render(linea)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
        <TableFooter tone="sunken">
          <TableRow interactive={false} >
            {columnas.map((col) => (
              <TableCell
                key={col.id}
                textAlign={tableHeadAlign(col.align)}
                numeric={col.footer !== 'none' && col.footer !== 'uds'}
                emphasis={col.footer !== 'none' && col.footer !== 'uds' ? 'bold' : undefined}
              >
                {renderColumnFooter(col.footer, totalUni, costosSum)}
              </TableCell>
            ))}
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}

function RecargoToggleButton({
  active,
  onToggle,
  className,
}: {
  active: boolean
  onToggle: () => void
  className?: string
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="toolbar"
      className={cn(styles.toolbarToggleBtn, active && styles.toolbarToggleBtnActive, className)}
      aria-pressed={active}
      onClick={onToggle}
    >
      <ReceiptText className={styles.iconToolbar} />
      {active ? 'Sin recargo' : 'Con recargo'}
    </Button>
  )
}

function DobleCostoToggleButton({
  active,
  onToggle,
  className,
}: {
  active: boolean
  onToggle: () => void
  className?: string
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="toolbar"
      className={cn(styles.toolbarToggleBtn, active && styles.toolbarToggleBtnActive, className)}
      aria-pressed={active}
      onClick={onToggle}
    >
      <Calculator className={styles.iconToolbar} />
      {active ? 'Desactivar doble costo' : 'Activar doble costo'}
    </Button>
  )
}

type LineaEditPatch = Partial<
  Pick<
    LineaArticulo,
    'cantidad' | 'unidades' | 'pCompra' | 'pVenta' | 'costoTienda' | 'costoCentral' | 'pvo' | 'pctDescPvo'
  >
>

function ArticleThumb({
  linea,
  size = 'md',
  className,
}: {
  linea: LineaArticulo
  size?: 'sm' | 'md'
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const alt = `Imagen de ${linea.descripcion}`

  return (
    <div
      className={cn(
        styles.articleThumb,
        size === 'sm' && styles.articleThumbSm,
        className,
      )}
    >
      {!failed && linea.imagenUrl ? (
        <img
          src={linea.imagenUrl}
          alt={alt}
          className={styles.articleThumbImg}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={styles.articleThumbFallback}>
          <Package className={size === "sm" ? styles.iconSm : styles.iconMd} />
        </span>
      )}
    </div>
  )
}

function formatLineaImporte(total: string) {
  return `${total.replace(/€/g, '').trim()} €`
}

type ArticleLineEditDialogProps = {
  linea: LineaArticulo | null
  open: boolean
  dobleCostoActivo: boolean
  onOpenChange: (open: boolean) => void
  onSave: (lineaId: string, patch: LineaEditPatch) => void
  onReplace: (lineaId: string) => void
  onDelete: (lineaId: string) => void
}

function ArticleLineEditDialog({
  linea,
  open,
  dobleCostoActivo,
  onOpenChange,
  onSave,
  onReplace,
  onDelete,
}: ArticleLineEditDialogProps) {
  const [cantidad, setCantidad] = useState('')
  const [unidades, setUnidades] = useState('')
  const [pCompra, setPCompra] = useState('')
  const [pVenta, setPVenta] = useState('')
  const [costoTienda, setCostoTienda] = useState('')
  const [costoCentral, setCostoCentral] = useState('')
  const [pvo, setPvo] = useState('')
  const [pctDescPvo, setPctDescPvo] = useState('')

  useEffect(() => {
    if (!linea || !open) return
    setCantidad(String(linea.cantidad))
    setUnidades(String(linea.unidades))
    setPCompra(parsePrecioField(linea.pCompra))
    setPVenta(parsePrecioField(linea.pVenta))
    setCostoTienda(parsePrecioField(linea.costoTienda))
    setCostoCentral(parsePrecioField(linea.costoCentral))
    setPvo(parsePrecioField(linea.pvo))
    setPctDescPvo(String(linea.pctDescPvo))
  }, [linea, open])

  const handleSave = () => {
    if (!linea) return
    const cantidadNum = Number.parseInt(cantidad, 10)
    const unidadesNum = Number.parseInt(unidades, 10)
    const pctDescPvoNum = Number.parseFloat(pctDescPvo)

    if (dobleCostoActivo) {
      onSave(linea.id, {
        cantidad: Number.isFinite(cantidadNum) ? cantidadNum : linea.cantidad,
        unidades: Number.isFinite(unidadesNum) ? unidadesNum : linea.unidades,
        costoTienda: formatPrecioField(costoTienda),
        costoCentral: formatPrecioField(costoCentral),
        pvo: formatPrecioField(pvo),
        pctDescPvo: Number.isFinite(pctDescPvoNum) ? pctDescPvoNum : linea.pctDescPvo,
      })
    } else {
      onSave(linea.id, {
        cantidad: Number.isFinite(cantidadNum) ? cantidadNum : linea.cantidad,
        unidades: Number.isFinite(unidadesNum) ? unidadesNum : linea.unidades,
        pCompra: formatPrecioField(pCompra),
        pVenta: formatPrecioField(pVenta),
      })
    }
    onOpenChange(false)
  }

  const handleReplace = () => {
    if (!linea) return
    onReplace(linea.id)
    onOpenChange(false)
  }

  const handleDelete = () => {
    if (!linea) return
    onDelete(linea.id)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm" className={styles.articleEditDialog}>
        <div className={styles.articleEditDialogHeader}>
          <div className={styles.articleEditDialogHeaderText}>
            <h2 className={styles.articleEditDialogTitle}>Editar artículo</h2>
            {linea ? (
              <p className={styles.articleEditDialogSubtitle}>
                {linea.descripcion} · {linea.codigo}
              </p>
            ) : null}
          </div>
          <DialogClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={styles.articleEditDialogClose}
              aria-label="Cerrar"
            >
              <X className={styles.iconSm} strokeWidth={2} aria-hidden />
            </Button>
          </DialogClose>
        </div>

        <div className={styles.articleEditDialogGrid}>
          <div className={styles.articleEditDialogField}>
            <Label htmlFor="edit-cantidad" className={styles.articleEditDialogLabel}>
              Cantidad
            </Label>
            <Input
              id="edit-cantidad"
              type="number"
              inputMode="numeric"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              surface="filter"
              className={styles.fullWidth}
            />
          </div>
          <div className={styles.articleEditDialogField}>
            <Label htmlFor="edit-unidades" className={styles.articleEditDialogLabel}>
              Unidades
            </Label>
            <Input
              id="edit-unidades"
              type="number"
              inputMode="numeric"
              value={unidades}
              onChange={(e) => setUnidades(e.target.value)}
              surface="filter"
              className={styles.fullWidth}
            />
          </div>
          {dobleCostoActivo ? (
            <>
              <div className={styles.articleEditDialogField}>
                <Label htmlFor="edit-costo-tienda" className={styles.articleEditDialogLabel}>
                  Coste Tienda
                </Label>
                <Input
                  id="edit-costo-tienda"
                  value={costoTienda}
                  onChange={(e) => setCostoTienda(e.target.value)}
                  surface="filter"
                  className={styles.fullWidth}
                />
              </div>
              <div className={styles.articleEditDialogField}>
                <Label htmlFor="edit-costo-central" className={styles.articleEditDialogLabel}>
                  Coste Central
                </Label>
                <Input
                  id="edit-costo-central"
                  value={costoCentral}
                  onChange={(e) => setCostoCentral(e.target.value)}
                  surface="filter"
                  className={styles.fullWidth}
                />
              </div>
              <div className={styles.articleEditDialogField}>
                <Label htmlFor="edit-pvo" className={styles.articleEditDialogLabel}>
                  P.V.O.
                </Label>
                <Input
                  id="edit-pvo"
                  value={pvo}
                  onChange={(e) => setPvo(e.target.value)}
                  surface="filter"
                  className={styles.fullWidth}
                />
              </div>
              <div className={styles.articleEditDialogField}>
                <Label htmlFor="edit-pct-desc-pvo" className={styles.articleEditDialogLabel}>
                  % desc P.V.O.
                </Label>
                <Input
                  id="edit-pct-desc-pvo"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="0.01"
                  value={pctDescPvo}
                  onChange={(e) => setPctDescPvo(e.target.value)}
                  surface="filter"
                  className={styles.fullWidth}
                />
              </div>
            </>
          ) : (
            <>
              <div className={styles.articleEditDialogField}>
                <Label htmlFor="edit-p-compra" className={styles.articleEditDialogLabel}>
                  Precio Compra
                </Label>
                <Input
                  id="edit-p-compra"
                  value={pCompra}
                  onChange={(e) => setPCompra(e.target.value)}
                  surface="filter"
                  className={styles.fullWidth}
                />
              </div>
              <div className={styles.articleEditDialogField}>
                <Label htmlFor="edit-p-venta" className={styles.articleEditDialogLabel}>
                  Precio Venta
                </Label>
                <Input
                  id="edit-p-venta"
                  value={pVenta}
                  onChange={(e) => setPVenta(e.target.value)}
                  surface="filter"
                  className={styles.fullWidth}
                />
              </div>
            </>
          )}
        </div>

        <div className={styles.articleEditDialogFooter}>
          <Button type="button" variant="primary" size="md" className={styles.articleEditDialogSave} onClick={handleSave}>
            <Save className={styles.iconSm} />
            Guardar cambios
          </Button>
          <div className={styles.articleEditDialogSecondaryRow}>
            <Button type="button" variant="secondary" size="md" className={styles.articleEditDialogSecondaryBtn} onClick={handleReplace}>
              <Package className={styles.iconToolbar} />
              Buscar artículo
            </Button>
            <Button
              type="button"
              variant="danger"
              size="md"
              className={styles.articleEditDialogSecondaryBtn}
              onClick={handleDelete}
            >
              <Trash2 className={styles.iconSm} />
              Eliminar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function TabGastosActions({ className }: { className?: string }) {
  return (
    <div className={cn(styles.tabGastosActions, className)} role="toolbar" aria-label="Acciones de gastos">
      <Button type="button" variant="secondary" size="md" className={styles.tabGastosActionBtn}>
        <Plus className={styles.iconToolbar} />
        Nuevo gasto
      </Button>
    </div>
  )
}

type GastoEditDialogProps = {
  gasto: GastoLinea | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (gastoId: string, patch: Pick<GastoLinea, 'descripcion' | 'importe'>) => void
}

function GastoEditDialog({ gasto, open, onOpenChange, onSave }: GastoEditDialogProps) {
  const [descripcion, setDescripcion] = useState('')
  const [importe, setImporte] = useState('')

  useEffect(() => {
    if (!gasto || !open) return
    setDescripcion(gasto.descripcion)
    setImporte(parsePrecioField(gasto.importe))
  }, [gasto, open])

  const handleSave = () => {
    if (!gasto) return
    onSave(gasto.id, {
      descripcion: descripcion.trim() || gasto.descripcion,
      importe: formatPrecioField(importe),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm" className={styles.articleEditDialog}>
        <div className={styles.articleEditDialogHeader}>
          <div className={styles.articleEditDialogHeaderText}>
            <h2 className={styles.articleEditDialogTitle}>Editar gasto</h2>
            {gasto ? (
              <p className={styles.articleEditDialogSubtitle}>
                {gasto.codigo} · {gasto.descripcion}
              </p>
            ) : null}
          </div>
          <DialogClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={styles.articleEditDialogClose}
              aria-label="Cerrar"
            >
              <X className={styles.iconSm} strokeWidth={2} aria-hidden />
            </Button>
          </DialogClose>
        </div>

        <div className={styles.articleEditDialogGrid}>
          <div className={cn(styles.articleEditDialogField, styles.articleEditDialogFieldFull)}>
            <Label htmlFor="edit-gasto-desc" className={styles.articleEditDialogLabel}>
              Descripción
            </Label>
            <Input
              id="edit-gasto-desc"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              surface="filter"
              className={styles.fullWidth}
            />
          </div>
          <div className={styles.articleEditDialogField}>
            <Label htmlFor="edit-gasto-importe" className={styles.articleEditDialogLabel}>
              Importe
            </Label>
            <Input
              id="edit-gasto-importe"
              value={importe}
              onChange={(e) => setImporte(e.target.value)}
              surface="filter"
              className={styles.fullWidth}
            />
          </div>
        </div>

        <div className={styles.articleEditDialogFooter}>
          <Button type="button" variant="primary" size="md" className={styles.articleEditDialogSave} onClick={handleSave}>
            <Save className={styles.iconSm} />
            Guardar cambios
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function GastoTableRow({
  gasto,
  isEditing,
  onEdit,
  onCancelEdit,
  onSave,
  onDelete,
}: {
  gasto: GastoLinea
  isEditing: boolean
  onEdit: (gasto: GastoLinea) => void
  onCancelEdit: () => void
  onSave: (gastoId: string, patch: Pick<GastoLinea, 'descripcion' | 'importe'>) => void
  onDelete: (gasto: GastoLinea) => void
}) {
  const [descripcion, setDescripcion] = useState(gasto.descripcion)
  const [importe, setImporte] = useState(parsePrecioField(gasto.importe))

  useEffect(() => {
    if (!isEditing) return
    setDescripcion(gasto.descripcion)
    setImporte(parsePrecioField(gasto.importe))
  }, [isEditing, gasto.descripcion, gasto.importe])

  const commitSave = () => {
    onSave(gasto.id, {
      descripcion: descripcion.trim() || gasto.descripcion,
      importe: formatPrecioField(importe),
    })
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      commitSave()
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      onCancelEdit()
    }
  }

  if (isEditing) {
    return (
      <TableRow className={styles.gastoTableRowEditing}>
        <TableCell emphasis="medium">{gasto.codigo}</TableCell>
        <TableCell>
          <Input
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            onKeyDown={handleKeyDown}
            surface="filter"
            className={styles.fullWidth}
            aria-label="Descripción del gasto"
          />
        </TableCell>
        <TableCell>
          <div className={styles.gastoTableEditImporteCell}>
            <Input
              value={importe}
              onChange={(e) => setImporte(e.target.value)}
              onKeyDown={handleKeyDown}
              surface="filter"
              className={styles.gastoTableEditImporteInput}
              aria-label="Importe del gasto"
            />
          </div>
        </TableCell>
        <TableCell className={styles.gastoTableActionsCell}>
          <div className={styles.gastoRowActions}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={styles.gastoTableEditBtn}
              aria-label="Guardar gasto"
              onClick={commitSave}
            >
              <Save className={styles.iconToolbarStrong} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Cancelar edición"
              onClick={onCancelEdit}
            >
              <X className={styles.iconToolbar} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={styles.gastoTableDeleteBtn}
              aria-label={`Eliminar ${gasto.descripcion}`}
              onClick={() => onDelete(gasto)}
            >
              <Trash2 className={styles.iconToolbar} />
            </Button>
          </div>
        </TableCell>
      </TableRow>
    )
  }

  return (
    <TableRow >
      <TableCell emphasis="medium">{gasto.codigo}</TableCell>
      <TableCell >
        <div className={styles.gastoTableDescCell}>
          <span>{gasto.descripcion}</span>
        </div>
      </TableCell>
      <TableCell textAlign="end" numeric emphasis="medium">{gasto.importe}</TableCell>
      <TableCell className={styles.gastoTableActionsCell}>
        <GastoRowActions gasto={gasto} onEdit={onEdit} onDelete={onDelete} />
      </TableCell>
    </TableRow>
  )
}

function GastoRowActions({
  gasto,
  onEdit,
  onDelete,
  className,
}: {
  gasto: GastoLinea
  onEdit: (gasto: GastoLinea) => void
  onDelete: (gasto: GastoLinea) => void
  className?: string
}) {
  return (
    <div className={cn(styles.gastoRowActions, className)}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={styles.gastoTableEditBtn}
        aria-label={`Editar ${gasto.descripcion}`}
        onClick={(e) => {
          e.stopPropagation()
          onEdit(gasto)
        }}
      >
        <Pencil className={styles.iconToolbar} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={styles.gastoTableDeleteBtn}
        aria-label={`Eliminar ${gasto.descripcion}`}
        onClick={(e) => {
          e.stopPropagation()
          onDelete(gasto)
        }}
      >
        <Trash2 className={styles.iconToolbar} />
      </Button>
    </div>
  )
}

function GastoLineCard({
  gasto,
  onPress,
  onDelete,
}: {
  gasto: GastoLinea
  onPress?: (gasto: GastoLinea) => void
  onDelete?: (gasto: GastoLinea) => void
}) {
  return (
    <article
      className={cn(styles.gastoLineCard, onPress && styles.gastoLineCardInteractive)}
      onClick={onPress ? () => onPress(gasto) : undefined}
      onKeyDown={
        onPress
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onPress(gasto)
              }
            }
          : undefined
      }
      role={onPress ? 'button' : undefined}
      tabIndex={onPress ? 0 : undefined}
    >
      <div className={styles.gastoLineCardMain}>
        <Badge variant="neutral" size="sm" className={cn(styles.badgeMono, styles.badgeShrink)}>
          {gasto.codigo}
        </Badge>
        <span className={styles.gastoLineCardDesc}>{gasto.descripcion}</span>
      </div>
      <div className={styles.gastoLineCardRight}>
        <span className={styles.gastoLineCardImporte}>{gasto.importe}</span>
        {onPress && onDelete ? (
          <GastoRowActions
            className={styles.gastoLineCardRowActions}
            gasto={gasto}
            onEdit={onPress}
            onDelete={onDelete}
          />
        ) : null}
      </div>
    </article>
  )
}

type TotalesDescuentoFieldsProps = {
  pctDto: string
  onPctDtoChange: (value: string) => void
  descuento: string
  onDescuentoChange: (value: string) => void
  variant: 'mobile' | 'desktop'
  pctDtoId?: string
  descuentoId?: string
}

function TotalesDescuentoFields({
  pctDto,
  onPctDtoChange,
  descuento,
  onDescuentoChange,
  variant,
  pctDtoId = 'totales-pct-dto',
  descuentoId = 'totales-descuento',
}: TotalesDescuentoFieldsProps) {
  const inputClass =
    variant === 'mobile'
      ? cn(styles.mobileTotalesInput, styles.totalesInputNumeric)
      : cn(styles.totalesInput, styles.totalesInputNumeric)

  const pctDtoInput = (
    <Input
      id={pctDtoId}
      type="number"
      inputMode="decimal"
      min={0}
      max={100}
      step="0.01"
      value={pctDto}
      onChange={(e) => onPctDtoChange(e.target.value)}
      surface="filter"
      size="sm"
      className={inputClass}
      suffix="%"
      aria-label="% descuento global"
    />
  )

  const descuentoInput = (
    <Input
      id={descuentoId}
      inputMode="decimal"
      value={descuento}
      onChange={(e) => onDescuentoChange(e.target.value)}
      onBlur={() => {
        const n = parsePrecioField(descuento)
        onDescuentoChange(n || '0,00')
      }}
      surface="filter"
      size="sm"
      className={inputClass}
      suffix="€"
      aria-label="Importe descuento"
    />
  )

  if (variant === 'mobile') {
    return (
      <div className={styles.mobileTotalesEditableBlock}>
        <div className={styles.mobileTotalesRow}>
          <label htmlFor={pctDtoId} className={styles.mobileTotalesLabel}>
            % Dto.
          </label>
          <div className={styles.mobileTotalesInputWrap}>{pctDtoInput}</div>
        </div>
        <div className={styles.mobileTotalesRow}>
          <label htmlFor={descuentoId} className={styles.mobileTotalesLabel}>
            Descuento
          </label>
          <div className={styles.mobileTotalesInputWrap}>{descuentoInput}</div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className={styles.totalesField}>
        <label htmlFor={pctDtoId} className={cn(styles.totalesLabel, styles.totalesLabelBold)}>
          % Dto.
        </label>
        {pctDtoInput}
      </div>
      <div className={styles.totalesField}>
        <label htmlFor={descuentoId} className={cn(styles.totalesLabel, styles.totalesLabelBold)}>
          Descuento:
        </label>
        {descuentoInput}
      </div>
    </>
  )
}

type ArticleMobileTotalesProps = {
  pctDto: string
  onPctDtoChange: (value: string) => void
  descuento: string
  onDescuentoChange: (value: string) => void
  dobleCostoActivo: boolean
  costosSum: LineaCostosSum
  totalGastosImporte?: number
  impuestosImporte?: number
  totalDocumento?: number
  variant?: 'mobile' | 'tablet'
  pctDtoId?: string
  descuentoId?: string
  className?: string
  standalone?: boolean
}

function ArticleMobileTotales({
  pctDto,
  onPctDtoChange,
  descuento,
  onDescuentoChange,
  dobleCostoActivo,
  costosSum,
  totalGastosImporte = 0,
  impuestosImporte = 0,
  totalDocumento = 0,
  variant = 'mobile',
  pctDtoId = 'mobile-totales-pct-dto',
  descuentoId = 'mobile-totales-descuento',
  className,
  standalone = false,
}: ArticleMobileTotalesProps) {
  const renderAmountRows = () => {
    if (dobleCostoActivo) {
      return (
        <>
          <div className={styles.mobileTotalesRow}>
            <span className={styles.mobileTotalesLabel}>Total P.V.O.</span>
            <span className={styles.mobileTotalesValue}>{formatImporteEs(costosSum.pvo)}</span>
          </div>
          <div className={styles.mobileTotalesRow}>
            <span className={styles.mobileTotalesLabel}>Total Costo Central</span>
            <span className={styles.mobileTotalesValue}>{formatImporteEs(costosSum.costoCentral)}</span>
          </div>
          <div className={cn(styles.mobileTotalesRow, styles.mobileTotalesRowDivider)}>
            <span className={styles.mobileTotalesLabel}>Total Tienda</span>
            <span className={styles.mobileTotalesValue}>{formatImporteEs(costosSum.costoTienda)}</span>
          </div>
          <div className={styles.mobileTotalesRow}>
            <span className={styles.mobileTotalesLabel}>Impuestos</span>
            <span className={styles.mobileTotalesValue}>{formatImporteEs(impuestosImporte)}</span>
          </div>
          <div className={styles.mobileTotalesRow}>
            <span className={styles.mobileTotalesLabel}>Total Gastos</span>
            <span className={styles.mobileTotalesValue}>{formatImporteEs(totalGastosImporte)}</span>
          </div>
          <div className={cn(styles.mobileTotalesRow, styles.mobileTotalesRowFinal)}>
            <span className={styles.mobileTotalesLabel}>Total</span>
            <span className={styles.mobileTotalesValue}>{formatImporteEs(totalDocumento)}</span>
          </div>
        </>
      )
    }

    return (
      <>
        <div className={cn(styles.mobileTotalesRow, styles.mobileTotalesRowDivider)}>
          <span className={styles.mobileTotalesLabel}>Bruto</span>
          <span className={styles.mobileTotalesValue}>0,00€</span>
        </div>
        <div className={styles.mobileTotalesRow}>
          <span className={styles.mobileTotalesLabel}>Impuestos</span>
          <span className={styles.mobileTotalesValue}>{formatImporteEs(impuestosImporte)}</span>
        </div>
        <div className={styles.mobileTotalesRow}>
          <span className={styles.mobileTotalesLabel}>Total Gastos</span>
          <span className={styles.mobileTotalesValue}>{formatImporteEs(totalGastosImporte)}</span>
        </div>
        <div className={cn(styles.mobileTotalesRow, styles.mobileTotalesRowFinal)}>
          <span className={styles.mobileTotalesLabel}>Total</span>
          <span className={styles.mobileTotalesValue}>0,00€</span>
        </div>
      </>
    )
  }

  return (
    <div
      className={cn(
        styles.mobileTotales,
        standalone && styles.mobileTotalesStandalone,
        variant === 'tablet' && styles.tabletTotales,
        className,
      )}
    >
      <TotalesDescuentoFields
        variant="mobile"
        pctDto={pctDto}
        onPctDtoChange={onPctDtoChange}
        descuento={descuento}
        onDescuentoChange={onDescuentoChange}
        pctDtoId={pctDtoId}
        descuentoId={descuentoId}
      />
      {renderAmountRows()}
    </div>
  )
}

function ImpuestoLineCard({ imp }: { imp: ImpuestoLinea }) {
  return (
    <article className={styles.impuestoLineCard}>
      <div className={styles.impuestoLineCardRow}>
        <span className={styles.impuestoLineCardLabel}>Tipo</span>
        <span className={styles.impuestoLineCardValue}>{imp.tipo}</span>
      </div>
      <div className={styles.impuestoLineCardRow}>
        <span className={styles.impuestoLineCardLabel}>Base</span>
        <span className={cn(styles.impuestoLineCardValue, styles.tabularNums)}>{imp.base}</span>
      </div>
      <div className={styles.impuestoLineCardRow}>
        <span className={styles.impuestoLineCardLabel}>%</span>
        <span className={cn(styles.impuestoLineCardValue, styles.tabularNums)}>{imp.porcentaje}%</span>
      </div>
      <div className={styles.impuestoLineCardRow}>
        <span className={styles.impuestoLineCardLabel}>Cuota</span>
        <span className={cn(styles.impuestoLineCardValue, styles.impuestoLineCardCuota, styles.tabularNums)}>
          {imp.cuota}
        </span>
      </div>
    </article>
  )
}

function ArticleLineCard({
  linea,
  dobleCostoActivo,
  onPress,
}: {
  linea: LineaArticulo
  dobleCostoActivo: boolean
  onPress?: (linea: LineaArticulo) => void
}) {
  const totalCosteTienda = formatImporteEs(calcCostoTotalTienda(linea))

  return (
    <article
      className={cn(
        styles.articleLineCard,
        dobleCostoActivo && styles.articleLineCardDobleCosto,
        onPress && styles.articleLineCardInteractive,
      )}
      onClick={onPress ? () => onPress(linea) : undefined}
      onKeyDown={
        onPress
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onPress(linea)
              }
            }
          : undefined
      }
      role={onPress ? 'button' : undefined}
      tabIndex={onPress ? 0 : undefined}
    >
      {dobleCostoActivo ? (
        <div className={styles.articleLineCardDobleCostoHead}>
          <div className={styles.articleLineCardTop}>
            <ArticleThumb linea={linea} size="md" />
            <div className={styles.articleLineCardHeaderText}>
              <p className={styles.articleLineCardDesc}>{linea.descripcion}</p>
              <div className={styles.articleLineCardTitleRow}>
                <Badge variant="neutral" size="sm" className={cn(styles.badgeMono, styles.badgeShrink)}>
                  {linea.codigo}
                </Badge>
                <Badge variant="info" size="sm" shape="pill" className={cn(styles.articleLineCardCodInterno, styles.badgeMono, styles.badgeShrink)}>
                  {linea.codArticulo}
                </Badge>
                <Badge variant="warning" size="sm" className={cn(styles.badgeTabular, styles.badgeShrink)}>
                  {linea.pctImp}%
                </Badge>
              </div>
              <span className={styles.articleLineCardTabletCant}>
                Cant. {linea.cantidad} · Uds. {linea.unidades}
              </span>
            </div>
            <div className={cn(styles.articleLineCardTotalCol, styles.articleLineCardTotalColDobleCosto)}>
              <span className={styles.articleLineCardTotal}>{totalCosteTienda}</span>
              <span className={styles.articleLineCardTotalLabel}>Total</span>
            </div>
          </div>

          <div className={styles.articleLineCardTabletMetricsRow}>
            <div className={styles.articleLineCardTabletMetricsLeft}>
              <span className={styles.articleLineCardTabletMetric}>
                Coste Tienda <span className={styles.articleLineCardTabletMetricValue}>{linea.costoTienda}</span>
              </span>
              <span className={styles.articleLineCardTabletMetric}>
                P.V.P. <span className={styles.articleLineCardTabletMetricValue}>{linea.pVenta}</span>
              </span>
            </div>
            <div className={styles.articleLineCardTabletMetricsRight}>
              <span className={styles.articleLineCardTabletMetric}>
                P.V.O. <span className={styles.articleLineCardTabletMetricValue}>{linea.pvo}</span>
              </span>
              <span className={styles.articleLineCardTabletMetric}>
                Coste Central <span className={styles.articleLineCardTabletMetricValue}>{linea.costoCentral}</span>
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.articleLineCardStandardHead}>
          <div className={styles.articleLineCardTop}>
            <ArticleThumb linea={linea} size="md" />
            <div className={styles.articleLineCardHeaderText}>
              <p className={styles.articleLineCardDesc}>{linea.descripcion}</p>
              <div className={styles.articleLineCardTitleRow}>
                <Badge variant="neutral" size="sm" className={cn(styles.badgeMono, styles.badgeShrink)}>
                  {linea.codigo}
                </Badge>
                <Badge variant="info" size="sm" shape="pill" className={cn(styles.articleLineCardCodInterno, styles.badgeMono, styles.badgeShrink)}>
                  {linea.codArticulo}
                </Badge>
                <Badge variant="warning" size="sm" className={cn(styles.badgeTabular, styles.badgeShrink)}>
                  {linea.pctImp}%
                </Badge>
              </div>
              <span className={styles.articleLineCardTabletCant}>
                Cant. {linea.cantidad} · Uds. {linea.unidades}
              </span>
            </div>
            <div className={styles.articleLineCardTotalCol}>
              <span className={styles.articleLineCardTotal}>{formatLineaImporte(linea.total)}</span>
              <span className={styles.articleLineCardTotalLabel}>Total</span>
            </div>
          </div>

          <div className={styles.articleLineCardTabletMetricsRow}>
            <div className={styles.articleLineCardTabletMetricsLeft}>
              <span className={styles.articleLineCardTabletMetric}>
                P.Compra <span className={styles.articleLineCardTabletMetricValue}>{linea.pCompra}</span>
              </span>
              <span className={styles.articleLineCardTabletMetric}>
                P.V.P. <span className={styles.articleLineCardTabletMetricValue}>{linea.pVenta}</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {linea.fechaInventariado ? (
        <footer className={styles.articleLineCardFooter}>
          <span className={styles.articleLineCardFooterLabel}>F. inventariado</span>
          <span className={styles.articleLineCardFooterValue}>{linea.fechaInventariado}</span>
        </footer>
      ) : null}
    </article>
  )
}

// ── Main organism ─────────────────────────────────────────────────────────────

export function FichaAlbaranCompraOrganism() {
  const [proveedor, setProveedor] = useState('coopervision')
  const [usuario, setUsuario] = useState('alejandro')
  const [docProveedor, setDocProveedor] = useState('34234')
  const [ordenTrabajo, setOrdenTrabajo] = useState('')
  const [fechaEmision, setFechaEmision] = useState<Date | undefined>(new Date(2026, 3, 22))
  const [fechaRecepcion, setFechaRecepcion] = useState<Date | undefined>(new Date(2026, 3, 22))
  const [formaPago, setFormaPago] = useState('efectivo')
  const [codigoBusqueda, setCodigoBusqueda] = useState('')
  const [activeTab, setActiveTab] = useState('gastos')
  const [observaciones, setObservaciones] = useState('')
  const [summaryOpen, setSummaryOpen] = useState(true)
  const [lineas, setLineas] = useState<LineaArticulo[]>(() => [...MOCK_LINEAS])
  const [editingLinea, setEditingLinea] = useState<LineaArticulo | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [gastos, setGastos] = useState<GastoLinea[]>(() => [...MOCK_GASTOS])
  const [editingGasto, setEditingGasto] = useState<GastoLinea | null>(null)
  const [gastoDialogOpen, setGastoDialogOpen] = useState(false)
  const [editingGastoId, setEditingGastoId] = useState<string | null>(null)
  const [pctDtoGlobal, setPctDtoGlobal] = useState('0')
  const [descuentoGlobal, setDescuentoGlobal] = useState('0,00')
  const [docEditMode, setDocEditMode] = useState(false)
  const [dobleCostoActivo, setDobleCostoActivo] = useState(false)
  const [conRecargoActivo, setConRecargoActivo] = useState(false)
  const docSnapshotRef = useRef<DocFormSnapshot | null>(null)

  const totalUni = lineas.reduce((acc, l) => acc + l.unidades, 0)
  const costosSum = useMemo(() => sumLineasCostos(lineas), [lineas])
  const totalGastosImporte = useMemo(
    () => gastos.reduce((acc, g) => acc + parseImporteEs(g.importe), 0),
    [gastos],
  )
  const impuestosImporte = 0
  const totalDocumentoDobleCosto = totalGastosImporte + costosSum.costoTienda + impuestosImporte

  const captureDocSnapshot = (): DocFormSnapshot => ({
    proveedor,
    usuario,
    docProveedor,
    ordenTrabajo,
    fechaEmision,
    fechaRecepcion,
    formaPago,
    dobleCostoActivo,
    conRecargoActivo,
  })

  const startDocEdit = () => {
    docSnapshotRef.current = captureDocSnapshot()
    setDocEditMode(true)
    setSummaryOpen(true)
  }

  const cancelDocEdit = () => {
    const snap = docSnapshotRef.current
    if (snap) {
      setProveedor(snap.proveedor)
      setUsuario(snap.usuario)
      setDocProveedor(snap.docProveedor)
      setOrdenTrabajo(snap.ordenTrabajo)
      setFechaEmision(snap.fechaEmision)
      setFechaRecepcion(snap.fechaRecepcion)
      setFormaPago(snap.formaPago)
      setDobleCostoActivo(snap.dobleCostoActivo)
      setConRecargoActivo(snap.conRecargoActivo)
    }
    docSnapshotRef.current = null
    setDocEditMode(false)
  }

  const saveDocEdit = () => {
    docSnapshotRef.current = null
    setDocEditMode(false)
  }

  /** Cabecera bloqueada hasta pulsar Editar (vista) o tras Guardar. */
  const cabeceraLocked = !docEditMode

  const openLineaEditor = (linea: LineaArticulo) => {
    setEditingLinea(linea)
    setEditDialogOpen(true)
  }

  const openGastoEditor = (gasto: GastoLinea) => {
    setEditingGasto(gasto)
    setGastoDialogOpen(true)
  }

  const startGastoInlineEdit = (gasto: GastoLinea) => {
    setEditingGastoId(gasto.id)
  }

  const cancelGastoInlineEdit = () => {
    setEditingGastoId(null)
  }

  const handleSaveGasto = (gastoId: string, patch: Pick<GastoLinea, 'descripcion' | 'importe'>) => {
    setGastos((prev) => prev.map((g) => (g.id === gastoId ? { ...g, ...patch } : g)))
    setEditingGastoId(null)
  }

  const handleDeleteGasto = (gastoId: string) => {
    setGastos((prev) => prev.filter((g) => g.id !== gastoId))
    setEditingGastoId((id) => (id === gastoId ? null : id))
  }

  const handleLineaSave: ArticleLineEditDialogProps['onSave'] = (lineaId, patch) => {
    setLineas((prev) =>
      prev.map((l) => (l.id === lineaId ? { ...l, ...patch } : l)),
    )
  }

  const handleLineaReplace = (lineaId: string) => {
    const linea = lineas.find((l) => l.id === lineaId)
    if (linea) setCodigoBusqueda(linea.codigo)
  }

  const handleLineaDelete = (lineaId: string) => {
    setLineas((prev) => prev.filter((l) => l.id !== lineaId))
    setEditingLinea(null)
  }

  return (
    <div className={styles.page}>

      <Card
        variant="default"
        radius="lg"
        padding="md"
        overflow="hidden"
        className={styles.desktopOnlyBlock}
      >
        <div className={styles.docHeaderRow}>
          <h1 className={styles.docHeaderTitle}>
            Albarán de Compra Nº749 – (0) Tienda 0
          </h1>
          <Badge variant="warning" size="sm" className={styles.badgePendiente}>
            PENDIENTE
          </Badge>
        </div>
      </Card>

      <Card
        variant="default"
        radius="lg"
        padding="md"
        overflow="hidden"
        className={styles.mobileOnlyBlock}
      >
        <div className={styles.mobileDocHeader}>
          <Button type="button" variant="ghost" size="icon" className={styles.mobileDocBack} aria-label="Volver">
            <ArrowLeft className={styles.iconLg} />
          </Button>
          <div className={styles.mobileDocHeaderText}>
            <h1 className={styles.mobileDocTitle}>Albarán de Compra Nº749</h1>
            <p className={styles.mobileDocSubtitle}>
              Tienda 0
            </p>
          </div>
          <div className={styles.mobileDocHeaderActions}>
            {!docEditMode ? (
              <>
                <Badge variant="warning" size="sm" className={styles.badgePendiente}>
                  PENDIENTE
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button type="button" variant="ghost" size="icon" aria-label="Acciones del documento">
                      <MoreVertical className={styles.iconLg} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className={styles.dropdownMenuDoc}>
                    <DocViewMenuItems onEdit={startDocEdit} />
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : null}
          </div>
        </div>
      </Card>

      <Card
        variant="default"
        radius="md"
        padding="sm"
        overflow="hidden"
        className={cn(styles.docToolbarCard, docEditMode && styles.docToolbarCardEditMode)}
      >
      <div className={cn(styles.toolbar, docEditMode && styles.toolbarDocEditOnly)}>
        {docEditMode ? (
          <>
            <div className={styles.toolbarLeft}>
              <DobleCostoToggleButton
                active={dobleCostoActivo}
                onToggle={() => setDobleCostoActivo((v) => !v)}
              />
              {!dobleCostoActivo ? (
                <RecargoToggleButton
                  active={conRecargoActivo}
                  onToggle={() => setConRecargoActivo((v) => !v)}
                />
              ) : null}
            </div>
            <div className={styles.toolbarRight}>
              <Button type="button" variant="ghost" size="toolbar" onClick={cancelDocEdit}>
                Cancelar
              </Button>
              <Button type="button" variant="primary" size="toolbar" onClick={saveDocEdit}>
                <Save className={styles.iconToolbarStrong} />
                Guardar
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.toolbarLeft}>
              <Button type="button" variant="ghost" size="toolbar" onClick={startDocEdit}>
                <Pencil className={styles.iconToolbar} />
                Editar
              </Button>
              <span className={styles.toolbarDivider} aria-hidden />
              <DesktopToolbarDocActions />
            </div>
            <div className={styles.toolbarRight}>
              <DesktopToolbarOutputActions />
            </div>
          </>
        )}

      </div>
      </Card>

      <Card
        variant="default"
        radius="lg"
        padding="none"
        overflow="hidden"
        className={cn(styles.mobileOnlyBlock, styles.summaryCard)}
      >
        <button
          type="button"
          className={styles.summaryToggle}
          onClick={() => setSummaryOpen((open) => !open)}
          aria-expanded={summaryOpen}
        >
          <div className={styles.summaryToggleMain}>
            <span className={styles.summaryToggleLead}>
              {PROVEEDOR_LABELS[proveedor] ?? proveedor} · {formatFecha(fechaEmision)}
            </span>
            <span className={styles.summaryToggleDoc}>Doc. {docProveedor}</span>
          </div>
          {summaryOpen ? (
            <ChevronUp className={styles.chevronMuted} aria-hidden />
          ) : (
            <ChevronDown className={styles.chevronMuted} aria-hidden />
          )}
        </button>

        {summaryOpen && (
          <div className={styles.summaryGrid}>
            <div className={styles.summaryCol}>
              <div className={styles.summaryField}>
                <Label htmlFor="mob-proveedor" className={styles.summaryFieldLabel}>Proveedor</Label>
                <Select value={proveedor} onValueChange={setProveedor} disabled={cabeceraLocked}>
                  <SelectTrigger id="mob-proveedor" size="md" surface="filter" className={styles.fullWidth}>
                    <SelectValue placeholder="Proveedor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="coopervision">COOPERVISION</SelectItem>
                    <SelectItem value="alcon">ALCON</SelectItem>
                    <SelectItem value="johnsonjohnson">JOHNSON &amp; JOHNSON</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className={styles.summaryField}>
                <Label htmlFor="mob-doc-proveedor" className={styles.summaryFieldLabel}>Doc. proveedor</Label>
                <Input
                  id="mob-doc-proveedor"
                  value={docProveedor}
                  onChange={(e) => setDocProveedor(e.target.value)}
                  surface="filter"
                  className={styles.fullWidth}
                  readOnly={cabeceraLocked}
                  disabled={cabeceraLocked}
                />
              </div>
              <div className={styles.summaryField}>
                <span className={styles.summaryFieldLabel}>Fecha emisión</span>
                <DatePicker
                  value={fechaEmision}
                  onChange={setFechaEmision}
                  placeholder="dd/mm/aaaa"
                  dateFormat="dd/MM/yyyy"
                  size="md"
                  surface="filter"
                  className={styles.fullWidth}
                  disabled={cabeceraLocked}
                />
              </div>
              <div className={styles.summaryField}>
                <Label htmlFor="mob-forma-pago" className={styles.summaryFieldLabel}>Forma de pago</Label>
                <Select value={formaPago} onValueChange={setFormaPago} disabled={cabeceraLocked}>
                  <SelectTrigger id="mob-forma-pago" size="md" surface="filter" className={styles.fullWidth}>
                    <SelectValue placeholder="Forma de pago" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="efectivo">EFECTIVO</SelectItem>
                    <SelectItem value="transferencia">TRANSFERENCIA</SelectItem>
                    <SelectItem value="tarjeta">TARJETA</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className={styles.summaryCol}>
              <div className={styles.summaryField}>
                <Label htmlFor="mob-usuario" className={styles.summaryFieldLabel}>Usuario</Label>
                <Select value={usuario} onValueChange={setUsuario} disabled={cabeceraLocked}>
                  <SelectTrigger id="mob-usuario" size="md" surface="filter" className={styles.fullWidth}>
                    <SelectValue placeholder="Usuario" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="alejandro">Alejandro Carroceda Lavie</SelectItem>
                    <SelectItem value="maria">María García López</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className={styles.summaryField}>
                <Label htmlFor="mob-orden-trabajo" className={styles.summaryFieldLabel}>Orden trabajo</Label>
                <Input
                  id="mob-orden-trabajo"
                  value={ordenTrabajo}
                  onChange={(e) => setOrdenTrabajo(e.target.value)}
                  surface="filter"
                  placeholder="—"
                  className={styles.fullWidth}
                  readOnly={cabeceraLocked}
                  disabled={cabeceraLocked}
                />
              </div>
              <div className={styles.summaryField}>
                <span className={styles.summaryFieldLabel}>Fecha recepción</span>
                <DatePicker
                  value={fechaRecepcion}
                  onChange={setFechaRecepcion}
                  placeholder="dd/mm/aaaa"
                  dateFormat="dd/MM/yyyy"
                  size="md"
                  surface="filter"
                  className={styles.fullWidth}
                  disabled={cabeceraLocked}
                />
              </div>
            </div>
          </div>
        )}
      </Card>

      <Card
        variant="default"
        radius="lg"
        padding="md"
        overflow="hidden"
        className={styles.desktopOnlyBlock}
      >
        <div className={styles.formGrid}>

          {/* Left column */}
          <div className={styles.formCol}>
            <div className={styles.fieldRow}>
              <Label htmlFor="proveedor" className={styles.fieldLabel}>Proveedor:</Label>
              <Select value={proveedor} onValueChange={setProveedor} disabled={cabeceraLocked}>
                <SelectTrigger id="proveedor" size="md" surface="filter" className={cn(styles.fieldControl, styles.fieldControlH9)}>
                  <SelectValue placeholder="Proveedor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="coopervision">COOPERVISION</SelectItem>
                  <SelectItem value="alcon">ALCON</SelectItem>
                  <SelectItem value="johnsonjohnson">JOHNSON &amp; JOHNSON</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className={styles.fieldRow}>
              <Label htmlFor="doc-proveedor" className={styles.fieldLabel}>Doc. Proveedor:</Label>
              <Input
                id="doc-proveedor"
                value={docProveedor}
                onChange={(e) => setDocProveedor(e.target.value)}
                surface="filter"
                className={cn(styles.fieldControl, styles.fieldControlH9)}
                readOnly={cabeceraLocked}
                disabled={cabeceraLocked}
              />
            </div>

            <div className={styles.fieldRow}>
              <Label className={styles.fieldLabel}>F. Emisión/Recep.:</Label>
              <div className={styles.dateRange}>
                <div className={styles.dateInputWrapper}>
                  <DatePicker
                    value={fechaEmision}
                    onChange={setFechaEmision}
                    placeholder="dd/mm/aaaa"
                    dateFormat="dd/MM/yyyy"
                    size="md"
                    surface="filter"
                    className={styles.fullWidth}
                    disabled={cabeceraLocked}
                  />
                </div>
                <div className={styles.dateInputWrapper}>
                  <DatePicker
                    value={fechaRecepcion}
                    onChange={setFechaRecepcion}
                    placeholder="dd/mm/aaaa"
                    dateFormat="dd/MM/yyyy"
                    size="md"
                    surface="filter"
                    className={styles.fullWidth}
                    disabled={cabeceraLocked}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className={styles.formCol}>
            <div className={styles.fieldRow}>
              <Label htmlFor="usuario" className={styles.fieldLabel}>Usuario:</Label>
              <Select value={usuario} onValueChange={setUsuario} disabled={cabeceraLocked}>
                <SelectTrigger id="usuario" size="md" surface="filter" className={cn(styles.fieldControl, styles.fieldControlH9)}>
                  <SelectValue placeholder="Usuario" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alejandro">Alejandro Carroceda Lavie</SelectItem>
                  <SelectItem value="maria">María García López</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className={styles.fieldRow}>
              <Label htmlFor="orden-trabajo" className={styles.fieldLabel}>Orden Trabajo:</Label>
              <Input
                id="orden-trabajo"
                value={ordenTrabajo}
                onChange={(e) => setOrdenTrabajo(e.target.value)}
                surface="filter"
                className={cn(styles.fieldControl, styles.fieldControlH9)}
                readOnly={cabeceraLocked}
                disabled={cabeceraLocked}
              />
            </div>

            <div className={styles.fieldRow}>
              <Label htmlFor="forma-pago" className={styles.fieldLabel}>Forma Pago:</Label>
              <Select value={formaPago} onValueChange={setFormaPago} disabled={cabeceraLocked}>
                <SelectTrigger id="forma-pago" size="md" surface="filter" className={cn(styles.fieldControl, styles.fieldControlH9)}>
                  <SelectValue placeholder="Forma de pago" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="efectivo">EFECTIVO</SelectItem>
                  <SelectItem value="transferencia">TRANSFERENCIA</SelectItem>
                  <SelectItem value="tarjeta">TARJETA</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </Card>

      <Card variant="default" radius="lg" padding="none" overflow="hidden">

        {/* ── Artículos ────────────────────────────────────────────────────────── */}
        <div className={cn(styles.articleMobileToolbar, styles.mobileOnlyBlock)}>
          <div className={styles.articleTitle}>
            <span className={styles.articleSectionTitle}>Artículos</span>
            <Badge variant="info" shape="pill" size="sm" className={styles.badgeTabular}>
              {lineas.length}
            </Badge>
          </div>
          <Input
            id="cod-busqueda-mob"
            value={codigoBusqueda}
            onChange={(e) => setCodigoBusqueda(e.target.value)}
            placeholder="Buscar por código…"
            prefix={<Search className={styles.iconSm} />}
            surface="filter"
            size="md"
            className={styles.fullWidth}
          />
          <div className={styles.articleMobileActions}>
            <Button type="button" variant="secondary" size="md" className={styles.articleMobileActionBtn}>
              <Package className={styles.iconToolbar} />
              Buscar Artículo
            </Button>
            <Button type="button" variant="secondary" size="md" className={styles.articleMobileActionBtn}>
              <ShoppingCart className={styles.iconToolbar} />
              Buscar Pedidos
            </Button>
          </div>
        </div>

        <div className={cn(styles.articleTopBar, styles.articleTopBarDesktop, styles.articleTopBarSunken)}>
          <div className={styles.articleTitle}>
            <span className={styles.articleSectionTitle}>Artículos</span>
            <Badge variant="info" shape="pill" size="sm" className={styles.badgeTabular}>
              {lineas.length}
            </Badge>
          </div>
          <div className={styles.articleSearchControls}>
            <Input
              id="cod-busqueda"
              value={codigoBusqueda}
              onChange={(e) => setCodigoBusqueda(e.target.value)}
              placeholder="Buscar por código…"
              prefix={<Search className={styles.iconSm} />}
              surface="filter"
              className={cn(styles.articleSearchInput, styles.fieldControlH9)}
            />
            <Button type="button" variant="secondary" size="md" className={cn(styles.articleBtn, styles.articleBtnNowrap)}>
              <Package className={styles.iconToolbar} />
              Buscar Artículo
            </Button>
            <Button type="button" variant="secondary" size="md" className={cn(styles.articleBtn, styles.articleBtnNowrap)}>
              <ShoppingCart className={styles.iconToolbar} />
              Buscar Pedidos
            </Button>
          </div>
        </div>

        <ArticulosTable
          lineas={lineas}
          dobleCostoActivo={dobleCostoActivo}
          conRecargoActivo={conRecargoActivo}
          totalUni={totalUni}
        />

        <div className={styles.articleCardsList}>
          {lineas.map((linea) => (
            <ArticleLineCard
              key={linea.id}
              linea={linea}
              dobleCostoActivo={dobleCostoActivo}
              onPress={openLineaEditor}
            />
          ))}
          <ArticleMobileTotales
            className={styles.articleCardsListTotales}
            dobleCostoActivo={dobleCostoActivo}
            costosSum={costosSum}
            totalGastosImporte={totalGastosImporte}
            impuestosImporte={impuestosImporte}
            totalDocumento={totalDocumentoDobleCosto}
            pctDto={pctDtoGlobal}
            onPctDtoChange={setPctDtoGlobal}
            descuento={descuentoGlobal}
            onDescuentoChange={setDescuentoGlobal}
            pctDtoId="mobile-totales-pct-dto"
            descuentoId="mobile-totales-descuento"
          />
        </div>
      </Card>

      <Card
        variant="default"
        radius="lg"
        padding="none"
        overflow="hidden"
        className={cn(styles.mobileOnlyBlock, styles.tabletTotalesCard)}
      >
        <ArticleMobileTotales
          standalone
          variant="tablet"
          dobleCostoActivo={dobleCostoActivo}
          costosSum={costosSum}
          totalGastosImporte={totalGastosImporte}
          impuestosImporte={impuestosImporte}
          totalDocumento={totalDocumentoDobleCosto}
          pctDto={pctDtoGlobal}
          onPctDtoChange={setPctDtoGlobal}
          descuento={descuentoGlobal}
          onDescuentoChange={setDescuentoGlobal}
          pctDtoId="tablet-totales-pct-dto"
          descuentoId="tablet-totales-descuento"
        />
      </Card>

      <Card
        variant="default"
        radius="lg"
        padding="md"
        overflow="hidden"
        className={styles.desktopOnlyBlock}
      >
        {/* ── Totales (solo desktop) ───────────────────────────────────────────── */}
        <div className={cn(styles.totalesRow, dobleCostoActivo && styles.totalesRowAlignStart)}>
          <div className={styles.totalesLeft}>
            <TotalesDescuentoFields
              variant="desktop"
              pctDto={pctDtoGlobal}
              onPctDtoChange={setPctDtoGlobal}
              descuento={descuentoGlobal}
              onDescuentoChange={setDescuentoGlobal}
              pctDtoId="desktop-totales-pct-dto"
              descuentoId="desktop-totales-descuento"
            />
          </div>

          {dobleCostoActivo ? (
            <div className={styles.totalesRightDobleCosto}>
              <div className={styles.totalesAmountsCol}>
                <span className={cn(styles.totalesLabel, styles.totalesLabelBold)}>Total P.V.O.:</span>
                <span className={styles.totalesValue}>{formatImporteEs(costosSum.pvo)}</span>
                <span className={cn(styles.totalesLabel, styles.totalesLabelBold)}>Total Costo Central:</span>
                <span className={styles.totalesValue}>{formatImporteEs(costosSum.costoCentral)}</span>
              </div>
              <div className={styles.totalesAmountsCol}>
                <span className={cn(styles.totalesLabel, styles.totalesLabelBold)}>Total Tienda:</span>
                <span className={styles.totalesValue}>{formatImporteEs(costosSum.costoTienda)}</span>
                <span className={cn(styles.totalesLabel, styles.totalesLabelBold)}>Impuestos:</span>
                <span className={styles.totalesValue}>{formatImporteEs(impuestosImporte)}</span>
                <span className={cn(styles.totalesLabel, styles.totalesLabelBold)}>Total Gastos:</span>
                <span className={styles.totalesValue}>{formatImporteEs(totalGastosImporte)}</span>
                <span className={cn(styles.totalesLabel, styles.totalesLabelBold, styles.totalesLabelFinal)}>Total:</span>
                <span className={cn(styles.totalesValue, styles.totalesValueFinal)}>
                  {formatImporteEs(totalDocumentoDobleCosto)}
                </span>
              </div>
            </div>
          ) : (
            <div className={styles.totalesAmounts}>
              <span className={cn(styles.totalesLabel, styles.totalesLabelBold)}>Bruto:</span>
              <span className={styles.totalesValue}>0,00€</span>
              <span className={cn(styles.totalesLabel, styles.totalesLabelBold)}>Impuestos:</span>
              <span className={styles.totalesValue}>0,00€</span>
              <span className={cn(styles.totalesLabel, styles.totalesLabelBold)}>Total Gastos:</span>
              <span className={styles.totalesValue}>{formatImporteEs(totalGastosImporte)}</span>
              <span className={cn(styles.totalesLabel, styles.totalesLabelBold)}>Total:</span>
              <span className={styles.totalesValue}>0,00€</span>
            </div>
          )}
        </div>
      </Card>

      <Card variant="default" radius="lg" padding="none" overflow="hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab}>

          {/* Tab top bar: action buttons LEFT (solo Gastos) · tab triggers RIGHT */}
          <div className={styles.tabsTopBar}>
            <div className={cn(styles.tabActionsLeft, styles.desktopOnly)}>
              {activeTab === 'gastos' && (
                <Button type="button" variant="ghost" size="toolbar" >
                  <Plus className={styles.iconToolbar} />
                  Nuevo gasto
                </Button>
              )}
            </div>

            <div className={styles.tabsListWrap}>
              <TabsList variant="underlineDocked" className={cn(styles.desktopOnly, styles.tabsListDockedEnd)}>
                <TabsTrigger variant="underlineDocked" value="gastos">
                  <DollarSign className={styles.iconToolbar} />
                  Gastos
                </TabsTrigger>
                <TabsTrigger variant="underlineDocked" value="observaciones">
                  <MessageSquare className={styles.iconToolbar} />
                  Observaciones
                </TabsTrigger>
                <TabsTrigger variant="underlineDocked" value="impuestos">
                  <Calculator className={styles.iconToolbar} />
                  Impuestos
                </TabsTrigger>
              </TabsList>
            </div>

            <div className={styles.mobileOnlyBlock}>
            <TabsList variant="underlineDocked" className={styles.tabsListMobile}>
              <TabsTrigger variant="underlineDocked" value="gastos" className={styles.tabsListMobileTrigger}>
                Gastos
              </TabsTrigger>
              <TabsTrigger variant="underlineDocked" value="observaciones" className={styles.tabsListMobileTrigger}>
                Notas
              </TabsTrigger>
              <TabsTrigger variant="underlineDocked" value="impuestos" className={styles.tabsListMobileTrigger}>
                Impuestos
              </TabsTrigger>
            </TabsList>
            </div>

            {activeTab === 'gastos' && (
              <div className={styles.mobileOnlyBlock}>
                <TabGastosActions />
              </div>
            )}

          </div>

          {/* ── Tab: Gastos (pocas filas; sin paginación; vacío sin cabecera de tabla) ── */}
          <TabsContent value="gastos" className={styles.tabContent}>
            {gastos.length === 0 ? (
              <div className={styles.tabEmptyState}>
                <EmptyState
                  size="sm"
                  icon={<ReceiptText className={styles.iconLg} />}
                  title="Sin gastos"
                  description="No hay gastos registrados para este albarán."
                />
              </div>
            ) : (
              <>
                <div className={styles.mobileOnlyBlock}>
                  <div className={styles.gastosCardsList}>
                    {gastos.map((g) => (
                      <GastoLineCard key={g.id} gasto={g} onPress={openGastoEditor} onDelete={(gasto) => handleDeleteGasto(gasto.id)} />
                    ))}
                  </div>
                </div>
                <div className={cn(styles.tableScroll, styles.desktopOnlyBlock)}>
                <Table>
                  <TableHeader>
                    <TableRow interactive={false} tone="sunken">
                      <TableHead tone="sunken" caps>CÓDIGO</TableHead>
                      <TableHead tone="sunken" caps>DESCRIPCIÓN</TableHead>
                      <TableHead tone="sunken" caps textAlign="end">IMPORTE</TableHead>
                      <TableHead tone="sunken" caps textAlign="end">ACCIONES</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gastos.map((g) => (
                      <GastoTableRow
                        key={g.id}
                        gasto={g}
                        isEditing={editingGastoId === g.id}
                        onEdit={startGastoInlineEdit}
                        onCancelEdit={cancelGastoInlineEdit}
                        onSave={handleSaveGasto}
                        onDelete={(gasto) => handleDeleteGasto(gasto.id)}
                      />
                    ))}
                  </TableBody>
                </Table>
              </div>
              </>
            )}
          </TabsContent>

          {/* ── Tab: Observaciones ──────────────────────────────────────────── */}
          <TabsContent value="observaciones" className={styles.tabContent}>
            <div className={styles.impuestosPanel}>
              <Textarea
                id="observaciones"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Escribe aquí las observaciones del albarán…"
                size="lg"
                className={styles.fullWidth}
                rows={6}
              />
            </div>
          </TabsContent>

          {/* ── Tab: Impuestos ──────────────────────────────────────────────── */}
          <TabsContent value="impuestos" className={styles.tabContent}>
            <div className={styles.mobileOnlyBlock}>
              <div className={styles.impuestosCardsList}>
                {MOCK_IMPUESTOS.map((imp) => (
                  <ImpuestoLineCard key={imp.id} imp={imp} />
                ))}
                <div className={styles.impuestosMobileTotal}>
                  <span className={styles.impuestosMobileTotalLabel}>Total</span>
                  <span className={styles.impuestosMobileTotalValue}>0,00€</span>
                </div>
              </div>
            </div>
            <div className={cn(styles.tableScroll, styles.desktopOnlyBlock)}>
              <Table>
                <TableHeader>
                  <TableRow interactive={false} tone="sunken">
                    <TableHead tone="sunken" caps>TIPO</TableHead>
                    <TableHead tone="sunken" caps textAlign="end">BASE</TableHead>
                    <TableHead tone="sunken" caps textAlign="end">%</TableHead>
                    <TableHead tone="sunken" caps textAlign="end">CUOTA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_IMPUESTOS.map((imp) => (
                    <TableRow key={imp.id} >
                      <TableCell emphasis="medium">{imp.tipo}</TableCell>
                      <TableCell textAlign="end" numeric>{imp.base}</TableCell>
                      <TableCell textAlign="end" numeric>{imp.porcentaje}%</TableCell>
                      <TableCell textAlign="end" numeric emphasis="medium">{imp.cuota}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter tone="sunken">
                  <TableRow interactive={false} >
                    <TableCell emphasis="semibold">Total</TableCell>
                    <TableCell textAlign="end" numeric emphasis="semibold">0,00€</TableCell>
                    <TableCell />
                    <TableCell textAlign="end" numeric emphasis="bold">0,00€</TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
          </TabsContent>

        </Tabs>
      </Card>

      <ArticleLineEditDialog
        linea={editingLinea}
        open={editDialogOpen}
        dobleCostoActivo={dobleCostoActivo}
        onOpenChange={(open) => {
          setEditDialogOpen(open)
          if (!open) setEditingLinea(null)
        }}
        onSave={handleLineaSave}
        onReplace={handleLineaReplace}
        onDelete={handleLineaDelete}
      />

      <GastoEditDialog
        gasto={editingGasto}
        open={gastoDialogOpen}
        onOpenChange={(open) => {
          setGastoDialogOpen(open)
          if (!open) setEditingGasto(null)
        }}
        onSave={handleSaveGasto}
      />
    </div>
  )
}







