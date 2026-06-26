import { Link, Outlet } from 'react-router-dom';
import { Fish, Home, Package, User } from 'lucide-react';
import { cn } from '@/utils';

const bottomNav = [
  { path: '/delivery', icon: Home, label: 'Home' },
  { path: '/delivery/orders', icon: Package, label: 'Orders' },
  { path: '/delivery/profile', icon: User, label: 'Profile' },
];

export default function DeliveryLayout() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <header className="glass border-b border-slate-200/50 dark:border-slate-700/50 px-4 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-ocean-500 flex items-center justify-center text-white">
          <Fish className="w-4 h-4" />
        </div>
        <div>
          <h1 className="font-bold text-sm">Delivery App</h1>
          <p className="text-xs text-slate-500">Kerala Fish Delivery</p>
        </div>
      </header>

      <main className="flex-1 p-4 overflow-auto pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-slate-200/50 dark:border-slate-700/50 px-4 py-2 flex justify-around">
        {bottomNav.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              'flex flex-col items-center gap-1 p-2 rounded-xl text-slate-500 hover:text-primary-500 transition-colors'
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-xs">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
