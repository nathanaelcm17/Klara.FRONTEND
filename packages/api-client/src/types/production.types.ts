export interface ProductionItem {
  itemId: string;
  orderId: string;
  orderNumber: string;
  itemName: string;
  customerName: string;
  stageId: string;
  priority: 'normal' | 'express' | 'same_day';
  promisedAt: string | null;
  barcodeValue: string | null;
  extensions: Record<string, unknown>;
}

export interface ProductionColumn {
  stageId: string;
  items: ProductionItem[];
}

export interface ProductionBoard {
  columns: ProductionColumn[];
}

export interface StageHistoryEntry {
  stageId: string;
  stageName: string;
  enteredAt: string;
  exitedAt: string | null;
  userName: string;
}

export interface AdvanceStageDto {
  toStageId: string;
  notes?: string;
}

export interface QualityCheckDto {
  approved: boolean;
  notes?: string;
}
