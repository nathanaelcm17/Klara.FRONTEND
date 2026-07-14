import { useQuery } from '@tanstack/react-query';
import { billingApi } from '@klara/api-client';
import { Select } from '@klara/ui';

interface NcfSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export function NcfSelector({ value, onChange }: NcfSelectorProps) {
  const { data: ncfTypes } = useQuery({
    queryKey: ['billing', 'ncf-types'],
    queryFn: () => billingApi.getNcfTypes(),
  });

  return (
    <Select
      label="Tipo de comprobante (NCF)"
      value={value}
      onChange={e => onChange(e.target.value)}
      options={(ncfTypes ?? []).map(t => ({ value: t.ncfType, label: t.label }))}
    />
  );
}
