'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
} from 'recharts';
import { adminApi, formatINR, exportToCsv } from '@/lib/api';
import { useAdminAuth } from '@/components/AdminProviders';
import DataTable from '@/components/DataTable';
import Drawer from '@/components/Drawer';

const NAV_ITEMS = [
  { id: 'overview', label: 'Analytics', icon: 'fa-chart-line' },
  { id: 'orders', label: 'Orders', icon: 'fa-box-open' },
  { id: 'products', label: 'Products', icon: 'fa-cookie-bite' },
  { id: 'categories', label: 'Categories', icon: 'fa-layer-group' },
  { id: 'inventory', label: 'Inventory', icon: 'fa-warehouse' },
  { id: 'customers', label: 'Customers', icon: 'fa-users' },
  { id: 'coupons', label: 'Coupons', icon: 'fa-tags' },
  { id: 'banners', label: 'Banners', icon: 'fa-images' },
  { id: 'reviews', label: 'Reviews', icon: 'fa-star' },
  { id: 'campaigns', label: 'Marketing', icon: 'fa-bullhorn' },
  { id: 'shipments', label: 'Shiprocket', icon: 'fa-truck-fast' },
  { id: 'payments', label: 'Razorpay', icon: 'fa-credit-card' },
  { id: 'users', label: 'Users & Roles', icon: 'fa-user-shield' },
  { id: 'notifications', label: 'Notifications', icon: 'fa-bell' },
  { id: 'audit', label: 'Audit Logs', icon: 'fa-clipboard-list' },
  { id: 'settings', label: 'Settings', icon: 'fa-gear' },
];

const STATUS_BADGE = {
  PENDING: 'bg-amber-100 text-amber-900',
  CONFIRMED: 'bg-blue-100 text-blue-900',
  PREPARING: 'bg-purple-100 text-purple-900',
  PACKED: 'bg-indigo-100 text-indigo-900',
  SHIPPED: 'bg-sky-100 text-sky-900',
  DELIVERED: 'bg-emerald-100 text-emerald-900',
  CAPTURED: 'bg-emerald-100 text-emerald-900',
  CANCELLED: 'bg-red-100 text-red-900',
  FAILED: 'bg-red-100 text-red-900',
  REFUNDED: 'bg-slate-200 text-slate-800',
};

export default function AdminDashboardPage() {
  const { user, ready, login, logout, toast } = useAdminAuth();
  const qc = useQueryClient();
  const [section, setSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('admin@casadelights.in');
  const [loginPass, setLoginPass] = useState('CasaAdmin@2026');
  const [loginErr, setLoginErr] = useState('');

  // Drawers
  const [productDrawer, setProductDrawer] = useState(false);
  const [couponDrawer, setCouponDrawer] = useState(false);
  const [categoryDrawer, setCategoryDrawer] = useState(false);
  const [bannerDrawer, setBannerDrawer] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Forms
  const [productForm, setProductForm] = useState({
    name: '', slug: '', shortDesc: '', description: '', categoryId: '', basePrice: 499,
    sku: 'CD-NEW-01', variantName: 'Box of 4', stock: 50, imageUrl: '/images/choco-chunk.jpg', badge: 'New',
  });
  const [couponForm, setCouponForm] = useState({
    code: '', description: '', discountType: 'PERCENTAGE', discountValue: 15, minOrderValue: 599,
  });
  const [catForm, setCatForm] = useState({ name: '', slug: '', description: '', imageUrl: '/images/choco-chunk.jpg' });
  const [bannerForm, setBannerForm] = useState({ title: '', subtitle: '', ctaText: 'Shop Now', ctaLink: '/shop', imageUrl: '/images/hero-cookies.jpg', placement: 'HERO' });
  const [notifForm, setNotifForm] = useState({ title: '', message: '', type: 'PROMO' });

  // Queries
  const enabled = Boolean(user);
  const analyticsQ = useQuery({ queryKey: ['admin-analytics'], queryFn: () => adminApi('/admin/analytics'), enabled });
  const ordersQ = useQuery({ queryKey: ['admin-orders'], queryFn: () => adminApi('/orders?limit=50'), enabled });
  const productsQ = useQuery({ queryKey: ['admin-products'], queryFn: () => adminApi('/products?all=true&limit=100'), enabled });
  const categoriesQ = useQuery({ queryKey: ['admin-categories'], queryFn: () => adminApi('/categories?all=true'), enabled });
  const inventoryQ = useQuery({ queryKey: ['admin-inventory'], queryFn: () => adminApi('/inventory?limit=100'), enabled });
  const customersQ = useQuery({ queryKey: ['admin-customers'], queryFn: () => adminApi('/admin/customers?limit=50'), enabled });
  const couponsQ = useQuery({ queryKey: ['admin-coupons'], queryFn: () => adminApi('/coupons'), enabled });
  const bannersQ = useQuery({ queryKey: ['admin-banners'], queryFn: () => adminApi('/banners?all=true'), enabled });
  const reviewsQ = useQuery({ queryKey: ['admin-reviews'], queryFn: () => adminApi('/reviews?all=true'), enabled });
  const campaignsQ = useQuery({ queryKey: ['admin-campaigns'], queryFn: () => adminApi('/admin/campaigns'), enabled });
  const shipmentsQ = useQuery({ queryKey: ['admin-shipments'], queryFn: () => adminApi('/shipments?limit=50'), enabled });
  const paymentsQ = useQuery({ queryKey: ['admin-payments'], queryFn: () => adminApi('/payments?limit=50'), enabled });
  const usersQ = useQuery({ queryKey: ['admin-users'], queryFn: () => adminApi('/admin/users'), enabled });
  const rolesQ = useQuery({ queryKey: ['admin-roles'], queryFn: () => adminApi('/admin/roles'), enabled });
  const auditQ = useQuery({ queryKey: ['admin-audit'], queryFn: () => adminApi('/admin/audit-logs?limit=50'), enabled });
  const settingsQ = useQuery({ queryKey: ['admin-settings'], queryFn: () => adminApi('/admin/settings'), enabled });

  // Mutations
  const updateOrderStatus = useMutation({
    mutationFn: ({ id, status }) => adminApi(`/orders/${id}/status`, { method: 'PATCH', body: { status } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['admin-analytics'] });
      toast('Order status updated');
      setSelectedOrder(null);
    },
    onError: (e) => toast(e.message, 'error'),
  });

  const createShipment = useMutation({
    mutationFn: (orderId) => adminApi('/shipments/create', { method: 'POST', body: { orderId } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-shipments'] });
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast('Shiprocket shipment & AWB created!');
    },
    onError: (e) => toast(e.message, 'error'),
  });

  const refundPayment = useMutation({
    mutationFn: (paymentId) => adminApi(`/payments/${paymentId}/refund`, { method: 'POST', body: { reason: 'Admin initiated refund' } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-payments'] });
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast('Refund processed successfully');
    },
    onError: (e) => toast(e.message, 'error'),
  });

  const adjustInventory = useMutation({
    mutationFn: ({ variantId, change }) =>
      adminApi(`/inventory/${variantId}/adjust`, { method: 'POST', body: { change, reason: 'Manual restock adjustment' } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-inventory'] });
      qc.invalidateQueries({ queryKey: ['admin-analytics'] });
      toast('Stock adjusted');
    },
    onError: (e) => toast(e.message, 'error'),
  });

  const createProduct = async (e) => {
    e.preventDefault();
    try {
      const catId = productForm.categoryId || categoriesQ.data?.data?.[0]?.id;
      await adminApi('/products', {
        method: 'POST',
        body: {
          name: productForm.name,
          slug: productForm.slug || productForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          shortDesc: productForm.shortDesc,
          description: productForm.description || productForm.shortDesc,
          categoryId: catId,
          basePrice: Number(productForm.basePrice),
          badge: productForm.badge || null,
          images: [{ url: productForm.imageUrl, isPrimary: true }],
          variants: [{ name: productForm.variantName, sku: productForm.sku, price: Number(productForm.basePrice), stock: Number(productForm.stock) }],
        },
      });
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['admin-inventory'] });
      setProductDrawer(false);
      toast('Product created!');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const createCoupon = async (e) => {
    e.preventDefault();
    try {
      await adminApi('/coupons', { method: 'POST', body: couponForm });
      qc.invalidateQueries({ queryKey: ['admin-coupons'] });
      setCouponDrawer(false);
      toast('Coupon created!');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const createCategory = async (e) => {
    e.preventDefault();
    try {
      await adminApi('/categories', {
        method: 'POST',
        body: { ...catForm, slug: catForm.slug || catForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
      });
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      setCategoryDrawer(false);
      toast('Category created!');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const createBanner = async (e) => {
    e.preventDefault();
    try {
      await adminApi('/banners', { method: 'POST', body: bannerForm });
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
      setBannerDrawer(false);
      toast('Banner published!');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const toggleSetting = async (setting) => {
    try {
      await adminApi('/admin/settings', {
        method: 'PUT',
        body: { settings: [{ key: setting.key, value: !setting.value, group: setting.group, isPublic: setting.isPublic }] },
      });
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      toast(`Updated ${setting.key}`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const sendBroadcast = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi('/admin/notifications/broadcast', { method: 'POST', body: notifForm });
      toast(res.message);
      setNotifForm({ title: '', message: '', type: 'PROMO' });
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  // Columns
  const orderCols = useMemo(() => [
    { header: 'Order #', accessorKey: 'orderNumber', cell: ({ row }) => <span className="font-bold text-chocolate">{row.original.orderNumber}</span> },
    { header: 'Customer', accessorFn: (r) => r.customer?.user?.name || 'Guest' },
    { header: 'Amount', accessorKey: 'totalAmount', cell: ({ row }) => <span className="font-semibold">{formatINR(row.original.totalAmount)}</span> },
    { header: 'Payment', accessorKey: 'paymentStatus', cell: ({ row }) => <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[row.original.paymentStatus] || 'bg-cream'}`}>{row.original.paymentStatus}</span> },
    { header: 'Status', accessorKey: 'status', cell: ({ row }) => <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[row.original.status] || 'bg-cream'}`}>{row.original.status}</span> },
    {
      header: 'Actions',
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button onClick={() => setSelectedOrder(row.original)} className="rounded-lg bg-chocolate px-2.5 py-1 text-xs font-semibold text-gold hover:bg-coffee">
            Manage
          </button>
          {!row.original.shipment && row.original.status !== 'CANCELLED' && (
            <button onClick={() => createShipment.mutate(row.original.id)} className="rounded-lg border border-gold px-2.5 py-1 text-xs font-semibold text-coffee hover:bg-gold/20">
              Ship
            </button>
          )}
        </div>
      ),
    },
  ], []);

  const productCols = useMemo(() => [
    {
      header: 'Product',
      accessorKey: 'name',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <img src={row.original.images?.[0]?.url || '/images/choco-chunk.jpg'} alt="" className="h-10 w-10 rounded-lg object-cover" />
          <div>
            <div className="font-semibold text-chocolate">{row.original.name}</div>
            <div className="text-[11px] text-chocolate/55">{row.original.category?.name}</div>
          </div>
        </div>
      ),
    },
    { header: 'Price', accessorKey: 'basePrice', cell: ({ row }) => formatINR(row.original.basePrice) },
    { header: 'Variants', accessorFn: (r) => `${r.variants?.length || 0} sizes` },
    { header: 'Rating', accessorFn: (r) => `${Number(r.ratingAvg || 4.9).toFixed(1)} ★` },
    { header: 'Status', accessorFn: (r) => (r.isActive ? 'Active' : 'Archived'), cell: ({ getValue }) => <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">{getValue()}</span> },
  ], []);

  const inventoryCols = useMemo(() => [
    { header: 'SKU', accessorFn: (r) => r.variant?.sku },
    { header: 'Product', accessorFn: (r) => `${r.variant?.product?.name} (${r.variant?.name})` },
    { header: 'On Hand', accessorKey: 'quantity', cell: ({ row }) => <span className="font-bold">{row.original.quantity}</span> },
    { header: 'Reserved', accessorKey: 'reservedQty' },
    {
      header: 'Health',
      id: 'health',
      cell: ({ row }) => {
        const avail = row.original.quantity - row.original.reservedQty;
        const low = avail <= row.original.lowStockThreshold;
        return <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${low ? 'bg-red-100 text-red-900' : 'bg-emerald-100 text-emerald-900'}`}>{low ? 'Low Stock' : 'Healthy'}</span>;
      },
    },
    {
      header: 'Quick Restock',
      id: 'restock',
      cell: ({ row }) => (
        <div className="flex gap-1.5">
          <button onClick={() => adjustInventory.mutate({ variantId: row.original.variantId, change: 10 })} className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white">+10</button>
          <button onClick={() => adjustInventory.mutate({ variantId: row.original.variantId, change: 25 })} className="rounded-lg bg-chocolate px-2.5 py-1 text-xs font-semibold text-gold">+25</button>
        </div>
      ),
    },
  ], []);

  if (!ready) return <div className="min-h-screen flex items-center justify-center text-chocolate">Loading Command Center...</div>;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-chocolate-deep p-4">
        <div className="w-full max-w-md rounded-3xl border border-gold/40 bg-cream-soft p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-chocolate text-gold shadow-lg">
              <i className="fa-solid fa-cookie-bite text-2xl" />
            </div>
            <h1 className="font-display text-2xl font-bold text-chocolate">CASA DELIGHTS</h1>
            <p className="text-xs uppercase tracking-[0.2em] text-coffee mt-1">Admin Command Center</p>
          </div>
          {loginErr && <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">{loginErr}</div>}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoginErr('');
              try {
                await login(loginEmail, loginPass);
              } catch (err) {
                setLoginErr(err.message);
              }
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-xs font-bold text-coffee">Admin Email</label>
              <input value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} type="email" required className="mt-1 w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-coffee">Password</label>
              <input value={loginPass} onChange={(e) => setLoginPass(e.target.value)} type="password" required className="mt-1 w-full rounded-xl border border-chocolate/20 bg-white px-4 py-3 text-sm" />
            </div>
            <button type="submit" className="btn-gold w-full py-3.5">Sign In to Console</button>
          </form>
        </div>
      </div>
    );
  }

  const analytics = analyticsQ.data?.data;
  const kpis = analytics?.kpis || {};

  return (
    <div className="min-h-screen flex bg-[#f6efe6]">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-chocolate-deep text-cream flex flex-col transition-transform lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 border-b border-gold/20 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold bg-coffee text-gold">
            <i className="fa-solid fa-cookie-bite" />
          </div>
          <div>
            <div className="font-display text-sm font-bold tracking-[0.14em] text-cream">CASA DELIGHTS</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-gold">Admin Console</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => { setSection(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                section === item.id
                  ? 'bg-gold text-chocolate-deep font-semibold shadow'
                  : 'text-cream/80 hover:bg-coffee/60 hover:text-cream'
              }`}
            >
              <i className={`fa-solid ${item.icon} w-4 text-center`} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="border-t border-gold/20 p-4 flex items-center justify-between text-xs">
          <div className="truncate">
            <div className="font-semibold text-cream truncate">{user.name}</div>
            <div className="text-gold/80">{user.role}</div>
          </div>
          <button onClick={logout} title="Logout" className="text-cream/60 hover:text-gold">
            <i className="fa-solid fa-right-from-bracket" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-chocolate/10 bg-white/90 backdrop-blur px-6 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen((v) => !v)} className="lg:hidden rounded-lg border border-chocolate/20 px-2.5 py-1.5 text-chocolate">
              <i className="fa-solid fa-bars" />
            </button>
            <h1 className="font-display text-xl font-bold text-chocolate">
              {NAV_ITEMS.find((n) => n.id === section)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-semibold text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              PostgreSQL Connected
            </span>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7 space-y-6">
          {/* OVERVIEW */}
          {section === 'overview' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ['Total Revenue', formatINR(kpis.totalRevenue), 'fa-indian-rupee-sign', 'text-gold-dark'],
                  ['Total Orders', kpis.totalOrders ?? 0, 'fa-bag-shopping', 'text-coffee'],
                  ['Customers', kpis.totalCustomers ?? 0, 'fa-users', 'text-emerald-800'],
                  ['Low Stock Alerts', kpis.lowStockCount ?? 0, 'fa-triangle-exclamation', 'text-red-700'],
                ].map(([label, val, icon, color]) => (
                  <div key={label} className="admin-card p-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-chocolate/55">{label}</p>
                      <p className="mt-1 font-display text-2xl font-bold text-chocolate">{val}</p>
                    </div>
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-cream ${color}`}>
                      <i className={`fa-solid ${icon} text-lg`} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <div className="admin-card p-6 lg:col-span-2">
                  <h3 className="font-display text-lg font-bold text-chocolate mb-4">Revenue Trend (Last 30 Days)</h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics?.salesSeries || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ead6c1" />
                        <XAxis dataKey="date" stroke="#5a2a0a" fontSize={12} />
                        <YAxis stroke="#5a2a0a" fontSize={12} />
                        <Tooltip />
                        <Area type="monotone" dataKey="revenue" stroke="#321708" strokeWidth={2.5} fill="#D9A441" fillOpacity={0.35} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="admin-card p-6">
                  <h3 className="font-display text-lg font-bold text-chocolate mb-4">Top Bestsellers</h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={(analytics?.topProducts || []).slice(0, 5)} layout="vertical">
                        <XAxis type="number" fontSize={11} />
                        <YAxis type="category" dataKey="name" width={110} fontSize={10} />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#5A2A0A" radius={[0, 8, 8, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ORDERS */}
          {section === 'orders' && (
            <DataTable
              columns={orderCols}
              data={ordersQ.data?.data?.items || []}
              searchPlaceholder="Search order #, customer..."
              onExport={() =>
                exportToCsv('casa-orders.csv', (ordersQ.data?.data?.items || []).map((o) => ({
                  orderNumber: o.orderNumber,
                  customer: o.customer?.user?.name,
                  totalAmount: o.totalAmount,
                  paymentStatus: o.paymentStatus,
                  status: o.status,
                })))
              }
            />
          )}

          {/* PRODUCTS */}
          {section === 'products' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => setProductDrawer(true)} className="btn-gold">
                  <i className="fa-solid fa-plus" /> Add Product
                </button>
              </div>
              <DataTable columns={productCols} data={productsQ.data?.data?.items || []} searchPlaceholder="Search products..." />
            </div>
          )}

          {/* CATEGORIES */}
          {section === 'categories' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => setCategoryDrawer(true)} className="btn-gold"><i className="fa-solid fa-plus" /> New Category</button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {(categoriesQ.data?.data || []).map((c) => (
                  <div key={c.id} className="admin-card overflow-hidden">
                    <img src={c.imageUrl || '/images/choco-chunk.jpg'} alt={c.name} className="h-36 w-full object-cover" />
                    <div className="p-4">
                      <h4 className="font-display font-bold text-chocolate">{c.name}</h4>
                      <p className="text-xs text-chocolate/60 mt-1">{c._count?.products ?? 0} linked products</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INVENTORY */}
          {section === 'inventory' && (
            <DataTable columns={inventoryCols} data={inventoryQ.data?.data?.items || []} searchPlaceholder="Search SKU or product..." />
          )}

          {/* CUSTOMERS */}
          {section === 'customers' && (
            <DataTable
              columns={[
                { header: 'Customer', accessorFn: (r) => r.user?.name },
                { header: 'Email', accessorFn: (r) => r.user?.email },
                { header: 'Orders', accessorFn: (r) => r._count?.orders ?? 0 },
                { header: 'Total Spent', accessorFn: (r) => formatINR(r.totalSpent) },
                { header: 'Loyalty Points', accessorKey: 'loyaltyPoints' },
              ]}
              data={customersQ.data?.data?.items || []}
            />
          )}

          {/* COUPONS */}
          {section === 'coupons' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => setCouponDrawer(true)} className="btn-gold"><i className="fa-solid fa-plus" /> Create Coupon</button>
              </div>
              <DataTable
                columns={[
                  { header: 'Code', accessorKey: 'code', cell: ({ getValue }) => <span className="font-bold text-coffee">{getValue()}</span> },
                  { header: 'Discount', accessorFn: (r) => (r.discountType === 'PERCENTAGE' ? `${r.discountValue}%` : formatINR(r.discountValue)) },
                  { header: 'Min Order', accessorFn: (r) => formatINR(r.minOrderValue) },
                  { header: 'Used', accessorKey: 'usedCount' },
                  { header: 'Status', accessorFn: (r) => (r.isActive ? 'Active' : 'Disabled') },
                ]}
                data={couponsQ.data?.data || []}
              />
            </div>
          )}

          {/* BANNERS */}
          {section === 'banners' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => setBannerDrawer(true)} className="btn-gold"><i className="fa-solid fa-plus" /> Add Banner</button>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {(bannersQ.data?.data || []).map((b) => (
                  <div key={b.id} className="admin-card overflow-hidden">
                    <img src={b.imageUrl} alt={b.title} className="h-36 w-full object-cover" />
                    <div className="p-4">
                      <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-bold text-coffee">{b.placement}</span>
                      <h4 className="font-display font-bold text-chocolate mt-2">{b.title}</h4>
                      <p className="text-xs text-chocolate/65 mt-1 line-clamp-2">{b.subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {section === 'reviews' && (
            <DataTable
              columns={[
                { header: 'Product', accessorFn: (r) => r.product?.name },
                { header: 'Customer', accessorFn: (r) => r.customer?.user?.name },
                { header: 'Rating', accessorFn: (r) => `${r.rating} ★` },
                { header: 'Comment', accessorKey: 'comment' },
              ]}
              data={reviewsQ.data?.data || []}
            />
          )}

          {/* CAMPAIGNS */}
          {section === 'campaigns' && (
            <DataTable
              columns={[
                { header: 'Campaign', accessorKey: 'name' },
                { header: 'Channel', accessorKey: 'channel' },
                { header: 'Audience', accessorKey: 'audience' },
                { header: 'Status', accessorKey: 'status' },
                { header: 'Open Rate', accessorFn: (r) => `${r.openRate}%` },
              ]}
              data={campaignsQ.data?.data || []}
            />
          )}

          {/* SHIPROCKET */}
          {section === 'shipments' && (
            <DataTable
              columns={[
                { header: 'Order #', accessorFn: (r) => r.order?.orderNumber },
                { header: 'AWB Code', accessorKey: 'awbCode', cell: ({ getValue }) => <span className="font-mono font-bold text-coffee">{getValue() || '—'}</span> },
                { header: 'Courier', accessorKey: 'courierName' },
                { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-900">{getValue()}</span> },
                { header: 'Rate', accessorFn: (r) => formatINR(r.shippingRate) },
              ]}
              data={shipmentsQ.data?.data?.items || []}
            />
          )}

          {/* RAZORPAY */}
          {section === 'payments' && (
            <DataTable
              columns={[
                { header: 'Order #', accessorFn: (r) => r.order?.orderNumber },
                { header: 'Payment ID', accessorKey: 'providerPaymentId', cell: ({ getValue }) => <span className="font-mono text-xs">{getValue() || 'Pending'}</span> },
                { header: 'Amount', accessorFn: (r) => formatINR(r.amount) },
                { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[getValue()] || 'bg-cream'}`}>{getValue()}</span> },
                {
                  header: 'Action',
                  id: 'refund',
                  cell: ({ row }) =>
                    row.original.status === 'CAPTURED' ? (
                      <button onClick={() => refundPayment.mutate(row.original.id)} className="rounded-lg bg-red-700 px-2.5 py-1 text-xs font-semibold text-white">
                        Refund
                      </button>
                    ) : (
                      <span className="text-xs text-chocolate/40">—</span>
                    ),
                },
              ]}
              data={paymentsQ.data?.data?.items || []}
            />
          )}

          {/* USERS & ROLES */}
          {section === 'users' && (
            <div className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {(rolesQ.data?.data || []).map((r) => (
                  <div key={r.id} className="admin-card p-4">
                    <div className="text-xs font-bold text-coffee">{r.name}</div>
                    <div className="text-lg font-display font-bold text-chocolate mt-1">{r._count?.users ?? 0}</div>
                  </div>
                ))}
              </div>
              <DataTable
                columns={[
                  { header: 'Name', accessorKey: 'name' },
                  { header: 'Email', accessorKey: 'email' },
                  { header: 'Role', accessorFn: (r) => r.role?.name },
                  { header: 'Status', accessorKey: 'status' },
                ]}
                data={usersQ.data?.data || []}
              />
            </div>
          )}

          {/* NOTIFICATIONS */}
          {section === 'notifications' && (
            <form onSubmit={sendBroadcast} className="admin-card p-6 max-w-xl space-y-4">
              <h3 className="font-display text-xl font-bold text-chocolate">Broadcast Push / In-App Notification</h3>
              <input required placeholder="Notification title" value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} className="w-full rounded-xl border border-chocolate/20 px-4 py-2.5 text-sm" />
              <textarea required rows={3} placeholder="Message to all Casa Delights customers..." value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} className="w-full rounded-xl border border-chocolate/20 px-4 py-2.5 text-sm" />
              <button type="submit" className="btn-gold">Send Broadcast</button>
            </form>
          )}

          {/* AUDIT LOGS */}
          {section === 'audit' && (
            <DataTable
              columns={[
                { header: 'Time', accessorFn: (r) => new Date(r.createdAt).toLocaleString() },
                { header: 'Action', accessorKey: 'action', cell: ({ getValue }) => <span className="font-mono text-xs font-bold text-coffee">{getValue()}</span> },
                { header: 'Entity', accessorKey: 'entity' },
                { header: 'Actor', accessorFn: (r) => r.user?.email || 'System' },
              ]}
              data={auditQ.data?.data?.items || []}
            />
          )}

          {/* SETTINGS */}
          {section === 'settings' && (
            <div className="admin-card p-6 space-y-4 max-w-3xl">
              <h3 className="font-display text-xl font-bold text-chocolate">Store, Payment & App Settings</h3>
              <div className="divide-y divide-chocolate/10">
                {(settingsQ.data?.data || []).map((s) => (
                  <div key={s.key} className="flex items-center justify-between py-3 gap-4">
                    <div>
                      <div className="font-semibold text-sm text-chocolate">{s.key}</div>
                      <div className="text-xs text-chocolate/55 uppercase">{s.group}</div>
                    </div>
                    {typeof s.value === 'boolean' ? (
                      <button
                        onClick={() => toggleSetting(s)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold ${s.value ? 'bg-emerald-700 text-white' : 'bg-chocolate/15 text-chocolate'}`}
                      >
                        {s.value ? 'Enabled' : 'Disabled'}
                      </button>
                    ) : (
                      <span className="rounded-lg bg-cream px-3 py-1.5 text-xs font-medium text-chocolate max-w-xs truncate">
                        {String(s.value)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* RIGHT-SIDE DRAWERS */}
      <Drawer open={productDrawer} title="Add New Product" subtitle="Creates product, primary image & inventory" onClose={() => setProductDrawer(false)}>
        <form onSubmit={createProduct} className="space-y-4">
          <input required placeholder="Product Name" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <input required placeholder="Short Description" value={productForm.shortDesc} onChange={(e) => setProductForm({ ...productForm, shortDesc: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <textarea required rows={3} placeholder="Full Description" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <select value={productForm.categoryId} onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm">
            {(categoriesQ.data?.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" placeholder="Price (INR)" value={productForm.basePrice} onChange={(e) => setProductForm({ ...productForm, basePrice: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
            <input required type="number" placeholder="Initial Stock" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Variant Name" value={productForm.variantName} onChange={(e) => setProductForm({ ...productForm, variantName: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
            <input required placeholder="SKU" value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          </div>
          <input required placeholder="Image URL" value={productForm.imageUrl} onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <button type="submit" className="btn-gold w-full py-3">Save Product</button>
        </form>
      </Drawer>

      <Drawer open={couponDrawer} title="Create Coupon" onClose={() => setCouponDrawer(false)}>
        <form onSubmit={createCoupon} className="space-y-4">
          <input required placeholder="CODE (e.g. FESTIVE20)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <input placeholder="Description" value={couponForm.description} onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm">
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FIXED">Fixed Amount (₹)</option>
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" placeholder="Value" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
            <input required type="number" placeholder="Min Order" value={couponForm.minOrderValue} onChange={(e) => setCouponForm({ ...couponForm, minOrderValue: Number(e.target.value) })} className="rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          </div>
          <button type="submit" className="btn-gold w-full py-3">Publish Coupon</button>
        </form>
      </Drawer>

      <Drawer open={categoryDrawer} title="New Category" onClose={() => setCategoryDrawer(false)}>
        <form onSubmit={createCategory} className="space-y-4">
          <input required placeholder="Category Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <textarea placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <input placeholder="Image URL" value={catForm.imageUrl} onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <button type="submit" className="btn-gold w-full py-3">Create Category</button>
        </form>
      </Drawer>

      <Drawer open={bannerDrawer} title="New Homepage / App Banner" onClose={() => setBannerDrawer(false)}>
        <form onSubmit={createBanner} className="space-y-4">
          <input required placeholder="Banner Title" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <input placeholder="Subtitle" value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <select value={bannerForm.placement} onChange={(e) => setBannerForm({ ...bannerForm, placement: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm">
            <option value="HERO">Website Hero</option>
            <option value="PROMO">Promo Section</option>
            <option value="APP_HOME">Flutter App Home</option>
          </select>
          <input required placeholder="Image URL" value={bannerForm.imageUrl} onChange={(e) => setBannerForm({ ...bannerForm, imageUrl: e.target.value })} className="w-full rounded-xl border border-chocolate/20 bg-white px-4 py-2.5 text-sm" />
          <button type="submit" className="btn-gold w-full py-3">Publish Banner</button>
        </form>
      </Drawer>

      <Drawer open={Boolean(selectedOrder)} title={selectedOrder?.orderNumber || 'Order'} subtitle="Update order status & fulfillment" onClose={() => setSelectedOrder(null)}>
        {selectedOrder && (
          <div className="space-y-5">
            <div className="rounded-xl bg-white border border-chocolate/10 p-4 text-sm space-y-1">
              <div className="font-bold text-chocolate">{selectedOrder.customer?.user?.name}</div>
              <div className="text-xs text-chocolate/65">{selectedOrder.customer?.user?.email}</div>
              <div className="font-bold text-coffee pt-2">{formatINR(selectedOrder.totalAmount)} ({selectedOrder.paymentMethod})</div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-coffee mb-2">Update Status</p>
              <div className="grid grid-cols-2 gap-2">
                {['CONFIRMED', 'PREPARING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => updateOrderStatus.mutate({ id: selectedOrder.id, status: st })}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      selectedOrder.status === st ? 'bg-gold border-gold text-chocolate-deep' : 'bg-white border-chocolate/15 hover:border-gold'
                    }`}
                  >
                    {st.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
