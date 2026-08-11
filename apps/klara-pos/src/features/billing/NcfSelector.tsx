import { useQuery } from '@tanstack/react-query';
import { billingConfigApi } from '@klara/api-client';
import { Select } from '@klara/ui';

interface NcfSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export function NcfSelector({ value, onChange }: NcfSelectorProps) {
  const { data: series } = useQuery({
    queryKey: ['billing-config', 'series'],
    queryFn: billingConfigApi.getSeries,
  });

  // Solo series de facturas/recibos, activas y con números disponibles.
  const options = (series ?? [])
    .filter(s => s.isActive && s.remaining > 0 && s.documentTypeCode !== 'B04' && s.documentTypeCode !== 'E34')
    .map(s => ({ value: s.fiscalSeriesId, label: `${s.documentTypeCode} — ${s.documentTypeLabel} (${s.remaining} disp.)` }));

  return (
    <Select
      label="Comprobante fiscal (NCF)"
      placeholder="Sin NCF (recibo interno)"
      value={value}
      onChange={e => onChange(e.target.value)}
      options={options}
    />
  );
}
