'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Building2,
  UserPlus,
  Clock,
  CalendarClock,
  CalendarOff,
  DollarSign,
  FileText,
  Award,
  FolderLock,
  ShieldAlert,
  UserMinus,
  Sparkles,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth, UserRole } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['EMPLOYEE', 'MANAGER', 'HR_OFFICER', 'PAYROLL_SPECIALIST', 'ADMIN'] },
  { label: 'Directory', href: '/employees', icon: Users, roles: ['EMPLOYEE', 'MANAGER', 'HR_OFFICER', 'PAYROLL_SPECIALIST', 'ADMIN'] },
  { label: 'Organization', href: '/organization', icon: Building2, roles: ['EMPLOYEE', 'MANAGER', 'HR_OFFICER', 'ADMIN'] },
  { label: 'Onboarding', href: '/onboarding', icon: UserPlus, roles: ['HR_OFFICER', 'ADMIN'] },
  { label: 'Attendance', href: '/attendance', icon: Clock, roles: ['EMPLOYEE', 'MANAGER', 'HR_OFFICER', 'ADMIN'] },
  { label: 'Shifts', href: '/shifts', icon: CalendarClock, roles: ['EMPLOYEE', 'MANAGER', 'HR_OFFICER', 'ADMIN'] },
  { label: 'Leave', href: '/leave', icon: CalendarOff, roles: ['EMPLOYEE', 'MANAGER', 'HR_OFFICER', 'ADMIN'] },
  { label: 'Payroll', href: '/payroll', icon: DollarSign, roles: ['PAYROLL_SPECIALIST', 'ADMIN'] },
  { label: 'Payslips', href: '/payslips', icon: FileText, roles: ['EMPLOYEE', 'MANAGER', 'HR_OFFICER', 'PAYROLL_SPECIALIST', 'ADMIN'] },
  { label: 'Performance', href: '/performance', icon: Award, roles: ['EMPLOYEE', 'MANAGER', 'HR_OFFICER', 'ADMIN'] },
  { label: 'Documents', href: '/documents', icon: FolderLock, roles: ['EMPLOYEE', 'HR_OFFICER', 'ADMIN'] },
  { label: 'Offboarding', href: '/offboarding', icon: UserMinus, roles: ['HR_OFFICER', 'ADMIN'] },
  { label: 'Audit Logs', href: '/audit-logs', icon: ShieldAlert, roles: ['ADMIN'] },
  { label: 'AI Assistant', href: '/assistant', icon: Sparkles, roles: ['EMPLOYEE', 'MANAGER', 'HR_OFFICER', 'PAYROLL_SPECIALIST', 'ADMIN'] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = user
    ? NAV_ITEMS.filter((item) => item.roles.includes(user.role))
    : NAV_ITEMS.slice(0, 1);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 text-slate-200 transition-transform lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-navy-800 px-6">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-bold text-white">
              P
            </div>
            <span className="text-lg font-bold tracking-tight text-white">PeopleCore</span>
          </Link>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {user && (
          <div className="border-t border-navy-800 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="truncate">
                <p className="truncate text-sm font-medium text-white">
                  {user.firstName ? `${user.firstName} ${user.lastName}` : user.email}
                </p>
                <Badge variant="info" className="mt-1 bg-navy-800 text-brand-100 border-navy-700">
                  {user.role.replace('_', ' ')}
                </Badge>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-navy-800 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-8">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="text-sm text-slate-500">
            Enterprise HRMS &amp; Workforce Platform
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <span className="text-sm font-medium text-navy-900">{user.email}</span>
            ) : (
              <Link href="/login" className="text-sm font-medium text-brand-600 hover:underline">
                Sign in
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
