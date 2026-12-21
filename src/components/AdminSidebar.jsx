'use client';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { id: 'overview', label: 'Analytics', icon: 'fa-chart-line' },
      { id: 'orders', label: 'Orders', icon: 'fa-box-open', badgeKey: 'pendingOrders' },
    ],
  },
  {
    label: 'Catalog & Stock',
    items: [
      { id: 'products', label: 'Products', icon: 'fa-cookie-bite' },
      { id: 'categories', label: 'Categories', icon: 'fa-layer-group' },
      { id: 'inventory', label: 'Inventory', icon: 'fa-warehouse', badgeKey: 'lowStockCount', danger: true },
    ],
  },
  {
    label: 'Growth & Brand',
    items: [
      { id: 'customers', label: 'Customers', icon: 'fa-users' },
      { id: 'coupons', label: 'Coupons', icon: 'fa-tags' },
      { id: 'banners', label: 'Banners', icon: 'fa-images' },
      { id: 'reviews', label: 'Reviews', icon: 'fa-star' },
      { id: 'campaigns', label: 'Marketing', icon: 'fa-bullhorn' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { id: 'shipments', label: 'Shiprocket', icon: 'fa-truck-fast' },
      { id: 'payments', label: 'Razorpay', icon: 'fa-credit-card' },
      { id: 'notifications', label: 'Notifications', icon: 'fa-bell' },
    ],
  },
  {
    label: 'System',
    items: [
      { id: 'users', label: 'Users & Roles', icon: 'fa-user-shield' },
      { id: 'audit', label: 'Audit Logs', icon: 'fa-clipboard-list' },
      { id: 'settings', label: 'Settings', icon: 'fa-gear' },
    ],
  },
];

export default function AdminSidebar({
  section,
  setSection,
  sidebarOpen,
  setSidebarOpen,
  collapsed,
  setCollapsed,
  user,
  logout,
  badges = {},
}) {
  const initials = (user?.name || 'Admin')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-chocolate-deep/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-gradient-to-b from-chocolate-deep via-[#261106] to-chocolate-deep text-cream border-r border-gold/15 shadow-2xl transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'lg:w-20' : 'lg:w-68 w-68'}`}
        style={{ width: collapsed ? undefined : '16.75rem' }}
      >
        {/* Brand Header */}
        <div className={`flex items-center justify-between border-b border-gold/15 px-4 py-5 ${collapsed ? 'lg:justify-center lg:px-2' : ''}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/70 bg-gradient-to-br from-coffee to-chocolate text-gold shadow-[0_6px_18px_rgba(217,164,65,0.25)]">
              <i className="fa-solid fa-cookie-bite text-lg" />
            </div>
            <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <div className="font-display text-sm font-bold tracking-[0.16em] text-cream leading-none truncate">
                CASA DELIGHTS
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-gold-light/85">
                <span>Admin Console</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setCollapsed((v) => !v)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-gold/25 text-gold/80 hover:bg-gold hover:text-chocolate-deep transition ${
              collapsed ? 'absolute -right-3.5 top-6 bg-chocolate-deep shadow-md' : ''
            }`}
          >
            <i className={`fa-solid ${collapsed ? 'fa-chevron-right' : 'fa-chevron-left'} text-[10px]`} />
          </button>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-gold/25 text-gold"
          >
            <i className="fa-solid fa-xmark text-sm" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div
                className={`px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-gold/55 ${
                  collapsed ? 'lg:hidden' : ''
                }`}
              >
                {group.label}
              </div>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = section === item.id;
                  const count = item.badgeKey ? badges[item.badgeKey] || 0 : 0;

                  return (
                    <button
                      key={item.id}
                      title={collapsed ? item.label : undefined}
                      onClick={() => {
                        setSection(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`group relative w-full flex items-center rounded-xl text-sm font-medium transition-all duration-200 ${
                        collapsed ? 'lg:justify-center lg:px-0 lg:py-3 px-3.5 py-2.5' : 'px-3.5 py-2.5 gap-3'
                      } ${
                        active
                          ? 'bg-gradient-to-r from-gold/25 to-gold/5 text-gold-light border border-gold/35 shadow-sm'
                          : 'text-cream/75 hover:bg-white/5 hover:text-cream border border-transparent'
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gold" />
                      )}
                      <i
                        className={`fa-solid ${item.icon} w-4 text-center text-[13px] transition-colors ${
                          active ? 'text-gold' : 'text-cream/55 group-hover:text-gold-light'
                        }`}
                      />
                      <span className={`flex-1 text-left truncate ${collapsed ? 'lg:hidden' : ''}`}>
                        {item.label}
                      </span>
                      {count > 0 && !collapsed && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            item.danger
                              ? 'bg-red-500/20 text-red-200 border border-red-400/30'
                              : 'bg-gold/20 text-gold-light border border-gold/30'
                          }`}
                        >
                          {count}
                        </span>
                      )}
                      {count > 0 && collapsed && (
                        <span className="hidden lg:block absolute right-2.5 top-2 h-2 w-2 rounded-full bg-gold" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom User Profile Card */}
        <div className="border-t border-gold/15 p-3">
          <div
            className={`flex items-center gap-3 rounded-2xl border border-gold/20 bg-chocolate/65 p-3 ${
              collapsed ? 'lg:flex-col lg:p-2' : ''
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold to-gold-dark text-xs font-extrabold text-chocolate-deep shadow">
              {initials}
            </div>
            <div className={`flex-1 min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <div className="text-xs font-bold text-cream truncate">{user?.name}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-gold/80 truncate">
                {user?.role?.replace(/_/g, ' ')}
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              aria-label="Sign Out"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cream/15 text-cream/65 hover:border-gold hover:bg-gold hover:text-chocolate-deep transition"
            >
              <i className="fa-solid fa-right-from-bracket text-xs" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
