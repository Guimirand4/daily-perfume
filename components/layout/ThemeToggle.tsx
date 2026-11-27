'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="w-9 h-9" />
  }

  const isDark = resolvedTheme === 'dark'

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative text-gold-500 hover:text-gold-400 hover:bg-gold-500/10 rounded-full h-9 w-9"
      aria-label="Alternar tema claro e escuro"
    >
      {isDark ? (
        <Sun className="h-4 w-4 transition-transform duration-300 rotate-0 text-gold-400" />
      ) : (
        <Moon className="h-4 w-4 transition-transform duration-300 rotate-0 text-gold-600" />
      )}
    </Button>
  )
}
