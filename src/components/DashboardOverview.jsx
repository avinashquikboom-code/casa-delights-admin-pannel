'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { formatINR } from '@/lib/api';

const PIE_COLORS = ['#D9A441', '#5A2A0A', '#321708', '#2D6A4F', '#C27D1A', '#A62626', '#7A3D14'];

const STATUS_BADGE = {
  PENDING: 'bg-amber-100 text-amber-900',
  CONFIRMED: 'bg-blue-100 text-blue-900',
  PREPARING: 'bg-purple-100 text-purple-900',
  PACKED: 'bg-indigo-100 text-indigo-900',
  SHIPPED: 'bg-sky-100 text-sky-900',
  DELIVERED: 'bg-emerald-100 text-emerald-900',
  CANCELLED: 'bg-red-100 text-red-900',
};

function CustomTooltip({ active, payload, label, currency = false }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-gold/40 bg-chocolate-deep px-3.5 py-2.5 text-xs text-cream shadow-xl">
      {label && <div className="mb-1 font-semibold text-gold-light">{label}</div>}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-gold" />
          <span className="font-bold">
            {currency ? formatINR(entry.value) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function DashboardOverview({
  user,
  analytics,
  orders = [],
  onNavigate,
  onNewProduct,
  onSelectOrder,
  onExportOrders,
}) {
  const kpis = analytics?.kpis || {};
  const salesSeries = analytics?.salesSeries || [];
  const ordersByStatus = analytics?.ordersByStatus || [];
  const topProducts = (analytics?.topProducts || []).slice(0, 5);
  const integrations = analytics?.integrations || {};

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatINR(kpis.totalRevenue),
      sub: `Avg order ${formatINR(kpis.avgOrderValue)}`,
      icon: 'fa-indian-rupee-sign',
      trend: '+14.2%',
      trendUp: true,
      accent: 'from-gold/25 to-gold/5 text-gold-dark',
    },
    {
      label: 'Total Orders',
      value: kpis.totalOrders ?? 0,
      sub: `${kpis.pendingOrders ?? 0} awaiting dispatch`,
      icon: 'fa-bag-shopping',
      trend: `${kpis.pendingOrders ?? 0} active`,
      trendUp: true,
      accent: 'from-coffee/20 to-coffee/5 text-coffee',
    },
    {
      label: 'Customers',
      value: kpis.totalCustomers ?? 0,
      sub: `${kpis.totalProducts ?? 0} active SKUs`,
      icon: 'fa-users',
      trend: 'Verified',
      trendUp: true,
      accent: 'from-emerald-600/20 to-emerald-600/5 text-emerald-800',
    },
    {
      label: 'Low Stock Alerts',
      value: kpis.lowStockCount ?? 0,
      sub: (kpis.lowStockCount ?? 0) > 0 ? 'Needs restock attention' : 'All batches healthy',
      icon: 'fa-triangle-exclamation',
      trend: (kpis.lowStockCount ?? 0) > 0 ? 'Action' : 'Healthy',
      trendUp: (kpis.lowStockCount ?? 0) === 0,
      accent: (kpis.lowStockCount ?? 0) > 0 ? 'from-red-600/20 to-red-600/5 text-red-700' : 'from-emerald-600/20 to-emerald-600/5 text-emerald-800',
    },
  ];

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Executive Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-chocolate-deep via-chocolate to-coffee p-6 sm:p-7 text-cream shadow-luxury border border-gold/25">
        <div
          className="pointer-events-none absolute right-0 top-0 h-full w-1/3 bg-cover bg-center opacity-20 mix-blend-luminosity hidden md:block"
          style={{ backgroundImage: "url('/images/hero-cookies.jpg')" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-chocolate-deep via-chocolate/90 to-transparent" />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-light">
              {today}
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold">
              Good morning, {user?.name?.split(' ')[0] || 'Admin'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-cream/75 max-w-xl">
              Here is your live pulse across CASA DELIGHTS sales, oven fulfillment, inventory health, and payments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button onClick={onNewProduct} className="btn-gold text-xs px-4 py-2.5">
              <i className="fa-solid fa-plus" /> Add Product
            </button>
            <button
              onClick={() => onNavigate('orders')}
              className="inline-flex items-center gap-2 rounded-xl border border-gold/45 bg-chocolate-deep/45 px-4 py-2.5 text-xs font-semibold text-cream hover:bg-gold hover:text-chocolate-deep transition"
            >
              <i className="fa-solid fa-box-open" /> Manage Orders
            </button>
            <button
              onClick={onExportOrders}
              className="inline-flex items-center gap-2 rounded-xl border border-cream/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-cream hover:bg-white/20 transition"
            >
              <i className="fa-solid fa-download" /> Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* 4 Luxury KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((kpi) => (
          <div
            key={kpi.label}
            className="admin-card relative overflow-hidden p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:border-gold/40"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-chocolate/55">
                  {kpi.label}
                </p>
                <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-chocolate leading-none">
                  {kpi.value}
                </p>
              </div>
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${kpi.accent}`}>
                <i className={`fa-solid ${kpi.icon} text-base`} />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-chocolate/8 pt-3 text-[11px]">
              <span className="text-chocolate/60">{kpi.sub}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-bold ${
                  kpi.trendUp ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'
                }`}
              >
                {kpi.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Primary Charts Row: Revenue Area Chart + Order Status Donut */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="admin-card p-6 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-lg font-bold text-chocolate">Revenue Trajectory</h3>
              <p className="text-xs text-chocolate/55">Daily order revenue over the last 30 days</p>
            </div>
            <span className="rounded-full bg-gold/15 border border-gold/30 px-3 py-1 text-[11px] font-bold text-coffee">
              <i className="fa-solid fa-arrow-trend-up mr-1 text-gold-dark" />
              Last 30 Days
            </span>
          </div>

          <div className="h-72">
            {salesSeries.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-sm text-chocolate/50">
                <i className="fa-solid fa-chart-area text-3xl text-gold/50 mb-2" />
                No sales data in range yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="casaRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D9A441" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#D9A441" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#efe2d2" vertical={false} />
                  <XAxis dataKey="date" stroke="#6E4A35" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6E4A35" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip content={<CustomTooltip currency />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#321708"
                    strokeWidth={2.75}
                    fill="url(#casaRevenueGrad)"
                    activeDot={{ r: 6, fill: '#D9A441', stroke: '#321708', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Order Status Donut */}
        <div className="admin-card p-6 xl:col-span-4 flex flex-col">
          <div className="mb-3">
            <h3 className="font-display text-lg font-bold text-chocolate">Order Breakdown</h3>
            <p className="text-xs text-chocolate/55">Distribution across fulfillment stages</p>
          </div>

          <div className="relative h-52 flex-1">
            {ordersByStatus.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-chocolate/50">No orders yet</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ordersByStatus}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {ordersByStatus.map((entry, idx) => (
                        <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-2xl font-bold text-chocolate">{kpis.totalOrders ?? 0}</span>
                  <span className="text-[10px] uppercase tracking-widest text-chocolate/55">Orders</span>
                </div>
              </>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-chocolate/10 pt-3">
            {ordersByStatus.map((s, idx) => (
              <div key={s.status} className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 truncate text-chocolate/75">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                  <span className="truncate">{s.status.replace(/_/g, ' ')}</span>
                </span>
                <span className="font-bold text-chocolate ml-1">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Bestsellers Bar + Recent Orders + System Health */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Top Products Horizontal Bar */}
        <div className="admin-card p-6 xl:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-chocolate">Top Bestsellers</h3>
              <p className="text-xs text-chocolate/55">Highest revenue creations</p>
            </div>
            <button onClick={() => onNavigate('products')} className="text-xs font-semibold text-coffee hover:text-gold-dark">
              View All <i className="fa-solid fa-arrow-right text-[10px]" />
            </button>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe2d2" horizontal={false} />
                <XAxis type="number" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                <YAxis type="category" dataKey="name" width={125} fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip currency />} />
                <Bar dataKey="revenue" fill="#5A2A0A" radius={[0, 10, 10, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Orders Preview */}
        <div className="admin-card p-6 xl:col-span-7 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-chocolate">Recent Orders</h3>
              <p className="text-xs text-chocolate/55">Latest customer orders requiring fulfillment</p>
            </div>
            <button onClick={() => onNavigate('orders')} className="text-xs font-semibold text-coffee hover:text-gold-dark">
              All Orders <i className="fa-solid fa-arrow-right text-[10px]" />
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-chocolate/10 text-[10px] font-bold uppercase tracking-wider text-coffee">
                  <th className="pb-2.5">Order #</th>
                  <th className="pb-2.5">Customer</th>
                  <th className="pb-2.5">Amount</th>
                  <th className="pb-2.5">Status</th>
                  <th className="pb-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-chocolate/8">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="hover:bg-cream-soft/70">
                    <td className="py-3 font-bold text-chocolate">{o.orderNumber}</td>
                    <td className="py-3 text-chocolate/75">{o.customer?.user?.name || 'Guest'}</td>
                    <td className="py-3 font-semibold text-chocolate">{formatINR(o.totalAmount)}</td>
                    <td className="py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[o.status] || 'bg-cream'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => onSelectOrder(o)}
                        className="rounded-lg bg-chocolate px-2.5 py-1 text-[10px] font-semibold text-gold hover:bg-coffee"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Integration Status Strip */}
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-chocolate/10 pt-3.5 text-[11px]">
            {[
              { name: 'PostgreSQL', ok: true },
              { name: 'Razorpay', ok: Boolean(integrations.razorpayConfigured), sandbox: !integrations.razorpayConfigured },
              { name: 'Shiprocket', ok: Boolean(integrations.shiprocketConfigured), sandbox: !integrations.shiprocketConfigured },
            ].map((sys) => (
              <div key={sys.name} className="flex items-center justify-center gap-1.5 rounded-xl bg-cream-soft px-2 py-2 font-semibold text-chocolate/80">
                <span className={`h-2 w-2 rounded-full ${sys.ok ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                <span>{sys.name}</span>
                {sys.sandbox && <span className="text-[9px] text-amber-800 uppercase">Sandbox</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
