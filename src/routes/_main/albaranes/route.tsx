import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_main/albaranes')({
  component: AlbaranesLayout,
})

function AlbaranesLayout() {
  return <Outlet />
}
