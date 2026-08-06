import { fetchMenuItem } from '@/lib/actions/menu';
import { ProductImageCarousel } from '@/components/storefront/ProductImageCarousel';
import { AddToCartButton } from '@/components/storefront/AddToCartButton';
import { notFound } from 'next/navigation';

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const item = await fetchMenuItem(slug);

  if (!item) {
    notFound();
  }

  const displayPrice = item.base_price - (item.base_price * item.discount_percentage) / 100;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Carousel */}
        <div>
          <ProductImageCarousel images={item.images} alt={item.name} />
        </div>

        {/* Product Details */}
        <div>
          <div className="mb-4">
            {item.category && (
              <p className="text-sm font-medium" style={{ color: '#E53935', fontFamily: 'Inter, sans-serif' }}>
                {typeof item.category === 'object' ? item.category.name : 'Menu Item'}
              </p>
            )}
            <h1
              style={{
                fontFamily: 'Fredoka One, sans-serif',
                fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
                fontWeight: 400,
                color: '#1A237E',
                lineHeight: 1.15,
                marginTop: 4,
              }}
            >
              {item.name}
            </h1>
          </div>

          {item.is_featured && (
            <div className="mb-4 inline-block rounded-full bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-800">
              ⭐ Featured This Week
            </div>
          )}

          {item.description && (
            <p
              className="mb-6 text-lg"
              style={{ color: 'rgba(26,35,126,0.65)', fontFamily: 'Cairo, sans-serif', lineHeight: 1.65 }}
            >
              {item.description}
            </p>
          )}

          {/* Price */}
          <div className="mb-8">
            <div className="flex items-baseline gap-3">
              <span className="font-heading text-3xl font-bold text-brand-primary">
                L.E. {displayPrice.toFixed(2)}
              </span>
              {item.discount_percentage > 0 && (
                <>
                  <span className="text-lg text-stone-400 line-through">
                    L.E. {item.base_price.toFixed(2)}
                  </span>
                  <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-600">
                    {item.discount_percentage}% OFF
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Add to Cart / Configurator */}
          <AddToCartButton item={item} />

          {/* Additional Info Grid */}
          <div className="mt-8 space-y-4">
            {/* Preparation Time */}
            {item.preparation_time && (
              <div className="flex items-center gap-3 rounded-lg bg-stone-50 px-4 py-3">
                <span className="text-lg">⏱️</span>
                <p className="text-sm text-stone-600">
                  <span className="font-medium">Preparation Time:</span> {item.preparation_time} mins
                </p>
              </div>
            )}

            {/* Calories */}
            {(item as any).calories && (
              <div className="flex items-center gap-3 rounded-lg bg-stone-50 px-4 py-3">
                <span className="text-lg">🔥</span>
                <p className="text-sm text-stone-600">
                  <span className="font-medium">Calories:</span> {(item as any).calories} kcal
                </p>
              </div>
            )}

            {/* Ingredients */}
            {(item as any).ingredients && (
              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <h2 className="mb-2 text-base font-semibold text-stone-900">🧂 Ingredients</h2>
                <p className="text-sm leading-relaxed text-stone-600">{(item as any).ingredients}</p>
              </div>
            )}

            {/* Allergens */}
            {(item as any).allergens && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                <h2 className="mb-2 text-base font-semibold text-amber-900">⚠️ Allergen Information</h2>
                <p className="text-sm leading-relaxed text-amber-800">{(item as any).allergens}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
