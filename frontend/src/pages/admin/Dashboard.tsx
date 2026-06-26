import { motion } from 'framer-motion';
import {
  IndianRupee,
  ShoppingCart,
  Clock,
  CheckCircle,
  TrendingUp,
  Receipt,
  Fish,
  AlertTriangle,
} from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { formatCurrency } from '@/utils';

const stats = [
  { title: "Today's Sales", value: formatCurrency(764), icon: <IndianRupee className="w-5 h-5" />, color: 'primary' },
  { title: "Today's Orders", value: '2', icon: <ShoppingCart className="w-5 h-5" />, color: 'ocean' },
  { title: 'Pending Orders', value: '1', icon: <Clock className="w-5 h-5" />, color: 'orange' },
  { title: 'Completed Orders', value: '1', icon: <CheckCircle className="w-5 h-5" />, color: 'green' },
  { title: "Today's Profit", value: formatCurrency(500), icon: <TrendingUp className="w-5 h-5" />, color: 'green' },
  { title: "Today's Expenses", value: formatCurrency(27300), icon: <Receipt className="w-5 h-5" />, color: 'red' },
  { title: 'Available Fish', value: '12 types', icon: <Fish className="w-5 h-5" />, color: 'ocean' },
  { title: 'Low Stock Alert', value: '2 items', icon: <AlertTriangle className="w-5 h-5" />, color: 'orange' },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400">Welcome back! Here's your shop overview.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <StatCard {...stat} />
          </motion.div>
        ))}
      </div>

      <div className="glass-card">
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
          Charts and detailed analytics will be implemented in Module 8 (Dashboard & Reports)
        </p>
      </div>
    </div>
  );
}
