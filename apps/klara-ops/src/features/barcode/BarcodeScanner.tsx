import { useRef, useState } from 'react';
import { Button, Input, klaraToast } from '@klara/ui';
import { ScanLine } from 'lucide-react';
import type { ProductionItem } from '@klara/api-client';
import { useBarcode } from './useBarcode';

interface BarcodeScannerProps {
  onFound: (item: ProductionItem) => void;
}

export function BarcodeScanner({ onFound }: BarcodeScannerProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { mutate, isPending } = useBarcode();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    mutate(value.trim(), {
      onSuccess: item => {
        onFound(item);
        setValue('');
        inputRef.current?.focus();
      },
      onError: () => klaraToast.error('Código no encontrado'),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        ref={inputRef}
        autoFocus
        icon={<ScanLine size={16} />}
        placeholder="Escanea o escribe el código de barras..."
        value={value}
        onChange={e => setValue(e.target.value)}
      />
      <Button type="submit" loading={isPending}>
        Buscar
      </Button>
    </form>
  );
}
