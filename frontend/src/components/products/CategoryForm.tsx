import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CategoryFormData } from '@/services/product.service';
import { CategoryWithCount } from '@/services/product.service';

interface CategoryFormProps {
  category?: CategoryWithCount | null;
  onSubmit: (data: CategoryFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function CategoryForm({ category, onSubmit, onCancel, isLoading }: CategoryFormProps) {
  const [form, setForm] = useState<CategoryFormData>({
    name: '',
    malayalamName: '',
    description: '',
    sortOrder: 0,
  });

  useEffect(() => {
    if (category) {
      setForm({
        name: category.name,
        malayalamName: category.malayalamName || '',
        description: category.description || '',
        sortOrder: category.sortOrder,
        isActive: category.isActive,
      });
    }
  }, [category]);

  const update = (field: keyof CategoryFormData, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}
      className="space-y-4"
    >
      <Input
        label="Category Name *"
        value={form.name}
        onChange={(e) => update('name', e.target.value)}
        placeholder="e.g. Karimeen"
        required
      />
      <Input
        label="Malayalam Name"
        value={form.malayalamName}
        onChange={(e) => update('malayalamName', e.target.value)}
        placeholder="e.g. കരിമീൻ"
        className="font-malayalam"
      />
      <Input
        label="Sort Order"
        type="number"
        value={form.sortOrder}
        onChange={(e) => update('sortOrder', parseInt(e.target.value) || 0)}
      />
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
        <textarea
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          rows={2}
          className="input-field resize-none"
        />
      </div>
      {category && (
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isActive ?? true}
            onChange={(e) => update('isActive', e.target.checked)}
            className="w-4 h-4 rounded text-primary-600"
          />
          <span className="text-sm text-slate-600 dark:text-slate-400">Active category</span>
        </label>
      )}
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">Cancel</Button>
        <Button type="submit" isLoading={isLoading} className="flex-1">
          {category ? 'Update' : 'Add Category'}
        </Button>
      </div>
    </form>
  );
}
