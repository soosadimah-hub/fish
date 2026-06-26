import { useState, useEffect } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CustomerFormData } from '@/services/customer.service';
import { Customer } from '@/types';

interface CustomerFormProps {
  customer?: Customer | null;
  onSubmit: (data: CustomerFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const emptyForm: CustomerFormData = {
  name: '',
  phone: '',
  whatsapp: '',
  houseName: '',
  street: '',
  landmark: '',
  pincode: '',
  mapLocation: '',
  latitude: null,
  longitude: null,
  notes: '',
};

export function CustomerForm({ customer, onSubmit, onCancel, isLoading }: CustomerFormProps) {
  const [form, setForm] = useState<CustomerFormData>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (customer) {
      setForm({
        name: customer.name,
        phone: customer.phone,
        whatsapp: customer.whatsapp || '',
        houseName: customer.houseName || '',
        street: customer.street || '',
        landmark: customer.landmark || '',
        pincode: customer.pincode || '',
        mapLocation: customer.mapLocation || '',
        latitude: customer.latitude ?? null,
        longitude: customer.longitude ?? null,
        notes: customer.notes || '',
        isActive: customer.isActive,
      });
    } else {
      setForm(emptyForm);
    }
  }, [customer]);

  const update = (field: keyof CustomerFormData, value: string | number | null | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name || form.name.length < 2) newErrors.name = 'Name is required (min 2 chars)';
    if (!form.phone || form.phone.length < 10) newErrors.phone = 'Valid phone required';
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) newErrors.pincode = 'Pincode must be 6 digits';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update('latitude', pos.coords.latitude);
        update('longitude', pos.coords.longitude);
      },
      () => setErrors((e) => ({ ...e, location: 'Could not get GPS location' }))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Name *"
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          error={errors.name}
          placeholder="Customer name"
        />
        <Input
          label="Phone *"
          value={form.phone}
          onChange={(e) => update('phone', e.target.value)}
          error={errors.phone}
          placeholder="9876543210"
        />
        <Input
          label="WhatsApp"
          value={form.whatsapp}
          onChange={(e) => update('whatsapp', e.target.value)}
          placeholder="Same as phone if empty"
        />
        <Input
          label="Pincode"
          value={form.pincode}
          onChange={(e) => update('pincode', e.target.value)}
          error={errors.pincode}
          placeholder="682001"
        />
        <Input
          label="House Name"
          value={form.houseName}
          onChange={(e) => update('houseName', e.target.value)}
          placeholder="Villa / House name"
        />
        <Input
          label="Street"
          value={form.street}
          onChange={(e) => update('street', e.target.value)}
          placeholder="Street address"
        />
        <Input
          label="Landmark"
          value={form.landmark}
          onChange={(e) => update('landmark', e.target.value)}
          placeholder="Near landmark"
          className="md:col-span-2"
        />
        <Input
          label="Google Maps Link"
          value={form.mapLocation}
          onChange={(e) => update('mapLocation', e.target.value)}
          placeholder="https://maps.google.com/..."
          leftIcon={<MapPin className="w-4 h-4" />}
          className="md:col-span-2"
        />
      </div>

      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">GPS Coordinates</span>
          <Button type="button" variant="secondary" size="sm" onClick={handleGetLocation} leftIcon={<Navigation className="w-4 h-4" />}>
            Get Current Location
          </Button>
        </div>
        {errors.location && <p className="text-sm text-red-500">{errors.location}</p>}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Latitude"
            type="number"
            step="any"
            value={form.latitude ?? ''}
            onChange={(e) => update('latitude', e.target.value ? parseFloat(e.target.value) : null)}
            placeholder="9.9312"
          />
          <Input
            label="Longitude"
            type="number"
            step="any"
            value={form.longitude ?? ''}
            onChange={(e) => update('longitude', e.target.value ? parseFloat(e.target.value) : null)}
            placeholder="76.2673"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Notes</label>
        <textarea
          value={form.notes}
          onChange={(e) => update('notes', e.target.value)}
          rows={3}
          className="input-field resize-none"
          placeholder="Delivery instructions, preferences..."
        />
      </div>

      {customer && (
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isActive ?? true}
            onChange={(e) => update('isActive', e.target.checked)}
            className="w-4 h-4 rounded text-primary-600"
          />
          <span className="text-sm text-slate-600 dark:text-slate-400">Active customer</span>
        </label>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" isLoading={isLoading} className="flex-1">
          {customer ? 'Update Customer' : 'Add Customer'}
        </Button>
      </div>
    </form>
  );
}
