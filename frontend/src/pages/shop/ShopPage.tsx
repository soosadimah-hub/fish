import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Fish, Star, Sparkles, Search } from 'lucide-react';
import { productApi, categoryApi, ProductWithMeta } from '@/services/product.service';
import { useCart } from '@/context/CartContext';
import { Input } from '@/components/ui/Input';
import { cn, formatCurrency, getImageUrl } from '@/utils';
import { Link } from 'react-router-dom';

export default function ShopPage() {
  const { addItem, getQuantity, itemCount } = useCart();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories-shop'],
    queryFn: () => categoryApi.getAll(false),
  });

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products-shop', search, categoryFilter],
    queryFn: () =>
      productApi.getAll({
        limit: 24,
        search: search || undefined,
        categoryId: categoryFilter || undefined,
        status: 'true',
        isPopular: 'all',
      }),
  });

  const products = productsData?.data ?? [];

  const handleClick = (product: ProductWithMeta) => {
    addItem(product, product.minimumOrder || 0.5);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Fresh Fish Today</h1>
        <p className="text-slate-500 font-malayalam">ഇന്നത്തെ പുതിയ മീൻ</p>
      </div>

      <Input
        placeholder="Search fish..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="w-4 h-4" />}
      />

      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setCategoryFilter('')}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
            !categoryFilter ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
          )}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategoryFilter(cat.id)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
              categoryFilter === cat.id ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-card animate-pulse h-48" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product, i) => {
            const qty = getQuantity(product.id);
            return (
              <motion.button
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => handleClick(product)}
                className={cn(
                  'glass-card !p-3 text-left relative transition-all active:scale-95',
                  qty > 0 && 'ring-2 ring-primary-500'
                )}
              >
                {qty > 0 && (
                  <span className="absolute top-2 right-2 w-6 h-6 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center font-bold z-10">
                    {qty}
                  </span>
                )}
                <img
                  src={getImageUrl(product.image)}
                  alt={product.name}
                  className="w-full aspect-square object-cover rounded-xl mb-2 bg-slate-100"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/fish-icon.svg'; }}
                />
                <p className="font-medium text-sm">{product.name}</p>
                {product.malayalamName && (
                  <p className="text-xs text-slate-400 font-malayalam">{product.malayalamName}</p>
                )}
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-primary-600">
                    {formatCurrency(product.offerPrice ?? product.pricePerKg)}
                    <span className="text-xs font-normal text-slate-400">/kg</span>
                  </span>
                  <div className="flex gap-0.5">
                    {product.isPopular && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
                    {product.isTodaySpecial && <Sparkles className="w-3 h-3 text-green-500" />}
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-1">{product.availableStock} kg available</p>
              </motion.button>
            );
          })}
        </div>
      )}

      {itemCount > 0 && (
        <Link
          to="/shop/cart"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-primary-600 text-white px-6 py-3 rounded-full shadow-xl font-medium flex items-center gap-2 hover:bg-primary-700 transition-colors"
        >
          <Fish className="w-5 h-5" />
          View Cart ({itemCount.toFixed(1)} kg)
        </Link>
      )}
    </div>
  );
}
