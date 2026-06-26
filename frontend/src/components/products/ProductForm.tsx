import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ProductFormData, CategoryWithCount } from '@/services/product.service';
import { ProductWithMeta } from '@/services/product.service';

interface ProductFormProps {
  product?: ProductWithMeta | null;
  categories: CategoryWithCount[];
  onSubmit: (data: ProductFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ProductForm({
  product,
  categories,
  onSubmit,
  onCancel,
  isLoading,
}: ProductFormProps) {
  const [form, setForm] = useState<ProductFormData>({
    name: '',
    malayalamName: '',
    categoryId: '',
    description: '',
    pricePerKg: 0,
    availableStock: 0,
    minimumOrder: 0.5,
    offerPrice: null,
    barcode: '',
    status: true,
    isPopular: false,
    isTodaySpecial: false,
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        malayalamName: product.malayalamName || '',
        categoryId: product.categoryId,
        description: product.description || '',
        pricePerKg: product.pricePerKg,
        availableStock: product.availableStock,
        minimumOrder: product.minimumOrder,
        offerPrice: product.offerPrice ?? null,
        barcode: product.barcode || '',
        status: product.status,
        isPopular: product.isPopular,
        isTodaySpecial: product.isTodaySpecial,
      });
    } else if (categories.length > 0 && !form.categoryId) {
      setForm((prev) => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [product, categories]);

  const update = (field: keyof ProductFormData, value: string | number | boolean | null) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Product Name *"
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="Fresh Ayala"
          required
        />
        <Input
          label="Malayalam Name"
          value={form.malayalamName}
          onChange={(e) => update('malayalamName', e.target.value)}
          placeholder="പുതിയ അയല"
          className="font-malayalam"
        />
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Category *</label>
          <select
            value={form.categoryId}
            onChange={(e) => update('categoryId', e.target.value)}
            className="input-field"
            required
          >
            <option value="">Select category</option>
            {categories.filter((c) => c.isActive).map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} {cat.malayalamName && `(${cat.malayalamName})`}
              </option>
            ))}
          </select>
        </div>
        <Input
          label="Barcode"
          value={form.barcode}
          onChange={(e) => update('barcode', e.target.value)}
          placeholder="Optional barcode"
        />
        <Input
          label="Price per Kg (₹) *"
          type="number"
          step="0.01"
          min="0"
          value={form.pricePerKg || ''}
          onChange={(e) => update('pricePerKg', parseFloat(e.target.value) || 0)}
          required
        />
        <Input
          label="Offer Price (₹)"
          type="number"
          step="0.01"
          min="0"
          value={form.offerPrice ?? ''}
          onChange={(e) => update('offerPrice', e.target.value ? parseFloat(e.target.value) : null)}
          placeholder="Optional"
        />
        <Input
          label="Available Stock (Kg)"
          type="number"
          step="0.001"
          min="0"
          value={form.availableStock ?? ''}
          onChange={(e) => update('availableStock', parseFloat(e.target.value) || 0)}
        />
        <Input
          label="Minimum Order (Kg)"
          type="number"
          step="0.1"
          min="0.1"
          value={form.minimumOrder ?? ''}
          onChange={(e) => update('minimumOrder', parseFloat(e.target.value) || 0.5)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
        <textarea
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          rows={2}
          className="input-field resize-none"
          placeholder="Fresh catch description..."
        />
      </div>

      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={form.status} onChange={(e) => update('status', e.target.checked)} className="w-4 h-4 rounded text-primary-600" />
          <span className="text-sm">Active</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={form.isPopular} onChange={(e) => update('isPopular', e.target.checked)} className="w-4 h-4 rounded text-primary-600" />
          <span className="text-sm">Popular Item</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={form.isTodaySpecial} onChange={(e) => update('isTodaySpecial', e.target.checked)} className="w-4 h-4 rounded text-primary-600" />
          <span className="text-sm">Today's Special</span>
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">Cancel</Button>
        <Button type="submit" isLoading={isLoading} className="flex-1">
          {product ? 'Update Product' : 'Add Product'}
        </Button>
      </div>
    </form>
  );
}
