import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShoppingCart,
  Plus,
  Search,
  Eye,
  Printer,
  Download,
  Filter,
} from 'lucide-react';
import { orderApi } from '@/services/order.service';
import { Order, OrderStatus } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { OrderInvoice } from '@/components/orders/OrderInvoice';
import { formatCurrency, formatDateTime } from '@/utils';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'All Status' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'PREPARING', label: 'Preparing' },
  { value: 'PACKED', label: 'Packed' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'RETURNED', label: 'Returned' },
];

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['orders', page, search, statusFilter],
    queryFn: () =>
      orderApi.getAll({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter || undefined,
      }),
  });

  const { data: orderDetail } = useQuery({
    queryKey: ['order', selectedOrder?.id],
    queryFn: () => orderApi.getById(selectedOrder!.id),
    enabled: !!selectedOrder,
  });

  const { data: billingSettings } = useQuery({
    queryKey: ['billing-settings'],
    queryFn: orderApi.getBillingSettings,
    enabled: showInvoice,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      orderApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', selectedOrder?.id] });
    },
  });

  const handlePrint = () => {
    const content = invoiceRef.current;
    if (!content) return;
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(`<html><head><title>Invoice</title></head><body>${content.innerHTML}</body></html>`);
      win.document.close();
      win.print();
    }
  };

  const orders = data?.data ?? [];
  const pagination = data?.pagination;
  const displayOrder = orderDetail ?? selectedOrder;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShoppingCart className="w-7 h-7 text-primary-500" />
            Orders
          </h1>
          <p className="text-slate-500">Manage orders, invoices, and status</p>
        </div>
        <Link to="/admin/orders/new">
          <Button leftIcon={<Plus className="w-4 h-4" />}>New Order</Button>
        </Link>
      </div>

      <div className="glass-card !p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <form
            onSubmit={(e) => { e.preventDefault(); setSearch(searchInput); setPage(1); }}
            className="flex-1 flex gap-2"
          >
            <Input
              placeholder="Search order #, customer name, phone..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
              className="flex-1"
            />
            <Button type="submit" variant="secondary">Search</Button>
          </form>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="input-field py-2 w-auto text-sm"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={8} />
      ) : orders.length === 0 ? (
        <div className="glass-card text-center py-16">
          <ShoppingCart className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No orders found</p>
          <Link to="/admin/orders/new">
            <Button className="mt-4" variant="secondary">Create First Order</Button>
          </Link>
        </div>
      ) : (
        <div className="glass-card !p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="text-left p-4">Order #</th>
                <th className="text-left p-4">Customer</th>
                <th className="text-left p-4 hidden md:table-cell">Date</th>
                <th className="text-right p-4">Amount</th>
                <th className="text-center p-4">Status</th>
                <th className="text-right p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-700/50">
              {orders.map((order, i) => (
                <motion.tr
                  key={order.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                >
                  <td className="p-4 font-medium text-primary-600">{order.orderNumber}</td>
                  <td className="p-4">
                    <p className="font-medium">{order.customer?.name}</p>
                    <p className="text-xs text-slate-400">{order.customer?.phone}</p>
                  </td>
                  <td className="p-4 hidden md:table-cell text-slate-500">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="p-4 text-right font-medium">{formatCurrency(order.netAmount)}</td>
                  <td className="p-4 text-center">
                    <Badge variant="status" status={order.status}>
                      {order.status.replace(/_/g, ' ').toLowerCase()}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => { setSelectedOrder(order); setShowInvoice(false); }}
                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && (
        <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />
      )}

      <Modal
        isOpen={!!selectedOrder}
        onClose={() => { setSelectedOrder(null); setShowInvoice(false); }}
        title={showInvoice ? 'Invoice' : `Order ${displayOrder?.orderNumber}`}
        size="lg"
      >
        {displayOrder && !showInvoice && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="status" status={displayOrder.status}>
                {displayOrder.status.replace(/_/g, ' ')}
              </Badge>
              <p className="text-sm text-slate-500">{formatDateTime(displayOrder.createdAt)}</p>
            </div>

            {displayOrder.customer && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm">
                <p className="font-medium">{displayOrder.customer.name}</p>
                <p className="text-slate-500">{displayOrder.customer.phone}</p>
              </div>
            )}

            <div className="space-y-2">
              {displayOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.productName} × {item.quantity} kg</span>
                  <span>{formatCurrency(item.totalPrice)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 space-y-1 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(displayOrder.subtotal)}</span></div>
              <div className="flex justify-between font-bold text-base"><span>Net Amount</span><span className="text-primary-600">{formatCurrency(displayOrder.netAmount)}</span></div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-500">Update Status</label>
              <select
                value={displayOrder.status}
                onChange={(e) => statusMutation.mutate({ id: displayOrder.id, status: e.target.value as OrderStatus })}
                className="input-field mt-1"
                disabled={statusMutation.isPending}
              >
                {STATUS_OPTIONS.filter((o) => o.value).map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="secondary" className="flex-1" onClick={() => setShowInvoice(true)} leftIcon={<Printer className="w-4 h-4" />}>
                View Invoice
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => orderApi.downloadInvoice(displayOrder.id)} leftIcon={<Download className="w-4 h-4" />}>
                Download PDF
              </Button>
            </div>
          </div>
        )}

        {displayOrder && showInvoice && (
          <div className="space-y-4">
            <div className="hidden print:block">
              <OrderInvoice ref={invoiceRef} order={displayOrder} settings={billingSettings} />
            </div>
            <div className="print:hidden border rounded-xl overflow-hidden">
              <OrderInvoice order={displayOrder} settings={billingSettings} />
            </div>
            <div className="flex gap-2 print:hidden">
              <Button variant="secondary" onClick={() => setShowInvoice(false)} className="flex-1">Back</Button>
              <Button onClick={() => handlePrint()} className="flex-1" leftIcon={<Printer className="w-4 h-4" />}>
                Print Bill
              </Button>
              <Button variant="secondary" onClick={() => orderApi.downloadInvoice(displayOrder.id)} leftIcon={<Download className="w-4 h-4" />}>
                PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
