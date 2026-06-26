import { motion } from 'framer-motion';
import {
  Phone,
  MessageCircle,
  MapPin,
  ExternalLink,
  ShoppingBag,
  Edit,
  Trash2,
  Navigation,
} from 'lucide-react';
import { CustomerDetail } from '@/services/customer.service';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate, formatDateTime } from '@/utils';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { Order } from '@/types';

interface CustomerDetailPanelProps {
  customer: CustomerDetail | null;
  orders: Order[];
  ordersLoading: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function CustomerDetailPanel({
  customer,
  orders,
  ordersLoading,
  onEdit,
  onDelete,
  onClose,
}: CustomerDetailPanelProps) {
  if (!customer) return null;

  const fullAddress = [customer.houseName, customer.street, customer.landmark, customer.pincode]
    .filter(Boolean)
    .join(', ');

  const openMaps = () => {
    if (customer.latitude && customer.longitude) {
      window.open(
        `https://www.google.com/maps?q=${customer.latitude},${customer.longitude}`,
        '_blank'
      );
    } else if (customer.mapLocation) {
      window.open(customer.mapLocation, '_blank');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{customer.name}</h2>
            <Badge variant={customer.isActive ? 'success' : 'danger'}>
              {customer.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Customer since {formatDate(customer.createdAt)} · {customer.orderCount ?? 0} orders
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onEdit} leftIcon={<Edit className="w-4 h-4" />}>
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={onDelete} leftIcon={<Trash2 className="w-4 h-4" />}>
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card space-y-3 !p-4">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Contact</h3>
          <a href={`tel:${customer.phone}`} className="flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:text-primary-600">
            <Phone className="w-4 h-4" /> {customer.phone}
          </a>
          {customer.whatsapp && (
            <a
              href={`https://wa.me/91${customer.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:text-green-600"
            >
              <MessageCircle className="w-4 h-4" /> {customer.whatsapp}
            </a>
          )}
        </div>

        <div className="glass-card space-y-3 !p-4">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Address</h3>
          {fullAddress ? (
            <p className="flex items-start gap-2 text-slate-700 dark:text-slate-300 text-sm">
              <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {fullAddress}
            </p>
          ) : (
            <p className="text-sm text-slate-400">No address added</p>
          )}
          {(customer.latitude || customer.mapLocation) && (
            <Button variant="ghost" size="sm" onClick={openMaps} leftIcon={<Navigation className="w-4 h-4" />}>
              Open in Google Maps
              <ExternalLink className="w-3 h-3" />
            </Button>
          )}
        </div>
      </div>

      {customer.notes && (
        <div className="glass-card !p-4">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Notes</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{customer.notes}</p>
        </div>
      )}

      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5" />
          Order History
        </h3>

        {ordersLoading ? (
          <TableSkeleton rows={3} />
        ) : orders.length === 0 ? (
          <div className="glass-card text-center py-8 text-slate-500">No orders yet</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/50 dark:border-slate-700/50">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="text-left p-3 font-medium text-slate-500">Order #</th>
                  <th className="text-left p-3 font-medium text-slate-500">Date</th>
                  <th className="text-left p-3 font-medium text-slate-500">Status</th>
                  <th className="text-right p-3 font-medium text-slate-500">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50 dark:divide-slate-700/50">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3 font-medium text-primary-600">{order.orderNumber}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{formatDateTime(order.createdAt)}</td>
                    <td className="p-3">
                      <Badge variant="status" status={order.status}>
                        {order.status.replace(/_/g, ' ').toLowerCase()}
                      </Badge>
                    </td>
                    <td className="p-3 text-right font-medium">{formatCurrency(order.netAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Button variant="secondary" onClick={onClose} className="w-full">
        Close
      </Button>
    </motion.div>
  );
}
