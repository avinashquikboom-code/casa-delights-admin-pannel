'use client';

export default function Drawer({ open, title, subtitle, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-chocolate-deep/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-cream-soft shadow-2xl border-l border-gold/30">
        <div className="flex items-center justify-between border-b border-chocolate/10 bg-chocolate px-6 py-4 text-cream">
          <div>
            <h3 className="font-display text-lg font-bold text-gold">{title}</h3>
            {subtitle && <p className="text-xs text-cream/70">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/40 text-gold hover:bg-gold hover:text-chocolate-deep transition"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
