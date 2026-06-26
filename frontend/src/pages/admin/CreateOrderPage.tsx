import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Search, User, Fish, Star, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { productApi } from '@/services/product.service';
import { customerApi } from '@/services/customer.service';
import { orderApi, BillPreview } from '@/services/order.service';
import { useCart } from '@/context/CartContext';
import { CartPanel } from '@/components/orders/CartPanel';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { OrderInvoice } from '@/components/orders/OrderInvoice';
import { Customer } from '@/types';
import { formatCurrency, getImageUrl } from '@/utils';
import { ProductWithMeta } from '@/services/product.service';

export default function CreateOrderPage() {
  const navigate = useNavigate();
  const { items, addItem, clearCart } = useCart();

  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [deliveryCharge, setDeliveryCharge] = useState(50);
  const [notes, setNotes] = useState('');
  const [bill, setBill] = useState<BillPreview | null>(null);
  const [billLoading, setBillLoading] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const { data: productsData } = useQuery({
    queryKey: ['products-pos', productSearch],
    queryFn: () => productApi.getAll({ limit: 20, search: productSearch || undefined, status: 'true' }),
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['customers-search', customerSearch],
    queryFn: () => customerApi.search(customerSearch, 8),
    enabled: customerSearch.length >= 2,
  });

  const { data: billingSettings } = useQuery({
    queryKey: ['billing-settings'],
    queryFn: orderApi.getBillingSettings,
  });

  const { data: createdOrder } = useQuery({
    queryKey: ['order', createdOrderId],
    queryFn: () => orderApi.getById(createdOrderId!),
    enabled: !!createdOrderId,
  });

  useEffect(() => {
    if (billingSettings) setDeliveryCharge(billingSettings.deliveryCharge);
  }, [billingSettings]);

  const previewBill = useCallback(async () => {
    if (items.length === 0) {
      setBill(null);
      return;
    }
    setBillLoading(true);
    try {
      const result = await orderApi.previewBill(
        items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        discountAmount,
        deliveryCharge
      );
      setBill(result);
    } catch {
      setBill(null);
    } finally {
      setBillLoading(false);
    }
  }, [items, discountAmount, deliveryCharge]);

  useEffect(() => {
    const timer = setTimeout(previewBill, 300);
    return () => clearTimeout(timer);
  }, [previewBill]);

  const createMutation = useMutation({
    mutationFn: orderApi.create,
    onSuccess: (order) => {
      clearCart();
      setCreatedOrderId(order.id);
      setShowSuccess(true);
    },
  });

  const handleCheckout = () => {
    if (!selectedCustomer) return;
    createMutation.mutate({
      customerId: selectedCustomer.id,
      items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
      discountAmount,
      deliveryCharge,
      notes: notes || undefined,
    });
  };

  const products = productsData?.data ?? [];

  const handleProductClick = (product: ProductWithMeta) => {
    const minQty = product.minimumOrder || 0.5;
    addItem(product, minQty);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Link to="/admin/orders">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">New Order (POS)</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Products */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card !p-4">
            <Input
              placeholder="Search fish..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              leftIcon={<Fish className="w-4 h-4" />}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {products.map((product, i) => (
              <motion.button
                key={product.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.02 }}
                onClick={() => handleProductClick(product)}
                className="glass-card !p-3 text-left hover:ring-2 hover:ring-primary-500 transition-all active:scale-95"
              >
                <img
                  src={getImageUrl(product.image)}
                  alt={product.name}
                  className="w-full aspect-square object-cover rounded-lg mb-2 bg-slate-100"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/fish-icon.svg'; }}
                />
                <p className="text-sm font-medium truncate">{product.name}</p>
                {product.malayalamName && (
                  <p className="text-xs text-slate-400 font-malayalam truncate">{product.malayalamName}</p>
                )}
                <div className="flex items-center justify-between mt-1">
                  <span className="text-sm font-bold text-primary-600">
                    {formatCurrency(product.offerPrice ?? product.pricePerKg)}
                  </span>
                  <span className="text-xs text-slate-400">{product.availableStock} kg</span>
                </div>
                <div className="flex gap-1 mt-1">
                  {product.isPopular && <Star className="w-3 h-3 text-yellow-500" />}
                  {product.isTodaySpecial && <Sparkles className="w-3 h-3 text-green-500" />}
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Cart & Customer */}
        <div className="space-y-4">
          <div className="glass-card !p-4 space-y-3">
            <label className="text-sm font-medium flex items-center gap-2">
              <User className="w-4 h-4" /> Customer *
            </label>
            {selectedCustomer ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-primary-50 dark:bg-primary-950/30">
                <div>
                  <p className="font-medium text-sm">{selectedCustomer.name}</p>
                  <p className="text-xs text-slate-500">{selectedCustomer.phone}</p>
                </div>
                <button onClick={() => setSelectedCustomer(null)} className="text-xs text-red-500">Change</button>
              </div>
            ) : (
              <>
                <Input
                  placeholder="Search customer by name or phone..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  leftIcon={<Search className="w-4 h-4" />}
                />
                {customers.length > 0 && (
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {customers.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => { setSelectedCustomer(c as Customer); setCustomerSearch(''); }}
                        className="w-full text-left p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm"
                      >
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-slate-400">{c.phone}</p>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            <Input
              placeholder="Order notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <CartPanel
            bill={bill}
            billLoading={billLoading}
            discountAmount={discountAmount}
            deliveryCharge={deliveryCharge}
            onDiscountChange={setDiscountAmount}
            onDeliveryChange={setDeliveryCharge}
            onCheckout={handleCheckout}
            checkoutLabel="Generate Invoice"
            isCheckingOut={createMutation.isPending}
            showCheckout={!!selectedCustomer}
          />
        </div>
      </div>

      <Modal isOpen={showSuccess} onClose={() => { setShowSuccess(false); navigate('/admin/orders'); }} title="Order Created!" size="md">
        {createdOrder && (
          <div className="space-y-4">
            <p className="text-center text-green-600 font-medium">
              Order {createdOrder.orderNumber} placed successfully
            </p>
            <OrderInvoice order={createdOrder} settings={billingSettings} />
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => orderApi.downloadInvoice(createdOrder.id)}>
                Download PDF
              </Button>
              <Button className="flex-1" onClick={() => { setShowSuccess(false); navigate('/admin/orders'); }}>
                Done
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
