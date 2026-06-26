import { forwardRef } from 'react';
import { Order, Settings } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils';
import { Badge } from '@/components/ui/Badge';

interface OrderInvoiceProps {
  order: Order;
  settings?: Settings | null;
}

export const OrderInvoice = forwardRef<HTMLDivElement, OrderInvoiceProps>(
  ({ order, settings }, ref) => {
    const address = order.customer
      ? [order.customer.houseName, order.customer.street, order.customer.landmark, order.customer.pincode]
          .filter(Boolean)
          .join(', ')
      : '';

    return (
      <div ref={ref} className="bg-white text-black p-8 max-w-lg mx-auto print:p-4 print:max-w-none">
        <div className="text-center border-b border-gray-300 pb-4 mb-4">
          <h1 className="text-xl font-bold">{settings?.shopName || 'Kerala Fish Delivery'}</h1>
          {settings?.address && <p className="text-xs text-gray-600 mt-1">{settings.address}</p>}
          {settings?.phone && <p className="text-xs text-gray-600">Phone: {settings.phone}</p>}
          {settings?.gstNumber && <p className="text-xs text-gray-600">GST: {settings.gstNumber}</p>}
        </div>

        <div className="flex justify-between text-sm mb-4">
          <div>
            <p className="font-bold">TAX INVOICE</p>
            <p>Order: {order.orderNumber}</p>
            <p>Date: {formatDateTime(order.createdAt)}</p>
          </div>
          <Badge variant="status" status={order.status}>
            {order.status.replace(/_/g, ' ')}
          </Badge>
        </div>

        {order.customer && (
          <div className="text-sm mb-4 p-3 bg-gray-50 rounded">
            <p className="font-bold">Bill To:</p>
            <p>{order.customer.name}</p>
            <p>Phone: {order.customer.phone}</p>
            {address && <p className="text-gray-600">{address}</p>}
          </div>
        )}

        <table className="w-full text-sm mb-4">
          <thead>
            <tr className="border-b border-gray-300">
              <th className="text-left py-2">Item</th>
              <th className="text-right py-2">Qty</th>
              <th className="text-right py-2">Rate</th>
              <th className="text-right py-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-100">
                <td className="py-2">{item.productName}</td>
                <td className="text-right py-2">{item.quantity} kg</td>
                <td className="text-right py-2">{formatCurrency(item.pricePerKg)}</td>
                <td className="text-right py-2">{formatCurrency(item.totalPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-sm space-y-1 border-t border-gray-300 pt-3">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-green-700">
              <span>Discount</span>
              <span>-{formatCurrency(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatCurrency(order.taxAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery</span>
            <span>{formatCurrency(order.deliveryCharge)}</span>
          </div>
          <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-300">
            <span>Net Amount</span>
            <span>{formatCurrency(order.netAmount)}</span>
          </div>
        </div>

        {order.deliveryOtp && (
          <p className="text-center text-sm mt-4 font-bold">Delivery OTP: {order.deliveryOtp}</p>
        )}

        {settings?.billFooter && (
          <p className="text-center text-xs text-gray-500 mt-6">{settings.billFooter}</p>
        )}
      </div>
    );
  }
);

OrderInvoice.displayName = 'OrderInvoice';
