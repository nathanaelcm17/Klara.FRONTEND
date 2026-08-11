import { useState } from 'react';
import { Button, Card, formatDOP } from '@klara/ui';
import { ShoppingBag } from 'lucide-react';
import { usePosStore } from '../../stores/pos.store';
import { useConfigStore } from '../../stores/config.store';
import { OrderLineItem } from './OrderLineItem';
import { PrioritySelector } from './PrioritySelector';
import { ConfirmOrderModal } from './ConfirmOrderModal';

export function OrderSidebar() {
  const [showConfirm, setShowConfirm] = useState(false);
  const orderLines = usePosStore(s => s.orderLines);
  const customer = usePosStore(s => s.selectedCustomer);
  const getSubtotal = usePosStore(s => s.getSubtotal);
  const getItbis = usePosStore(s => s.getItbis);
  const getTotal = usePosStore(s => s.getTotal);
  const showPrioritySelector = useConfigStore(s => s.hasFeature('showPrioritySelector'));
  const orderLabel = useConfigStore(s => s.getLabel('orderLabel')) || 'Orden';

  return (
    <div className="flex flex-col h-full gap-4">
      <Card className="flex-1 overflow-y-auto flex flex-col gap-2" padding>
        <h2 className="text-subhead text-slate-950 mb-1">{orderLabel}</h2>
        {orderLines.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2 py-10">
            <ShoppingBag size={28} />
            <p className="text-caption">Agrega servicios del catálogo</p>
          </div>
        ) : (
          orderLines.map(line => <OrderLineItem key={line.lineId} line={line} />)
        )}
      </Card>

      {showPrioritySelector && <PrioritySelector />}

      <Card padding>
        <div className="flex flex-col gap-1 text-body">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span>{formatDOP(getSubtotal())}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>ITBIS</span>
            <span>{formatDOP(getItbis())}</span>
          </div>
          <div className="flex justify-between text-heading text-slate-950 mt-1">
            <span>Total</span>
            <span>{formatDOP(getTotal())}</span>
          </div>
        </div>
        <Button
          id="confirm-order-button"
          className="w-full mt-4"
          size="lg"
          disabled={!customer || orderLines.length === 0}
          onClick={() => setShowConfirm(true)}
        >
          Confirmar {orderLabel.toLowerCase()}
        </Button>
      </Card>

      <ConfirmOrderModal open={showConfirm} onClose={() => setShowConfirm(false)} />
    </div>
  );
}
