import { fetchMenu, fetchFeaturedItems } from '@/lib/actions/menu';
import { MenuCard } from '@/components/storefront/MenuCard';
import { FeaturedItems } from '@/components/storefront/FeaturedItems';
import { CategoryNav } from '@/components/storefront/CategoryNav';

export const revalidate = 60; // ISR: re-fetch every 60 seconds

export default async function HomePage() {
  const [menu, featured] = await Promise.all([
    fetchMenu(),
    fetchFeaturedItems(),
  ]);

  return (
    <>
      {/* Hero Section */}
      <section className="bg-brand-primary py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h1 className="font-heading text-5xl font-bold md:text-6xl">
            Authentic Italian Flavors
          </h1>
          <p className="mt-4 text-lg md:text-xl">
            Handcrafted dishes delivered fresh to your door — Cash on Delivery
          </p>
        </div>
      </section>

      {/* Featured Items */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12">
          <FeaturedItems items={featured} />
        </section>
      )}

      {/* Category Navigation */}
      <CategoryNav categories={menu.map((cat) => ({ ...cat, items: [] }))} />

      {/* Menu by Category */}
      <div className="mx-auto max-w-7xl px-4 py-12">
        {menu.map((category) => (
          <section key={category.id} className="mb-16" id={`category-${category.slug}`}>
            <h2 className="mb-6 font-heading text-3xl font-bold text-brand-secondary">
              {category.name}
            </h2>
            {category.description && (
              <p className="mb-4 text-stone-600">{category.description}</p>
            )}

            {category.items.length === 0 ? (
              <p className="text-center text-stone-400">No items available in this category</p>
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
    </>
  );
}
