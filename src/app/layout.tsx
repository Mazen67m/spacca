import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
  title: 'On Public — اون بابلك | Burger Planet',
  description:
    'اطلب وجبتك المفضلة من اون بابلك — كوكب البرجر. توصيل سريع، دفع عند الاستلام. Order your favourite burger from On Public — Burger Planet. Fast delivery, cash on delivery.',
  keywords: [
    'On Public',
    'اون بابلك',
    'Burger Planet',
    'كوكب البرجر',
    'burger delivery',
    'fast food',
    'بنى سويف',
    'Beni Suef',
    'توصيل',
    'برجر',
  ],
  openGraph: {
    title: 'On Public — اون بابلك | Burger Planet',
    description: 'Order the best burgers in the galaxy. Fast delivery, cash on delivery.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="ltr" className="h-full" suppressHydrationWarning>
      <body className="min-h-full antialiased" suppressHydrationWarning>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3000,
            style: {
              fontFamily: 'var(--font-sans)',
              borderRadius: '12px',
              background: '#FFFFFF',
              color: '#1A237E',
              border: '1px solid rgba(49, 27, 146, 0.2)',
              boxShadow: '0 4px 16px rgba(49, 27, 146, 0.1)',
            },
            success: {
              iconTheme: { primary: '#311B92', secondary: '#FFFFFF' },
            },
            error: {
              iconTheme: { primary: '#E53935', secondary: '#FFFFFF' },
            },
          }}
        />
      </body>
    </html>
  );
}
