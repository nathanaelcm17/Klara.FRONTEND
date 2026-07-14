import { CustomerSearch } from '../features/customers/CustomerSearch';
import { CustomerCard } from '../features/customers/CustomerCard';
import { CatalogGrid } from '../features/catalog/CatalogGrid';
import { OrderSidebar } from '../features/orders/OrderSidebar';

export function POSPage() {
  return (
    <div className="flex h-full gap-4 p-4">
      <div className="flex flex-col gap-4 w-[62%]">
        <CustomerSearch />
        <CustomerCard />
        <div className="flex-1 overflow-hidden">
          <CatalogGrid />
        </div>
      </div>
      <div className="w-[38%]">
        <OrderSidebar />
      </div>
    </div>
  );
}
