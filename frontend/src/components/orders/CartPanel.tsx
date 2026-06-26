import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatCurrency, getImageUrl } from '@/utils';
import { BillSummary } from './BillSummary';
import { BillPreview } from '@/services/order.service';
import { Button } from '@/components/ui/Button';

interface CartPanelProps {
  bill: BillPreview | null;
  billLoading?: boolean;
  discountAmount: number;
  deliveryCharge: number;
  onDiscountChange: (v: number) => void;
  onDeliveryChange: (v: number) => void;
  onCheckout?: () => void;
  checkoutLabel?: string;
  isCheckingOut?: boolean;
  editable?: boolean;
  showCheckout?: boolean;
}

export function CartPanel({
  bill,
  billLoading,
  discountAmount,
  deliveryCharge,
  onDiscountChange,
  onDeliveryChange,
  onCheckout,
  checkoutLabel = 'Place Order',
  isCheckingOut,
  editable = true,
  showCheckout = true,
}: CartPanelProps) {
  const { items, updateQuantity, removeItem, clearCart } = useCart();

  const getPrice = (product: { pricePerKg: number; offerPrice?: number | null }) =>
    product.offerPrice ?? product.pricePerKg;

  return (
    <div className="glass-card flex flex-col h-full !p-0 overflow-hidden">
      <div className="p-4 border-b border-slate-200/50 dark:border-slate-700/50 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Cart ({items.length} items)
        </h3>
        {items.length > 0 && (
          <button onClick={clearCart} className="text-xs text-red-500 hover:underline">
            Clear Cart
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[40vh] lg:max-h-none">
        {items.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">Cart is empty</p>
        ) : (
          items.map((item) => (
            <div key={item.product.id} className="flex gap-3 items-start">
              <img
                src={getImageUrl(item.product.image)}
                alt={item.product.name}
                className="w-12 h-12 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                onError={(e) => { (e.target as HTMLImageElement).src = '/fish-icon.svg'; }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.product.name}</p>
                <p className="text-xs text-slate-400">
                  {formatCurrency(getPrice(item.product))}/kg
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity - 0.5)}
                    className="p-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-medium w-12 text-center">{item.quantity} kg</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 0.5)}
                    className="p-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="p-1 rounded text-red-500 hover:bg-red-50 ml-auto"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <p className="text-sm font-medium">
                {formatCurrency(getPrice(item.product) * item.quantity)}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-slate-200/50 dark:border-slate-700/50 space-y-4">
        <BillSummary
          bill={bill}
          isLoading={billLoading}
          discountAmount={discountAmount}
          deliveryCharge={deliveryCharge}
          onDiscountChange={editable ? onDiscountChange : undefined}
          onDeliveryChange={editable ? onDeliveryChange : undefined}
          editable={editable}
        />
        {showCheckout && items.length > 0 && onCheckout && (
          <Button className="w-full" size="lg" onClick={onCheckout} isLoading={isCheckingOut}>
            {checkoutLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
