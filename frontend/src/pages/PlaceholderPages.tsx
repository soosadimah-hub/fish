function PlaceholderPage({ title, module }: { title: string; module: string }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
      <div className="glass-card text-center py-16">
        <p className="text-slate-500 dark:text-slate-400">
          {module} — Coming in next development phase
        </p>
      </div>
    </div>
  );
}

export const DeliveryPage = () => <PlaceholderPage title="Delivery Management" module="Module 7" />;
export const ReportsPage = () => <PlaceholderPage title="Reports" module="Module 8" />;
export const SettingsPage = () => <PlaceholderPage title="Settings" module="Module 9" />;
export const DeliveryHome = () => <PlaceholderPage title="Delivery Home" module="Module 7" />;
export const DeliveryOrders = () => <PlaceholderPage title="My Deliveries" module="Module 7" />;
export const DeliveryProfile = () => <PlaceholderPage title="Profile" module="Module 2" />;
export const ShopProfile = () => <PlaceholderPage title="My Account" module="Module 2" />;
