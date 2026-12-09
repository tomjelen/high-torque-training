import { Link, useLocation } from 'react-router-dom'

const TABS: { path: string; label: string }[] = [
  { path: '/', label: 'Plan' },
  { path: '/library', label: 'Library' },
  { path: '/rationale', label: 'Rationale' },
  { path: '/about', label: 'About' },
]

export type PlanStatus = { next: string } | { done: true }

interface Props {
  // Where the rider is in the plan; null before the first ride. Wide screens only.
  status: PlanStatus | null
}

// One bar of tabs with a blue underline on the page you're on.
export default function Header({ status }: Props) {
  const { pathname } = useLocation()
  const current = pathname.replace(/\/$/, '') || '/'

  return (
    <header className="sticky top-0 z-20 border-b border-neutral-300 bg-neutral-100/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8 flex items-stretch gap-3 sm:gap-8">
        <Link to="/" className="flex items-center gap-2 no-underline text-neutral-900 flex-shrink-0" aria-label="High Torque Training: the plan">
          <img src="/favicon-small.svg" alt="" width="22" height="22" className="rounded-[3px]" />
          <span className="hidden sm:inline font-semibold text-[15px] tracking-tight">High Torque</span>
        </Link>
        <nav aria-label="Pages" className="flex items-stretch min-w-0 overflow-x-auto">
          {TABS.map((t) => {
            const active = t.path === current
            return (
              <Link
                key={t.path}
                to={t.path}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center px-2.5 sm:px-4 h-12 text-sm no-underline border-b-2 whitespace-nowrap ${
                  active
                    ? 'border-accent text-accent font-medium'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-400'
                }`}
              >
                {t.label}
              </Link>
            )
          })}
        </nav>
        {status &&
          ('done' in status ? (
            <span className="hidden md:flex items-center ml-auto text-sm text-neutral-600 whitespace-nowrap">Plan done ✓</span>
          ) : (
            <Link to="/#next" className="hidden md:flex items-center ml-auto text-sm text-neutral-600 no-underline whitespace-nowrap">
              Next:&nbsp;<span className="text-accent hover:underline">{status.next}</span>
            </Link>
          ))}
      </div>
    </header>
  )
}
