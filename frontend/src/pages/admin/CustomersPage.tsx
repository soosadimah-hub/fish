import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Users,
  Phone,
  MapPin,
  Eye,
  Edit,
  Trash2,
  Filter,
} from 'lucide-react';
import { customerApi, CustomerFormData } from '@/services/customer.service';
import { Customer } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { CustomerForm } from '@/components/customers/CustomerForm';
import { CustomerDetailPanel } from '@/components/customers/CustomerDetailPanel';
import { formatDate } from '@/utils';

type ModalMode = 'create' | 'edit' | 'view' | 'delete' | null;

export default function CustomersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'true' | 'false'>('all');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['customers', page, search, statusFilter],
    queryFn: () =>
      customerApi.getAll({
        page,
        limit: 10,
        search: search || undefined,
        isActive: statusFilter,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      }),
  });

  const { data: customerDetail, isLoading: detailLoading } = useQuery({
    queryKey: ['customer', selectedCustomer?.id],
    queryFn: () => customerApi.getById(selectedCustomer!.id),
    enabled: !!selectedCustomer && modalMode === 'view',
  });

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['customer-orders', selectedCustomer?.id],
    queryFn: () => customerApi.getOrders(selectedCustomer!.id, 1, 20),
    enabled: !!selectedCustomer && modalMode === 'view',
  });

  const createMutation = useMutation({
    mutationFn: customerApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CustomerFormData> }) =>
      customerApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', selectedCustomer?.id] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: customerApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      closeModal();
    },
  });

  const closeModal = () => {
    setModalMode(null);
    setSelectedCustomer(null);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const openCreate = () => {
    setSelectedCustomer(null);
    setModalMode('create');
  };

  const openEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setModalMode('edit');
  };

  const openView = (customer: Customer) => {
    setSelectedCustomer(customer);
    setModalMode('view');
  };

  const openDelete = (customer: Customer) => {
    setSelectedCustomer(customer);
    setModalMode('delete');
  };

  const handleFormSubmit = async (formData: CustomerFormData) => {
    if (modalMode === 'edit' && selectedCustomer) {
      await updateMutation.mutateAsync({ id: selectedCustomer.id, data: formData });
    } else {
      await createMutation.mutateAsync(formData);
    }
  };

  const customers = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-primary-500" />
            Customers
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Manage customer details and delivery locations
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="w-4 h-4" />}>
          Add Customer
        </Button>
      </motion.div>

      <div className="glass-card !p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <Input
              placeholder="Search by name, phone, address, pincode..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
              className="flex-1"
            />
            <Button type="submit" variant="secondary">
              Search
            </Button>
          </form>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | 'true' | 'false');
                setPage(1);
              }}
              className="input-field py-2 w-auto"
            >
              <option value="all">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={8} />
      ) : customers.length === 0 ? (
        <div className="glass-card text-center py-16">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No customers found</p>
          <Button onClick={openCreate} className="mt-4" variant="secondary">
            Add First Customer
          </Button>
        </div>
      ) : (
        <div className="glass-card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="text-left p-4 font-medium text-slate-500">Customer</th>
                  <th className="text-left p-4 font-medium text-slate-500">Contact</th>
                  <th className="text-left p-4 font-medium text-slate-500 hidden lg:table-cell">Location</th>
                  <th className="text-center p-4 font-medium text-slate-500">Orders</th>
                  <th className="text-center p-4 font-medium text-slate-500">Status</th>
                  <th className="text-right p-4 font-medium text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50 dark:divide-slate-700/50">
                {customers.map((customer, i) => (
                  <motion.tr
                    key={customer.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                  >
                    <td className="p-4">
                      <p className="font-medium text-slate-900 dark:text-white">{customer.name}</p>
                      <p className="text-xs text-slate-400">{formatDate(customer.createdAt)}</p>
                    </td>
                    <td className="p-4">
                      <p className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        <Phone className="w-3 h-3" /> {customer.phone}
                      </p>
                    </td>
                    <td className="p-4 hidden lg:table-cell">
                      <p className="flex items-center gap-1 text-slate-600 dark:text-slate-400 truncate max-w-[200px]">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        {customer.landmark || customer.pincode || '—'}
                      </p>
                    </td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-medium">
                        {customer.orderCount ?? 0}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <Badge variant={customer.isActive ? 'success' : 'danger'}>
                        {customer.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openView(customer)}
                          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-primary-600"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(customer)}
                          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openDelete(customer)}
                          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && (
        <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalMode === 'create' || modalMode === 'edit'}
        onClose={closeModal}
        title={modalMode === 'edit' ? 'Edit Customer' : 'Add Customer'}
        size="lg"
      >
        <CustomerForm
          customer={modalMode === 'edit' ? selectedCustomer : null}
          onSubmit={handleFormSubmit}
          onCancel={closeModal}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      {/* View Detail Modal */}
      <Modal
        isOpen={modalMode === 'view'}
        onClose={closeModal}
        title="Customer Details"
        size="xl"
      >
        {detailLoading ? (
          <TableSkeleton rows={4} />
        ) : (
          <CustomerDetailPanel
            customer={customerDetail ?? null}
            orders={ordersData?.data ?? []}
            ordersLoading={ordersLoading}
            onEdit={() => setModalMode('edit')}
            onDelete={() => setModalMode('delete')}
            onClose={closeModal}
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <Modal isOpen={modalMode === 'delete'} onClose={closeModal} title="Delete Customer" size="sm">
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-400">
            Deactivate <strong>{selectedCustomer?.name}</strong>? Their order history will be preserved.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={closeModal} className="flex-1">
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              isLoading={deleteMutation.isPending}
              onClick={() => selectedCustomer && deleteMutation.mutate(selectedCustomer.id)}
            >
              Deactivate
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
