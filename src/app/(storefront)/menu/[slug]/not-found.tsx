import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-lg border border-stone-200 bg-stone-50 p-8 text-center">
        <AlertCircle className="mx-auto mb-4 h-16 w-16 text-stone-400" />

        <h1 className="mb-2 font-heading text-3xl font-bold text-stone-900">
          Product Not Found
        </h1>

        <p className="mb-8 text-lg text-stone-600">
          Sorry, we couldn't find the product you're looking for. It may have been removed or is no longer available.
        </p>

        <Link
          href="/"
          className="inline-block rounded-full bg-brand-secondary py-3 px-8 font-medium text-white transition hover:bg-brand-primary"
        >
          Back to Menu
        </Link>
      </div>
    </div>
  );
}
