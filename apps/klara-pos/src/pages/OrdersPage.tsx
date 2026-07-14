import { OrderHistory } from '../features/orders/OrderHistory';

export function OrdersPage() {
  return (
    <div className="h-full overflow-y-auto">
      <OrderHistory />
    </div>
  );
}
