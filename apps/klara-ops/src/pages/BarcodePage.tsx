import { useState } from 'react';
import type { ProductionItem } from '@klara/api-client';
import { BarcodeScanner } from '../features/barcode/BarcodeScanner';
import { BarcodeResult } from '../features/barcode/BarcodeResult';

export function BarcodePage() {
  const [item, setItem] = useState<ProductionItem | null>(null);

  return (
    <div className="flex flex-col gap-4 p-4 h-full overflow-y-auto">
      <BarcodeScanner onFound={setItem} />
      {item && <BarcodeResult item={item} />}
    </div>
  );
}
