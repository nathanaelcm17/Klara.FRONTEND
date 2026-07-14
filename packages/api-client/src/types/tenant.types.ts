export interface TenantConfig {
  tenant: {
    tenantId: string;
    slug: string;
    name: string;
    currency: string;
    timezone: string;
  };
  verticalType: {
    code: string; // 'laundry' | 'restaurant' | 'retail'
    displayName: string; // 'Lavandería'
    icon: string; // '🧺'
    fulfillmentLabel: string; // 'Producción' | 'Cocina' | 'Despacho'
    orderItemLabel: string; // 'Prenda' | 'Plato' | 'Producto'
    customerLabel: string; // 'Cliente' | 'Comensal'
    orderLabel: string; // 'Orden' | 'Pedido' | 'Ticket'
    posLayout: 'standard' | 'table_service' | 'queue';
  };
  stages: Array<{
    stageId: string;
    name: string;
    sortOrder: number;
    estimatedDurationMin: number | null;
    requiresQualityCheck: boolean;
    isInitial: boolean;
    isFinal: boolean;
    color: string; // '#3B82F6'
    icon: string; // '🧫'
  }>;
  entityExtensions: {
    customer: FieldConfig[];
    catalogItem: FieldConfig[];
    order: FieldConfig[];
    orderLine: FieldConfig[];
    productionItem: FieldConfig[];
  };
  uiConfig: {
    primaryColor: string;
    showProductionTab: boolean;
    showBarcodeScan: boolean;
    showDiscountField: boolean;
    showPrioritySelector: boolean;
    showPromisedDate: boolean;
    dashboardWidgets: string[];
  };
}

export interface FieldConfig {
  fieldKey: string; // 'starch_preference'
  fieldType: 'text' | 'number' | 'enum' | 'boolean' | 'date' | 'textarea' | 'multi_select';
  label: string; // 'Preferencia de almidón'
  placeholder?: string;
  helpText?: string;
  options?: string[]; // Para enum y multi_select
  required: boolean;
  showInPos: boolean;
  showInList: boolean;
}
