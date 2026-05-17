import { Header } from '@/components/storefront/Header';
import { CartDrawer } from '@/components/storefront/CartDrawer';
import { SplashScreen } from '@/components/storefront/SplashScreen';

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SplashScreen />
      <Header />
      <CartDrawer />
      <main>{children}</main>
    </>
  );
}
