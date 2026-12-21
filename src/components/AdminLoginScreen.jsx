'use client';

import { useState } from 'react';

export default function AdminLoginScreen({ onLogin }) {
  const [email, setEmail] = useState('admin@casadelights.in');
  const [password, setPassword] = useState('CasaAdmin@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onLogin(email.trim(), password);
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('admin@casadelights.in');
    setPassword('CasaAdmin@2026');
    setError('');
  };

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-12 bg-cream-soft">
      {/* Left Editorial Brand Panel */}
      <div className="relative hidden lg:flex lg:col-span-7 flex-col justify-between overflow-hidden bg-chocolate-deep p-12 text-cream">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105 opacity-40"
          style={{ backgroundImage: "url('/images/hero-cookies.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-chocolate-deep/95 via-chocolate/80 to-coffee/70" />
        {/* Subtle Antique Gold Corner Frame */}
        <div className="pointer-events-none absolute inset-6 rounded-3xl border border-gold/25" />

        {/* Top Brand Crest */}
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/70 bg-coffee/80 text-gold shadow-lg backdrop-blur-sm">
            <i className="fa-solid fa-cookie-bite text-xl" />
          </div>
          <div>
            <div className="font-display text-xl font-bold tracking-[0.2em] text-cream leading-none">
              CASA DELIGHTS
            </div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.3em] text-gold-light">
              Executive Command Center
            </div>
          </div>
        </div>

        {/* Center Editorial Copy */}
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-chocolate-deep/50 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-light backdrop-blur-sm">
            <i className="fa-solid fa-shield-halved text-gold" />
            Internal Operations Portal
          </div>

          <h2 className="mt-6 font-display text-4xl xl:text-5xl font-bold leading-[1.12] text-cream">
            Orchestrate Every Batch, Order &amp;{' '}
            <span className="italic text-gold">Luxury Experience.</span>
          </h2>

          <p className="mt-5 text-sm leading-relaxed text-cream/75 max-w-lg">
            Real-time control across storefront inventory, Razorpay transactions, Shiprocket dispatch, marketing campaigns, and customer concierge — all synced to a single source of truth.
          </p>

          {/* Compact System Capability Pills */}
          <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
            {[
              { icon: 'fa-chart-line', title: 'Live Analytics', sub: 'Orders & LTV' },
              { icon: 'fa-credit-card', title: 'Razorpay', sub: 'Verified Payments' },
              { icon: 'fa-truck-fast', title: 'Shiprocket', sub: 'AWB & Tracking' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-gold/25 bg-chocolate-deep/55 p-4 backdrop-blur-sm"
              >
                <i className={`fa-solid ${item.icon} text-gold text-base`} />
                <div className="mt-2.5 text-xs font-bold text-cream">{item.title}</div>
                <div className="mt-0.5 text-[10px] text-cream/60">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="relative z-10 flex items-center justify-between text-[11px] text-cream/55">
          <span>© {new Date().getFullYear()} CASA DELIGHTS · Pali Hill Atelier, Mumbai</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            All Systems Operational
          </span>
        </div>
      </div>

      {/* Right Authentication Panel */}
      <div className="lg:col-span-5 flex flex-col justify-center items-center px-6 py-12 sm:px-10 bg-cream-soft">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-chocolate border border-gold/60 text-gold shadow">
              <i className="fa-solid fa-cookie-bite text-lg" />
            </div>
            <div>
              <div className="font-display text-lg font-bold tracking-[0.18em] text-chocolate leading-none">
                CASA DELIGHTS
              </div>
              <div className="text-[10px] uppercase tracking-[0.24em] text-coffee mt-0.5">
                Admin Console
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-chocolate/10 bg-white p-8 sm:p-9 shadow-[0_20px_50px_rgba(50,23,8,0.10)]">
            <div className="mb-7">
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold-dark">
                Welcome Back
              </span>
              <h1 className="mt-1.5 font-display text-3xl font-bold text-chocolate">
                Sign in to Admin
              </h1>
              <p className="mt-1.5 text-sm text-chocolate/65">
                Enter your authorized staff credentials to continue.
              </p>
              <div className="mt-4 h-px w-14 bg-gradient-to-r from-gold to-transparent" />
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
              >
                <i className="fa-solid fa-circle-exclamation mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-wider text-coffee mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <i className="fa-regular fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-chocolate/40 text-sm" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@casadelights.in"
                    className="w-full rounded-xl border border-chocolate/15 bg-cream-soft/50 py-3 pl-11 pr-4 text-sm text-chocolate placeholder:text-chocolate/35 transition focus:border-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/25"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-coffee mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <i className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-chocolate/40 text-sm" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-chocolate/15 bg-cream-soft/50 py-3 pl-11 pr-11 text-sm text-chocolate placeholder:text-chocolate/35 transition focus:border-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-chocolate/45 hover:text-coffee transition"
                  >
                    <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-chocolate/75 select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-chocolate"
                  />
                  <span>Keep session active</span>
                </label>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="font-semibold text-coffee hover:text-gold-dark transition"
                >
                  Use demo credentials
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-chocolate to-coffee px-5 py-3.5 text-sm font-semibold text-gold shadow-lg transition hover:from-coffee hover:to-chocolate active:scale-[0.99] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <i className="fa-solid fa-circle-notch animate-spin text-gold" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Command Center</span>
                    <i className="fa-solid fa-arrow-right text-xs" />
                  </>
                )}
              </button>
            </form>

            {/* Security Footer inside card */}
            <div className="mt-7 flex items-center justify-center gap-2 border-t border-chocolate/10 pt-5 text-[11px] text-chocolate/55">
              <i className="fa-solid fa-shield-halved text-gold-dark" />
              <span>Protected by JWT · Refresh Rotation · Role-Based Access</span>
            </div>
          </div>

          <p className="mt-6 text-center text-[11px] text-chocolate/50">
            Authorized CASA DELIGHTS personnel only. All login activity is audit-logged.
          </p>
        </div>
      </div>
    </div>
  );
}
