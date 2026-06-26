import { cn, getStatusColor } from '@/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'status' | 'default' | 'success' | 'warning' | 'danger';
  status?: string;
  className?: string;
}

const variants = {
  default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  success: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  danger: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  status: '',
};

export function Badge({ children, variant = 'default', status, className }: BadgeProps) {
  const colorClass = variant === 'status' && status ? getStatusColor(status) : variants[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize',
        colorClass,
        className
      )}
    >
      {children}
    </span>
  );
}
