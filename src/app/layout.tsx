import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
  title: 'SPACCA — Italian Restaurant',
  description:
    'Order fresh, authentic Italian food for delivery. Fast, simple, and no account required. Cash on delivery.',
  keywords: ['SPACCA', 'Italian restaurant', 'food delivery', 'order online', 'pizza', 'pasta'],
  openGraph: {
    title: 'SPACCA — Italian Restaurant',
    description: 'Order fresh Italian food online. Cash on delivery.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="min-h-full antialiased" suppressHydrationWarning>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3000,
            style: {
              fontFamily: 'var(--font-sans)',
              borderRadius: '12px',
              background: '#1e1e24',
              color: '#f8f5f0',
            },
            success: {
              iconTheme: { primary: '#ef9a0c', secondary: '#1e1e24' },
            },
          }}
        />
      </body>
    </html>
  );
}
