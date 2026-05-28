import { useEffect, useState, type FormEvent } from 'react'
import {
  Button,
  Input,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
} from '@deipe/ui-react'
import { Package, Save, Trash2, X } from 'lucide-react'
import styles from './ArticleLineFormSheet.module.css'

export type ArticleLineEditPatch = Partial<{
  cantidad: number
  unidades: number
  pCompra: string
  pVenta: string
  costoTienda: string
  costoCentral: string
  pvo: string
  pctDescPvo: number
}>

export type ArticleLineFormData = {
  id: string
  descripcion: string
  codigo: string
  cantidad: number
  unidades: number
  pCompra: string
  pVenta: string
  costoTienda: string
  costoCentral: string
  pvo: string
  pctDescPvo: number
}

type ArticleLineFormSheetProps = {
  linea: ArticleLineFormData | null
  open: boolean
  dobleCostoActivo: boolean
  onOpenChange: (open: boolean) => void
  onSave: (lineaId: string, patch: ArticleLineEditPatch) => void
  onReplace: (lineaId: string) => void
  onDelete: (lineaId: string) => void
}

function parsePrecioField(value: string) {
  return value.replace(/€/g, '').trim()
}

function formatPrecioField(value: string) {
  const n = parsePrecioField(value)
  return n.length > 0 ? `${n}€` : '0,00€'
}

export function ArticleLineFormSheet({
  linea,
  open,
  dobleCostoActivo,
  onOpenChange,
  onSave,
  onReplace,
  onDelete,
}: ArticleLineFormSheetProps) {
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

  const handleClose = () => onOpenChange(false)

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

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault()
    handleSave()
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className={styles.sheetPanel} aria-describedby={undefined}>
        <SheetClose asChild>
          <span hidden aria-hidden />
        </SheetClose>
        <form onSubmit={handleFormSubmit}>
          <div className={styles.panel}>
            <div className={styles.header}>
              <div className={styles.headerText}>
                <h2 className={styles.title}>Editar artículo</h2>
                {linea ? (
                  <p className={styles.subtitle}>
                    {linea.descripcion} · {linea.codigo}
                  </p>
                ) : null}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={styles.closeBtn}
                aria-label="Cerrar"
                onClick={handleClose}
              >
                <X strokeWidth={2} aria-hidden />
              </Button>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <Label htmlFor="sheet-edit-cantidad" className={styles.fieldLabel}>
                  Cantidad
                </Label>
                <Input
                  id="sheet-edit-cantidad"
                  type="number"
                  inputMode="numeric"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  surface="filter"
                  className={styles.fullWidth}
                />
              </div>
              <div className={styles.field}>
                <Label htmlFor="sheet-edit-unidades" className={styles.fieldLabel}>
                  Unidades
                </Label>
                <Input
                  id="sheet-edit-unidades"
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
                  <div className={styles.field}>
                    <Label htmlFor="sheet-edit-costo-tienda" className={styles.fieldLabel}>
                      Coste Tienda
                    </Label>
                    <Input
                      id="sheet-edit-costo-tienda"
                      value={costoTienda}
                      onChange={(e) => setCostoTienda(e.target.value)}
                      surface="filter"
                      className={styles.fullWidth}
                    />
                  </div>
                  <div className={styles.field}>
                    <Label htmlFor="sheet-edit-costo-central" className={styles.fieldLabel}>
                      Coste Central
                    </Label>
                    <Input
                      id="sheet-edit-costo-central"
                      value={costoCentral}
                      onChange={(e) => setCostoCentral(e.target.value)}
                      surface="filter"
                      className={styles.fullWidth}
                    />
                  </div>
                  <div className={styles.field}>
                    <Label htmlFor="sheet-edit-pvo" className={styles.fieldLabel}>
                      P.V.O.
                    </Label>
                    <Input
                      id="sheet-edit-pvo"
                      value={pvo}
                      onChange={(e) => setPvo(e.target.value)}
                      surface="filter"
                      className={styles.fullWidth}
                    />
                  </div>
                  <div className={styles.field}>
                    <Label htmlFor="sheet-edit-pct-desc-pvo" className={styles.fieldLabel}>
                      % desc P.V.O.
                    </Label>
                    <Input
                      id="sheet-edit-pct-desc-pvo"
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
                  <div className={styles.field}>
                    <Label htmlFor="sheet-edit-p-compra" className={styles.fieldLabel}>
                      Precio Compra
                    </Label>
                    <Input
                      id="sheet-edit-p-compra"
                      value={pCompra}
                      onChange={(e) => setPCompra(e.target.value)}
                      surface="filter"
                      className={styles.fullWidth}
                    />
                  </div>
                  <div className={styles.field}>
                    <Label htmlFor="sheet-edit-p-venta" className={styles.fieldLabel}>
                      Precio Venta
                    </Label>
                    <Input
                      id="sheet-edit-p-venta"
                      value={pVenta}
                      onChange={(e) => setPVenta(e.target.value)}
                      surface="filter"
                      className={styles.fullWidth}
                    />
                  </div>
                </>
              )}
            </div>

            <div className={styles.footer}>
              <Button
                type="button"
                variant="primary"
                size="md"
                className={styles.footerPrimary}
                onClick={handleSave}
              >
                <Save strokeWidth={2} aria-hidden />
                Guardar cambios
              </Button>
              <div className={styles.footerSecondaryRow}>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  className={styles.footerSecondaryBtn}
                  onClick={handleReplace}
                >
                  <Package strokeWidth={2} aria-hidden />
                  Buscar artículo
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="md"
                  className={styles.footerSecondaryBtn}
                  onClick={handleDelete}
                >
                  <Trash2 strokeWidth={2} aria-hidden />
                  Eliminar
                </Button>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="md"
                className={styles.footerCancel}
                onClick={handleClose}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
