import { useEffect, useState, type FormEvent } from 'react'
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  Input,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
} from '@deipe/ui-react'
import { Plus, Save, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'
import fichaStyles from './FichaAlbaranCompraOrganism.module.css'
import styles from './GastoFormDialog.module.css'

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)'

export type GastoFormValues = {
  descripcion: string
  importe: string
}

type FieldErrors = Partial<Record<keyof GastoFormValues, string>>

export type GastoFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'create' | 'edit'
  gastoCodigo?: string
  gastoDescripcion?: string
  defaultValues?: GastoFormValues
  onSave: (values: GastoFormValues) => void
}

function parsePrecioField(value: string) {
  return value.replace(/€/g, '').trim()
}

function validate(values: GastoFormValues): FieldErrors {
  const errors: FieldErrors = {}
  if (!values.descripcion.trim()) errors.descripcion = 'La descripción es obligatoria'
  if (!parsePrecioField(values.importe)) errors.importe = 'El importe es obligatorio'
  return errors
}

type GastoFormBodyProps = {
  mode: 'create' | 'edit'
  gastoCodigo?: string
  gastoDescripcion?: string
  descripcion: string
  importe: string
  errors: FieldErrors
  onDescripcionChange: (value: string) => void
  onImporteChange: (value: string) => void
  onClose: () => void
  onSubmit: () => void
  idPrefix: string
  variant: 'desktop' | 'mobile'
}

function GastoFormBody({
  mode,
  gastoCodigo,
  gastoDescripcion,
  descripcion,
  importe,
  errors,
  onDescripcionChange,
  onImporteChange,
  onClose,
  onSubmit,
  idPrefix,
  variant,
}: GastoFormBodyProps) {
  const isCreate = mode === 'create'
  const title = isCreate ? 'Nuevo gasto' : 'Editar gasto'
  const saveLabel = isCreate ? 'Añadir gasto' : 'Guardar cambios'
  const SaveIcon = isCreate ? Plus : Save

  if (variant === 'desktop') {
    return (
      <>
        <div className={fichaStyles.articleEditDialogHeader}>
          <div className={fichaStyles.articleEditDialogHeaderText}>
            <h2 className={fichaStyles.articleEditDialogTitle}>{title}</h2>
            {!isCreate && gastoCodigo ? (
              <p className={fichaStyles.articleEditDialogSubtitle}>
                {gastoCodigo} · {gastoDescripcion}
              </p>
            ) : null}
          </div>
          <DialogClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={fichaStyles.articleEditDialogClose}
              aria-label="Cerrar"
            >
              <X className={fichaStyles.iconSm} strokeWidth={2} aria-hidden />
            </Button>
          </DialogClose>
        </div>

        <div className={fichaStyles.articleEditDialogGrid}>
          <div className={cn(fichaStyles.articleEditDialogField, fichaStyles.articleEditDialogFieldFull)}>
            <Label htmlFor={`${idPrefix}-desc`} className={fichaStyles.articleEditDialogLabel}>
              Descripción
            </Label>
            <Input
              id={`${idPrefix}-desc`}
              value={descripcion}
              onChange={(e) => onDescripcionChange(e.target.value)}
              surface="filter"
              className={fichaStyles.fullWidth}
              errorMessage={errors.descripcion}
            />
          </div>
          <div className={fichaStyles.articleEditDialogField}>
            <Label htmlFor={`${idPrefix}-importe`} className={fichaStyles.articleEditDialogLabel}>
              Importe
            </Label>
            <Input
              id={`${idPrefix}-importe`}
              value={importe}
              onChange={(e) => onImporteChange(e.target.value)}
              surface="filter"
              className={fichaStyles.fullWidth}
              errorMessage={errors.importe}
            />
          </div>
        </div>

        <div className={fichaStyles.articleEditDialogFooter}>
          <Button
            type="button"
            variant="primary"
            size="md"
            className={fichaStyles.articleEditDialogSave}
            onClick={onSubmit}
          >
            <SaveIcon className={fichaStyles.iconSm} />
            {saveLabel}
          </Button>
        </div>
      </>
    )
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h2 className={styles.title}>{title}</h2>
          {!isCreate && gastoCodigo ? (
            <p className={styles.subtitle}>
              {gastoCodigo} · {gastoDescripcion}
            </p>
          ) : null}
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
          <Label htmlFor={`${idPrefix}-desc`} className={styles.fieldLabel}>
            Descripción
          </Label>
          <Input
            id={`${idPrefix}-desc`}
            value={descripcion}
            onChange={(e) => onDescripcionChange(e.target.value)}
            surface="filter"
            className={styles.fullWidth}
            placeholder="Ej. Portes, seguro…"
            errorMessage={errors.descripcion}
            autoComplete="off"
          />
        </div>
        <div className={styles.field}>
          <Label htmlFor={`${idPrefix}-importe`} className={styles.fieldLabel}>
            Importe
          </Label>
          <Input
            id={`${idPrefix}-importe`}
            value={importe}
            onChange={(e) => onImporteChange(e.target.value)}
            surface="filter"
            className={styles.fullWidth}
            placeholder="0,00"
            errorMessage={errors.importe}
            inputMode="decimal"
            autoComplete="off"
          />
        </div>
      </div>

      <div className={styles.footer}>
        <Button
          type="button"
          variant="primary"
          size="md"
          className={styles.footerPrimary}
          onClick={onSubmit}
        >
          <SaveIcon strokeWidth={2} aria-hidden />
          {saveLabel}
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
      </div>
    </div>
  )
}

export function GastoFormDialog({
  open,
  onOpenChange,
  mode,
  gastoCodigo,
  gastoDescripcion,
  defaultValues,
  onSave,
}: GastoFormDialogProps) {
  const [descripcion, setDescripcion] = useState('')
  const [importe, setImporte] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY)

  useEffect(() => {
    if (!open) return
    setDescripcion(defaultValues?.descripcion ?? '')
    setImporte(defaultValues?.importe ?? '')
    setErrors({})
  }, [open, defaultValues])

  const handleClose = () => onOpenChange(false)

  const handleSubmit = () => {
    const values: GastoFormValues = { descripcion, importe }
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSave(values)
    onOpenChange(false)
  }

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault()
    handleSubmit()
  }

  const sharedBodyProps = {
    mode,
    gastoCodigo,
    gastoDescripcion,
    descripcion,
    importe,
    errors,
    onDescripcionChange: setDescripcion,
    onImporteChange: setImporte,
    onClose: handleClose,
    onSubmit: handleSubmit,
  }

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent size="sm" className={fichaStyles.articleEditDialog} aria-describedby={undefined}>
          <form onSubmit={handleFormSubmit}>
            <GastoFormBody {...sharedBodyProps} idPrefix="gasto-desktop" variant="desktop" />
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
          <GastoFormBody {...sharedBodyProps} idPrefix="gasto-mobile" variant="mobile" />
        </form>
      </SheetContent>
    </Sheet>
  )
}
