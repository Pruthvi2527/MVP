import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Calendar,
  UserCircle,
  ClipboardList,
  LogOut,
  Menu,
  X,
  Heart,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/providers/AuthProvider'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/utils/cn'
import type { UserRole } from '@/types'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  roles: UserRole[]
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'doctor', 'patient'] },
  { label: 'Doctors', href: '/doctors', icon: Stethoscope, roles: ['admin', 'patient'] },
  { label: 'My Availability', href: '/availability', icon: Calendar, roles: ['doctor'] },
  { label: 'Book Appointment', href: '/appointments/book', icon: Calendar, roles: ['patient'] },
  { label: 'Appointments', href: '/appointments', icon: ClipboardList, roles: ['admin', 'doctor', 'patient'] },
  { label: 'My Profile', href: '/profile', icon: UserCircle, roles: ['patient'] },
  { label: 'Manage Doctors', href: '/admin/doctors', icon: Stethoscope, roles: ['admin'] },
  { label: 'Manage Patients', href: '/admin/patients', icon: Users, roles: ['admin'] },
]

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const filteredNav = navItems.filter((item) => user && item.roles.includes(user.role))
  const initials = user?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const NavLinks = () => (
    <>
      {filteredNav.map((item) => {
        const Icon = item.icon
        const active = location.pathname === item.href || location.pathname.startsWith(item.href + '/')
        return (
          <Link
            key={item.href}
            to={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        )
      })}
    </>
  )

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            <span className="font-semibold">MindCare Clinic</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
        {mobileOpen && (
          <nav className="border-t border-border p-4 space-y-1">
            <NavLinks />
          </nav>
        )}
      </header>

      <div className="flex">
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border bg-card">
          <div className="flex h-16 items-center gap-2 border-b border-border px-6">
            <Heart className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">MindCare Clinic</span>
          </div>
          <nav className="flex-1 space-y-1 p-4">
            <NavLinks />
          </nav>
          <div className="border-t border-border p-4">
            <div className="flex items-center gap-3 mb-3">
              <Avatar>
                <AvatarImage src={user?.avatar_url ?? undefined} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{user?.full_name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </aside>

        <main className="flex-1 lg:pl-64">
          <div className="hidden lg:flex h-16 items-center justify-end border-b border-border bg-card px-8">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={user?.avatar_url ?? undefined} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{user?.full_name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={signOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 md:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
