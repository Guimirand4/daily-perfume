import { Sparkles, Heart } from 'lucide-react'

export function Footer() {
  return (
    <footer className="w-full border-t border-border/60 bg-background/50 py-8 transition-colors mt-12">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2 font-serif text-sm">
          <Sparkles className="h-4 w-4 text-gold-500" />
          <span className="font-semibold text-foreground">Daily Perfume</span>
          <span>— Sua fragrância em harmonia com o clima</span>
        </div>

        <div className="flex items-center gap-1">
          <span>Criado com sofisticação</span>
          <Heart className="h-3 w-3 text-gold-500 fill-gold-500" />
          <span>para amantes da perfumaria</span>
        </div>
      </div>
    </footer>
  )
}
