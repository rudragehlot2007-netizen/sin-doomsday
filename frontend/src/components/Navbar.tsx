'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldAlert, Ticket, Sparkles, LogOut, LayoutDashboard, LogIn } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navLinks = [
    { href: '/', label: 'Citadel' },
    { href: '/events', label: 'Arenas' },
    { href: '/schedule', label: 'Schedule' },
    { href: '/prizes', label: 'Prizes' },
    { href: '/exhibitors', label: 'Comic-Con' },
    { href: '/dashboard', label: 'My Passes' },
  ];

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-500/20 bg-[#050a08]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] group-hover:bg-emerald-500/20 transition">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-black tracking-widest text-emerald-400">
              SINVERSE
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.25em] text-emerald-200/70">
              DOOMSDAY
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition ${
                  active
                    ? 'text-emerald-400'
                    : 'text-zinc-300 hover:text-emerald-300'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 text-sm font-medium transition ${
                pathname === '/admin'
                  ? 'text-emerald-400'
                  : 'text-amber-300/90 hover:text-amber-200'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Command
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/register-event"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-zinc-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] hover:bg-emerald-400 transition"
          >
            <Ticket className="h-3.5 w-3.5" />
            Get Pass
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden lg:inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-950/60 px-3 py-1 text-xs text-emerald-300">
                <Sparkles className="h-3 w-3" />
                {user.fullName.split(' ')[0]}
              </span>
              <button
                onClick={logout}
                title="Logout"
                className="rounded-lg border border-zinc-800 bg-zinc-900/80 p-2 text-zinc-400 hover:border-emerald-500/40 hover:text-emerald-300 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
