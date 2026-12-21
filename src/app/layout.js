import './globals.css';
import AdminProviders from '@/components/AdminProviders';

export const metadata = {
  title: 'CASA DELIGHTS | Admin Command Center',
  description: 'Operations, catalog, orders, Razorpay & Shiprocket management console.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AdminProviders>{children}</AdminProviders>
      </body>
    </html>
  );
}
