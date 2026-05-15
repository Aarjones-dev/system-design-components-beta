import { createFileRoute, Outlet } from '@tanstack/react-router'
import { AppSessionProvider } from '@/contexts/session.context'
import styles from './_main.module.css'

export const Route = createFileRoute('/_main')({
  component: MainLayout,
})

function MainLayout() {
  return (
    <AppSessionProvider>
      <div className={styles.shell}>
        <header className={styles.header}>
          <span className={styles.headerTitle}>System Design</span>
        </header>
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </AppSessionProvider>
  )
}
