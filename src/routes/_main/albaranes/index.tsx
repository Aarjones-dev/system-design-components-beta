import { createFileRoute } from '@tanstack/react-router'
import { ListadoAlbaranesCompraOrganism } from '@/components/albaranes/ListadoAlbaranesCompraOrganism'

export const Route = createFileRoute('/_main/albaranes/')({
  component: AlbaranesListadoPage,
})

function AlbaranesListadoPage() {
  return <ListadoAlbaranesCompraOrganism />
}
