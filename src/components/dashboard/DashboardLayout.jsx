import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'

function navClass(active, mobile = false) {
  if (mobile) {
    return `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
      active
        ? 'bg-accent/10 text-accent font-semibold'
        : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
    }`
  }
  return `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
    active
      ? 'bg-white/15 text-white font-semibold shadow-sm'
      : 'text-slate-300 hover:bg-white/5 hover:text-white'
  }`
}

function NavItem({ item, className, onClick }) {
  const Icon = item.icon
  const content = (
    <>
      {Icon && <Icon className="h-4 w-4 shrink-0 opacity-80" />}
      <span className="truncate">{item.label}</span>
      {item.badge && (
        <span className="ml-auto rounded-full bg-accent px-1.5 py-0.2 text-[10px] font-bold text-white">
          {item.badge}
        </span>
      )}
    </>
  )

  const key = item.to || item.href || item.label
  if (item.to) {
    return (
      <Link key={key} to={item.to} className={className} onClick={onClick}>
        {content}
      </Link>
    )
  }
  return (
    <a key={key} href={item.href} className={className} onClick={onClick}>
      {content}
    </a>
  )
}

export default function DashboardLayout({
  roleLabel,
  navItems = [],
  children,
}) {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-svh bg-slate-50">
      <div className="flex min-h-svh">
        <aside className="hidden w-64 shrink-0 border-r border-navy-800 bg-navy-900 text-white lg:flex lg:flex-col">
          <div className="border-b border-white/10 px-5 py-5">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-sm font-extrabold">
                SB
              </span>
              <span className="text-sm font-semibold leading-tight">
                SkillBridge
              </span>
            </Link>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {roleLabel}
            </p>
          </div>
          <nav className="flex flex-1 flex-col gap-1.5 p-3">
            {navItems.map((item) => {
              const isActive = item.active ?? (item.to ? location.pathname === item.to : false)
              return (
                <NavItem
                  key={item.to || item.href || item.label}
                  item={item}
                  active={isActive}
                  className={navClass(isActive)}
                />
              )
            })}
          </nav>
          <div className="border-t border-white/10 p-4">
            <Link
              to="/#roles"
              className="block rounded-xl bg-white/5 px-3 py-2.5 text-center text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              Switch role
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="rounded-lg p-2 text-navy-900 lg:hidden"
                  onClick={() => setOpen((value) => !value)}
                  aria-label={open ? 'Close menu' : 'Open menu'}
                >
                  {open ? <X size={20} /> : <Menu size={20} />}
                </button>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                    Academia–Industry SkillBridge
                  </p>
                  <p className="text-sm font-semibold text-navy-900">{roleLabel} workspace</p>
                </div>
              </div>
              <Link
                to="/"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
              >
                Home
              </Link>
            </div>
            {open && (
              <nav className="border-t border-slate-200 px-4 py-3 lg:hidden">
                <div className="flex flex-col gap-1">
                  {navItems.map((item) => {
                    const isActive = item.active ?? (item.to ? location.pathname === item.to : false)
                    return (
                      <NavItem
                        key={item.to || item.href || item.label}
                        item={item}
                        active={isActive}
                        className={navClass(isActive, true)}
                        onClick={() => setOpen(false)}
                      />
                    )
                  })}
                </div>
                <Link
                  to="/#roles"
                  className="mt-3 block rounded-xl bg-accent/10 px-3 py-2 text-center text-sm font-semibold text-accent"
                  onClick={() => setOpen(false)}
                >
                  Switch role
                </Link>
              </nav>
            )}
          </header>
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  )
}
