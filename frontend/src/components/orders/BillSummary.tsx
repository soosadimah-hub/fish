import { formatCurrency } from '@/utils';
import { BillPreview } from '@/services/order.service';

interface BillSummaryProps {
  bill: BillPreview | null;
  isLoading?: boolean;
  discountAmount: number;
  deliveryCharge: number;
  onDiscountChange?: (value: number) => void;
  onDeliveryChange?: (value: number) => void;
  editable?: boolean;
}

export function BillSummary({
  bill,
  isLoading,
  discountAmount,
  deliveryCharge,
  onDiscountChange,
  onDeliveryChange,
  editable,
}: BillSummaryProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-4 bg-slate-200 dark:bg-slate-700 rounded" />
        ))}
      </div>
    );
  }

  if (!bill) {
    return <p className="text-sm text-slate-400 text-center py-4">Add items to see bill</p>;
  }

  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between text-slate-600 dark:text-slate-400">
        <span>Subtotal</span>
        <span>{formatCurrency(bill.subtotal)}</span>
      </div>

      {editable && onDiscountChange ? (
        <div className="flex justify-between items-center gap-2">
          <span className="text-slate-600 dark:text-slate-400">Discount</span>
          <input
            type="number"
            min="0"
            step="1"
            value={discountAmount}
            onChange={(e) => onDiscountChange(parseFloat(e.target.value) || 0)}
            className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-right text-sm"
          />
        </div>
      ) : bill.discountAmount > 0 ? (
        <div className="flex justify-between text-green-600">
          <span>Discount</span>
          <span>-{formatCurrency(bill.discountAmount)}</span>
        </div>
      ) : null}

      <div className="flex justify-between text-slate-600 dark:text-slate-400">
        <span>Tax ({bill.taxRate}%)</span>
        <span>{formatCurrency(bill.taxAmount)}</span>
      </div>

      {editable && onDeliveryChange ? (
        <div className="flex justify-between items-center gap-2">
          <span className="text-slate-600 dark:text-slate-400">Delivery</span>
          <input
            type="number"
            min="0"
            step="1"
            value={deliveryCharge}
            onChange={(e) => onDeliveryChange(parseFloat(e.target.value) || 0)}
            className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-right text-sm"
          />
        </div>
      ) : (
        <div className="flex justify-between text-slate-600 dark:text-slate-400">
          <span>Delivery Charge</span>
          <span>{formatCurrency(bill.deliveryCharge)}</span>
        </div>
      )}

      <div className="border-t border-slate-200 dark:border-slate-700 pt-2 mt-2 flex justify-between font-bold text-base text-slate-900 dark:text-white">
        <span>Net Amount</span>
        <span className="text-primary-600">{formatCurrency(bill.netAmount)}</span>
      </div>
    </div>
  );
}
