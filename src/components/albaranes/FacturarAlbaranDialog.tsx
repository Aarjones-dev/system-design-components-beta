import { useEffect, useState, type FormEvent } from 'react'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)'
import {
  Button,
  DatePicker,
  Dialog,
  DialogContent,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetClose,
  SheetContent,
} from '@deipe/ui-react'
import { FileText, X } from 'lucide-react'
import styles from './FacturarAlbaranDialog.module.css'

export const FORMA_PAGO_OPTIONS = [
  { value: 'efectivo', label: 'EFECTIVO' },
  { value: 'transferencia', label: 'TRANSFERENCIA' },
  { value: 'tarjeta', label: 'TARJETA' },
] as const

export type FacturarAlbaranFormValues = {
  fecha: Date | undefined
  docProveedor: string
  formaPago: string
}

type FieldErrors = Partial<Record<keyof FacturarAlbaranFormValues, string>>

type FacturarAlbaranDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  albaranNumero: string
  proveedorLabel: string
  defaultValues: FacturarAlbaranFormValues
  onConfirm: (values: FacturarAlbaranFormValues) => void
}

function validate(values: FacturarAlbaranFormValues): FieldErrors {
  const errors: FieldErrors = {}
  if (!values.fecha) errors.fecha = 'La fecha es obligatoria'
  if (!values.docProveedor.trim()) errors.docProveedor = 'El documento de proveedor es obligatorio'
  if (!values.formaPago) errors.formaPago = 'Selecciona una forma de pago'
  return errors
}

type FacturarFormBodyProps = {
  albaranNumero: string
  proveedorLabel: string
  fecha: Date | undefined
  docProveedor: string
  formaPago: string
  errors: FieldErrors
  onFechaChange: (value: Date | undefined) => void
  onDocProveedorChange: (value: string) => void
  onFormaPagoChange: (value: string) => void
  onClose: () => void
  onSubmit: () => void
  idPrefix: string
  footerLayout: 'stacked' | 'inline'
}

function FacturarFormBody({
  albaranNumero,
  proveedorLabel,
  fecha,
  docProveedor,
  formaPago,
  errors,
  onFechaChange,
  onDocProveedorChange,
  onFormaPagoChange,
  onClose,
  onSubmit,
  idPrefix,
  footerLayout,
}: FacturarFormBodyProps) {
  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h2 className={styles.title}>Facturar albarán</h2>
          <p className={styles.subtitle}>
            Albarán Nº{albaranNumero} · {proveedorLabel}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={styles.closeBtn}
          aria-label="Cerrar"
          onClick={onClose}
        >
          <X strokeWidth={2} aria-hidden />
        </Button>
      </div>
      <div className={styles.form}>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>Fecha</span>
          <DatePicker
            value={fecha}
            onChange={onFechaChange}
            placeholder="dd/mm/aaaa"
            dateFormat="dd/MM/yyyy"
            size="md"
            surface="filter"
            className={styles.fullWidth}
            errorMessage={errors.fecha}
          />
        </div>

        <div className={styles.field}>
          <Label htmlFor={`${idPrefix}-doc-proveedor`} className={styles.fieldLabel}>
            Documento de proveedor
          </Label>
          <Input
            id={`${idPrefix}-doc-proveedor`}
            value={docProveedor}
            onChange={(e) => onDocProveedorChange(e.target.value)}
            surface="filter"
            className={styles.fullWidth}
            placeholder="Nº factura del proveedor"
            errorMessage={errors.docProveedor}
            autoComplete="off"
          />
        </div>

        <div className={styles.field}>
          <Label htmlFor={`${idPrefix}-forma-pago`} className={styles.fieldLabel}>
            Forma de pago
          </Label>
          <Select value={formaPago} onValueChange={onFormaPagoChange}>
            <SelectTrigger
              id={`${idPrefix}-forma-pago`}
              size="md"
              surface="filter"
              className={styles.fullWidth}
              errorMessage={errors.formaPago}
            >
              <SelectValue placeholder="Forma de pago" />
            </SelectTrigger>
            <SelectContent>
              {FORMA_PAGO_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className={styles.footer}>
        {footerLayout === 'inline' ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="md"
              className={styles.footerSecondary}
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              className={styles.footerPrimary}
              onClick={onSubmit}
            >
              <FileText strokeWidth={2} aria-hidden />
              Facturar
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              variant="primary"
              size="md"
              className={styles.footerPrimary}
              onClick={onSubmit}
            >
              <FileText strokeWidth={2} aria-hidden />
              Facturar
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              className={styles.footerSecondary}
              onClick={onClose}
            >
              Cancelar
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

export function FacturarAlbaranDialog({
  open,
  onOpenChange,
  albaranNumero,
  proveedorLabel,
  defaultValues,
  onConfirm,
}: FacturarAlbaranDialogProps) {
  const [fecha, setFecha] = useState<Date | undefined>(defaultValues.fecha)
  const [docProveedor, setDocProveedor] = useState(defaultValues.docProveedor)
  const [formaPago, setFormaPago] = useState(defaultValues.formaPago)
  const [errors, setErrors] = useState<FieldErrors>({})

  useEffect(() => {
    if (!open) return
    setFecha(defaultValues.fecha)
    setDocProveedor(defaultValues.docProveedor)
    setFormaPago(defaultValues.formaPago)
    setErrors({})
  }, [open, defaultValues])

  const handleClose = () => onOpenChange(false)

  const handleSubmit = () => {
    const values: FacturarAlbaranFormValues = { fecha, docProveedor, formaPago }
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onConfirm(values)
    onOpenChange(false)
  }

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault()
    handleSubmit()
  }

  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY)

  const sharedBodyProps = {
    albaranNumero,
    proveedorLabel,
    fecha,
    docProveedor,
    formaPago,
    errors,
    onFechaChange: setFecha,
    onDocProveedorChange: setDocProveedor,
    onFormaPagoChange: setFormaPago,
    onClose: handleClose,
    onSubmit: handleSubmit,
  }

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent size="sm" className={styles.dialogPanel} aria-describedby={undefined}>
          <form onSubmit={handleFormSubmit}>
            <FacturarFormBody
              {...sharedBodyProps}
              idPrefix="facturar-desktop"
              footerLayout="inline"
            />
          </form>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className={styles.sheetPanel} aria-describedby={undefined}>
        <SheetClose asChild>
          <span hidden aria-hidden />
        </SheetClose>
        <form onSubmit={handleFormSubmit}>
          <FacturarFormBody
            {...sharedBodyProps}
            idPrefix="facturar-mobile"
            footerLayout="stacked"
          />
        </form>
      </SheetContent>
    </Sheet>
  )
}
