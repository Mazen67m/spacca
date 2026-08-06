'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag, UtensilsCrossed, LayoutGrid, Bike,
  Clock, BarChart2, LogOut, Settings, ListOrdered, PlusSquare,
} from 'lucide-react';
import { signOut } from '@/lib/actions/auth';
import { cn } from '@/components/ui/Button';

interface AdminSidebarProps {
  userEmail: string;
}

const navItems = [
  { label: 'Live Orders',  href: '/admin',              icon: ShoppingBag   },
  { label: 'All Orders',   href: '/admin/orders',       icon: ListOrdered   },
  { label: 'Products',     href: '/admin/products',     icon: UtensilsCrossed },
  { label: 'Categories',   href: '/admin/categories',   icon: LayoutGrid    },
  { label: 'Add-ons',      href: '/admin/addons',       icon: PlusSquare    },
  { label: 'Deliveries',   href: '/admin/deliveries',   icon: Bike          },
  { label: 'Shifts',       href: '/admin/shifts',       icon: Clock         },
  { label: 'Reports',      href: '/admin/reports',      icon: BarChart2     },
  { label: 'Settings',     href: '/admin/settings',     icon: Settings      },
];

export function AdminSidebar({ userEmail }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col border-r" style={{ background: '#FFFFFF', borderColor: 'rgba(49,27,146,0.12)' }}>
      {/* Logo */}
      <div
        className="flex flex-col items-center justify-center px-6 py-6"
        style={{ borderBottom: '1px solid rgba(49,27,146,0.12)' }}
      >
        <Link href="/admin" className="text-center">
          <span
            style={{
              fontFamily: 'Fredoka One, sans-serif',
              fontSize: 20,
              fontWeight: 400,
              letterSpacing: 2,
              color: '#311B92',
              display: 'block',
              lineHeight: 1,
            }}
          >
            ON PUBLIC
          </span>
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 2,
              color: '#E53935',
              display: 'block',
              marginTop: 4,
              textTransform: 'uppercase',
            }}
          >
            Admin Panel
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all duration-200',
              )}
              style={
                isActive
                  ? {
                      background: 'rgba(49,27,146,0.1)',
                      borderLeft: '3px solid #311B92',
                      color: '#311B92',
                      paddingLeft: 10,
                    }
                  : {
                      color: 'rgba(26,35,126,0.65)',
                      borderLeft: '3px solid transparent',
                      paddingLeft: 10,
                    }
              }
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(49,27,146,0.05)';
                  (e.currentTarget as HTMLAnchorElement).style.color = '#1A237E';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
                  (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(26,35,126,0.65)';
                }
              }}
            >
              <Icon
                className="h-4 w-4 flex-shrink-0"
                style={{ color: isActive ? '#311B92' : 'rgba(26,35,126,0.5)' }}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div
        className="p-4"
        style={{ borderTop: '1px solid rgba(49,27,146,0.12)' }}
      >
        <div className="flex items-center gap-3 px-2 py-2">
          <div
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full font-bold text-white text-sm"
            style={{
              background: '#311B92',
              boxShadow: '0 2px 8px rgba(49,27,146,0.2)',
            }}
          >
            {userEmail[0].toUpperCase()}
          </div>
          <div className="flex-1 truncate text-xs font-semibold" style={{ color: '#1A237E' }}>
            {userEmail}
          </div>
        </div>

        {/* Storefront link */}
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold transition-all mt-1"
          style={{ color: 'rgba(26,35,126,0.7)' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.color = '#311B92';
            (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(49,27,146,0.05)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(26,35,126,0.7)';
            (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
          }}
        >
          🪐 View Storefront
        </Link>

        <form action={signOut} className="mt-1">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-all"
            style={{ color: '#E53935' }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(229,57,53,0.08)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            }}
          >
            <LogOut className="h-4 w-4 text-[#E53935]" />
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );
}

