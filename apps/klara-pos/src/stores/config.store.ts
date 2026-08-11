import { create } from 'zustand';
import type { TenantConfig, FieldConfig } from '@klara/api-client';

interface ConfigStore {
  config: TenantConfig | null;
  loading: boolean;
  setConfig: (config: TenantConfig) => void;
  clearConfig: () => void;
  setLoading: (loading: boolean) => void;

  // Helpers derivados — evitan acceder a config?.verticalType?.orderItemLabel en todos lados
  getLabel: (key: keyof TenantConfig['verticalType']) => string;
  getFields: (entity: keyof TenantConfig['entityExtensions']) => FieldConfig[];
  hasFeature: (feature: keyof TenantConfig['uiConfig']) => boolean;
  getStages: () => TenantConfig['stages'];
}

export const useConfigStore = create<ConfigStore>((set, get) => ({
  config: null,
  loading: false,

  setConfig: config => set({ config }),
  clearConfig: () => set({ config: null }),
  setLoading: loading => set({ loading }),

  getLabel: key => {
    const vt = get().config?.verticalType;
    return (vt?.[key] as string) ?? '';
  },

  getFields: entity => get().config?.entityExtensions[entity]?.filter(f => f.showInPos) ?? [],

  hasFeature: feature => !!get().config?.uiConfig[feature],

  getStages: () => get().config?.stages ?? [],
}));
