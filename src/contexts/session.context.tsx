import { createContext, useContext, useState, type ReactNode } from 'react'

interface SessionUser {
  id: string
  name: string
  email: string
}

interface SessionConfig {
  [key: string]: unknown
}

interface Session {
  user: SessionUser | null
  lang: string
  config: SessionConfig
}

interface AppSessionContextValue extends Session {
  setUser: (user: SessionUser | null) => void
  setLang: (lang: string) => void
}

const AppSessionContext = createContext<AppSessionContextValue | null>(null)

export function AppSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [lang, setLang] = useState('es')
  const config: SessionConfig = {}

  return (
    <AppSessionContext.Provider value={{ user, lang, config, setUser, setLang }}>
      {children}
    </AppSessionContext.Provider>
  )
}

export function useSession(): AppSessionContextValue {
  const ctx = useContext(AppSessionContext)
  if (!ctx) throw new Error('useSession must be used inside AppSessionProvider')
  return ctx
}
