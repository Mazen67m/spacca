import { fetchAllOrders } from '@/lib/actions/allOrders';
import { AllOrdersTable } from '@/components/admin/AllOrdersTable';

export const revalidate = 0;

export default async function AllOrdersPage() {
  const orders = await fetchAllOrders({ limit: 200 });

  return (
    <div className="flex flex-col space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">All Orders</h1>
        <p className="text-sm text-stone-500 mt-1">
          Complete order history with live updates. Click any row to see items.
        </p>
      </div>

      <AllOrdersTable initialOrders={orders} />
    </div>
  );
}
