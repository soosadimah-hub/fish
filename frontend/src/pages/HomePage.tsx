import { motion } from 'framer-motion';
import { Fish, Shield, Truck, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

const features = [
  { icon: Fish, title: 'Fresh Daily Catch', desc: 'Direct from Kerala coast to your doorstep' },
  { icon: Truck, title: 'Fast Delivery', desc: 'Same-day delivery across Kochi' },
  { icon: Shield, title: 'Quality Assured', desc: 'Premium quality fish, always fresh' },
  { icon: BarChart3, title: 'Smart Management', desc: 'Complete order & delivery tracking' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50 to-ocean-50 dark:from-slate-950 dark:via-slate-900 dark:to-primary-950">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-72 h-72 bg-primary-400/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-72 h-72 bg-ocean-400/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-20 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 to-ocean-500 text-white shadow-2xl mb-6">
              <Fish className="w-10 h-10" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-white mb-4">
              Kerala Fish{' '}
              <span className="text-gradient">Delivery</span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 mb-2 font-malayalam">
              പുതിയ മീൻ നിങ്ങളുടെ വീട്ടുവാതിലിലേക്ക്
            </p>
            <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-8">
              Complete fish delivery management system for Kerala. Fresh catch, fast delivery, smart tracking.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/login">
                <Button size="lg">Get Started</Button>
              </Link>
              <Link to="/shop">
                <Button size="lg" variant="secondary">Browse Fish</Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card text-center"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 mb-4">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Module status */}
      <div className="max-w-7xl mx-auto px-4 pb-20">
        <div className="glass-card">
          <h2 className="text-xl font-bold mb-4">Development Progress</h2>
          <div className="space-y-3">
            {[
              { module: 'Module 1: Project Foundation & Database', status: 'complete' },
              { module: 'Module 2: Authentication & Login', status: 'complete' },
              { module: 'Module 3: Customers Management', status: 'complete' },
              { module: 'Module 4: Products & Categories', status: 'complete' },
              { module: 'Module 5: Orders & Cart', status: 'complete' },
              { module: 'Module 6: Payments', status: 'pending' },
              { module: 'Module 7: Delivery Management', status: 'pending' },
              { module: 'Module 8: Dashboard & Reports', status: 'pending' },
              { module: 'Module 9: Settings & Notifications', status: 'pending' },
            ].map((item) => (
              <div key={item.module} className="flex items-center justify-between py-2 border-b border-slate-200/50 dark:border-slate-700/50 last:border-0">
                <span className="text-sm text-slate-700 dark:text-slate-300">{item.module}</span>
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    item.status === 'complete'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {item.status === 'complete' ? '✓ Complete' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
