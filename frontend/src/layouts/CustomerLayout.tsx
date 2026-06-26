import { Link, Outlet } from 'react-router-dom';
import { Fish, ShoppingCart, Search, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function CustomerLayout() {
  const { itemCount } = useCart();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 glass border-b border-slate-200/50 dark:border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/shop" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-ocean-500 flex items-center justify-center text-white">
              <Fish className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-900 dark:text-white">Kerala Fish</span>
          </Link>

          <div className="flex items-center gap-3">
            <button className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              <Search className="w-5 h-5" />
            </button>
            <Link to="/shop/cart" className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">
                  {itemCount > 9 ? '9+' : itemCount.toFixed(1)}
                </span>
              )}
            </Link>
            <Link to="/shop/profile" className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              <User className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
