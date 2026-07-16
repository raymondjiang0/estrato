import type { ReactNode } from 'react'

export function Panel({ title, sub, children, dark = false, className = '' }: { title?: string; sub?: string; children: ReactNode; dark?: boolean; className?: string }) {
  const base = dark ? 'bg-graphite text-[#EDECE6] border-graphite-line' : 'bg-raised text-ink border-hairline'
  return (
    <section className={`${base} border rounded-[10px] p-5 mb-5 ${className}`}>
      {title && <h3 className="font-display font-medium text-[15px] m-0">{title}</h3>}
      {sub && <p className={`text-xs ${dark ? 'text-[#8D9198]' : 'text-ink-soft'} mt-1 mb-4`}>{sub}</p>}
      {children}
    </section>
  )
}
