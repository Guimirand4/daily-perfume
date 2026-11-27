'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ThemeToggle } from './ThemeToggle'
import { Sparkles, Compass, Library, LogIn, LogOut, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'

export function Navbar() {
  const pathname = usePathname()
  const { user, carregando: carregandoAuth, logout } = useAuth()

  const links = [
    { href: '/', label: 'Hoje & Clima', icon: Compass },
    { href: '/colecao', label: 'Minha Coleção', icon: Library },
  ]

  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture
  const nomeUsuario = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0]

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/80 backdrop-blur-xl transition-colors">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-gold-gradient p-[1px] shadow-sm shadow-gold-500/30 group-hover:scale-105 transition-transform">
            <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-background">
              <Sparkles className="h-4 w-4 text-gold-500" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-lg font-bold tracking-tight bg-gold-gradient bg-clip-text text-transparent">
              Daily Perfume
            </span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground -mt-1 font-sans">
              Haute Parfumerie
            </span>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map((link) => {
            const Icon = link.icon
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-gold-500/15 text-gold-600 dark:text-gold-400 font-semibold border border-gold-500/30'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )}
              >
                <Icon className={cn('h-4 w-4', isActive ? 'text-gold-500' : '')} />
                <span className="hidden sm:inline">{link.label}</span>
                <span className="sm:hidden">{link.label.split(' ')[0]}</span>
              </Link>
            )
          })}
        </nav>

        {/* Auth & Theme Toggle */}
        <div className="flex items-center gap-2">
          {!carregandoAuth && (
            user ? (
              <div className="flex items-center gap-2 pl-1 sm:pl-2 border-l border-border/60">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={nomeUsuario || 'Avatar'}
                    className="h-8 w-8 rounded-full border border-gold-500/40 object-cover shadow-sm"
                    title={nomeUsuario}
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-gold-500/20 text-gold-500 flex items-center justify-center border border-gold-500/30">
                    <User className="h-4 w-4" />
                  </div>
                )}

                <div className="hidden md:flex flex-col text-left">
                  <span className="text-xs font-semibold text-foreground truncate max-w-[110px]">
                    {nomeUsuario}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate max-w-[110px]">
                    Sincronizado
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                  title="Sair da conta"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 border-gold-500/40 text-gold-600 dark:text-gold-400 hover:border-gold-500">
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Entrar</span>
                </Button>
              </Link>
            )
          )}

          <ThemeToggle />
        </div>

      </div>
    </header>
  )
}
