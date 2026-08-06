import { fetchMenu, fetchFeaturedItems } from '@/lib/actions/menu';
import { MenuCard } from '@/components/storefront/MenuCard';
import { FeaturedItems } from '@/components/storefront/FeaturedItems';
import { CategoryNav } from '@/components/storefront/CategoryNav';
import { CosmicHero } from '@/components/storefront/CosmicHero';
import { ScrollReveal } from '@/components/storefront/ScrollReveal';

export const revalidate = 60;

export default async function HomePage() {
  const [menu, featured] = await Promise.all([
    fetchMenu(),
    fetchFeaturedItems(),
  ]);

  return (
    <>
      {/* Cosmic Hero Section */}
      <CosmicHero />

      {/* Featured Items */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-8 pb-0">
          <FeaturedItems items={featured} />
        </section>
      )}

      {/* Category Navigation */}
      <CategoryNav categories={menu.map((cat) => ({ ...cat, items: [] }))} />

      {/* Menu by Category — wrapped in ScrollReveal so the IntersectionObserver
          is wired by a client component while page.tsx stays a server component */}
      <ScrollReveal>
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-16">
          {menu.map((category, idx) => (
            <section
              key={category.id}
              className="mb-16 scroll-fade"
              id={`category-${category.slug}`}
              aria-labelledby={`heading-${category.slug}`}
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
            {/* Category heading with brand underline */}
            <div className="mb-6">
              <h3
                id={`heading-${category.slug}`}
                className="inline-block text-3xl"
                style={{
                  fontFamily: 'Fredoka One, sans-serif',
                  fontWeight: 400,
                  color: '#311B92',
                }}
              >
                {category.name}
              </h3>
              {/* Brand yellow underline */}
              <div
                className="mt-2 h-1 w-24 rounded-full"
                style={{
                  background: 'linear-gradient(90deg, #FFD54F, rgba(255,213,79,0.3))',
                }}
              />
            </div>

            {category.description && (
              <p className="mb-4 text-sm" style={{ color: 'rgba(26,35,126,0.55)', fontFamily: 'Cairo, sans-serif' }}>
                {category.description}
              </p>
            )}

            {category.items.length === 0 ? (
              <p
                className="text-center text-sm"
                style={{ color: 'rgba(26,35,126,0.55)', fontFamily: 'Cairo, sans-serif', lineHeight: 1.7 }}
              >
                لا توجد أصناف متاحة في هذا القسم حالياً
                <span
                  style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: 12, color: 'rgba(26,35,126,0.4)', marginTop: 4 }}
                >
                  No items available in this category right now
                </span>
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {category.items.map((item) => (
                  <MenuCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>
          ))}
        </div>
      </ScrollReveal>
    </>
  );
}
