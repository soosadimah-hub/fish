import { useState, useEffect, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { orderApi, BillPreview } from '@/services/order.service';
import { useCart } from '@/context/CartContext';
import { CartPanel } from '@/components/orders/CartPanel';
import { Modal } from '@/components/ui/Modal';
import { OrderInvoice } from '@/components/orders/OrderInvoice';
import { Button } from '@/components/ui/Button';
import { Order } from '@/types';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, clearCart } = useCart();
  const [bill, setBill] = useState<BillPreview | null>(null);
  const [billLoading, setBillLoading] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const previewBill = useCallback(async () => {
    if (items.length === 0) { setBill(null); return; }
    setBillLoading(true);
    try {
      const result = await orderApi.previewBill(items.map((i) => ({ productId: i.product.id, quantity: i.quantity })));
      setBill(result);
    } catch { setBill(null); }
    finally { setBillLoading(false); }
  }, [items]);

  useEffect(() => {
    const t = setTimeout(previewBill, 300);
    return () => clearTimeout(t);
  }, [previewBill]);

  const createMutation = useMutation({
    mutationFn: orderApi.create,
    onSuccess: (order) => {
      clearCart();
      setCreatedOrder(order);
      setShowSuccess(true);
    },
  });

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold mb-4">Your Cart</h1>

      <CartPanel
        bill={bill}
        billLoading={billLoading}
        discountAmount={0}
        deliveryCharge={bill?.deliveryCharge ?? 0}
        onDiscountChange={() => {}}
        onDeliveryChange={() => {}}
        editable={false}
        onCheckout={() =>
          createMutation.mutate({
            items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
          })
        }
        checkoutLabel="Place Order"
        isCheckingOut={createMutation.isPending}
      />

      {createMutation.isError && (
        <p className="text-red-500 text-sm mt-4 text-center">
          {(createMutation.error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to place order'}
        </p>
      )}

      <Modal isOpen={showSuccess} onClose={() => { setShowSuccess(false); navigate('/shop'); }} title="Order Placed!">
        {createdOrder && (
          <div className="space-y-4">
            <p className="text-center text-green-600">
              Order {createdOrder.orderNumber} confirmed. OTP: <strong>{createdOrder.deliveryOtp}</strong>
            </p>
            <OrderInvoice order={createdOrder} />
            <Button className="w-full" onClick={() => navigate('/shop')}>Continue Shopping</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
