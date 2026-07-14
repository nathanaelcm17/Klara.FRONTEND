import { http } from './http';
import type {
  AdvanceStageDto,
  ProductionBoard,
  ProductionItem,
  QualityCheckDto,
  StageHistoryEntry,
} from './types/production.types';

export const operationsApi = {
  getBoard: (branchId: string) => http.get<ProductionBoard>('/api/v1/operations/board', { params: { branchId } }),

  getItem: (itemId: string) => http.get<ProductionItem>(`/api/v1/operations/items/${itemId}`),

  getHistory: (itemId: string) => http.get<StageHistoryEntry[]>(`/api/v1/operations/items/${itemId}/history`),

  advanceStage: (itemId: string, dto: AdvanceStageDto) =>
    http.post<ProductionItem>(`/api/v1/operations/items/${itemId}/advance`, dto),

  qualityCheck: (itemId: string, dto: QualityCheckDto) =>
    http.post<ProductionItem>(`/api/v1/operations/items/${itemId}/quality-check`, dto),

  findByBarcode: (barcodeValue: string) =>
    http.get<ProductionItem>('/api/v1/operations/items/by-barcode', { params: { barcodeValue } }),
};
