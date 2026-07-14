import { useMutation } from '@tanstack/react-query';
import { operationsApi } from '@klara/api-client';

export function useBarcode() {
  return useMutation({
    mutationFn: (barcodeValue: string) => operationsApi.findByBarcode(barcodeValue),
  });
}
