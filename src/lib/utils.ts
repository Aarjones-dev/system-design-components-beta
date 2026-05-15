import { clsx, type ClassValue } from 'clsx'

/** Combina clases CSS module en la app (sin tailwind-merge). */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
