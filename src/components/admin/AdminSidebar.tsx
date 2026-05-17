'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, UtensilsCrossed, LayoutGrid, Bike, Clock, BarChart2, LogOut, Settings, ListOrdered } from 'lucide-react';
import { signOut } from '@/lib/actions/auth';
import { cn } from '@/components/ui/Button';

interface AdminSidebarProps {
  userEmail: string;
}

const navItems = [
  { label: 'Live Orders', href: '/admin', icon: ShoppingBag },
  { label: 'All Orders', href: '/admin/orders', icon: ListOrdered },
  { label: 'Products', href: '/admin/products', icon: UtensilsCrossed },
  { label: 'Categories', href: '/admin/categories', icon: LayoutGrid },
  { label: 'Deliveries', href: '/admin/deliveries', icon: Bike },
  { label: 'Shifts', href: '/admin/shifts', icon: Clock },
  { label: 'Reports', href: '/admin/reports', icon: BarChart2 },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminSidebar({ userEmail }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-center border-b border-stone-200 p-6">
        <Link href="/admin">
          <h1 className="font-heading text-3xl font-bold text-brand-primary">SPACCA</h1>
          <span className="text-xs font-medium tracking-widest text-stone-500 uppercase block text-center mt-1">Admin</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-secondary text-white'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              )}
            >
              <Icon className={cn('h-5 w-5', isActive ? 'text-white' : 'text-stone-400')} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-stone-200 p-4">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-primary text-white font-bold">
            {userEmail[0].toUpperCase()}
          </div>
          <div className="flex-1 truncate text-sm font-medium text-stone-900">
            {userEmail}
          </div>
        </div>
        <form action={signOut} className="mt-2">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-5 w-5 text-red-500" />
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );
}
