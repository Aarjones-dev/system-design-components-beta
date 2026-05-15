import { createFileRoute } from '@tanstack/react-router'
import { FichaAlbaranCompraOrganism } from '@/components/albaranes/FichaAlbaranCompraOrganism'

export const Route = createFileRoute('/_main/albaranes/$albaranId')({
  component: AlbaranDetallePage,
})

function AlbaranDetallePage() {
  return <FichaAlbaranCompraOrganism />
}
