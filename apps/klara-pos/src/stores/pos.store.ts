import { create } from 'zustand';
import type { Customer, CatalogItem, OrderPriority } from '@klara/api-client';

export interface OrderLine {
  lineId: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  extensions: Record<string, unknown>;
}

const ITBIS_RATE = 0.18;

interface PosStore {
  selectedCustomer: Customer | null;
  orderLines: OrderLine[];
  priority: OrderPriority;
  promisedAt: Date | null;
  orderExtensions: Record<string, unknown>;

  setCustomer: (customer: Customer | null) => void;
  addLine: (item: CatalogItem) => void;
  removeLine: (lineId: string) => void;
  updateQuantity: (lineId: string, qty: number) => void;
  updateLineExt: (lineId: string, ext: Record<string, unknown>) => void;
  setPriority: (priority: OrderPriority) => void;
  setPromisedAt: (date: Date | null) => void;
  getSubtotal: () => number;
  getItbis: () => number;
  getTotal: () => number;
  clear: () => void;
}

export const usePosStore = create<PosStore>((set, get) => ({
  selectedCustomer: null,
  orderLines: [],
  priority: 'normal',
  promisedAt: null,
  orderExtensions: {},

  setCustomer: customer => set({ selectedCustomer: customer }),

  addLine: item =>
    set(state => {
      const existing = state.orderLines.find(l => l.itemId === item.itemId);
      if (existing) {
        return {
          orderLines: state.orderLines.map(l =>
            l.lineId === existing.lineId ? { ...l, quantity: l.quantity + 1 } : l
          ),
        };
      }
      return {
        orderLines: [
          ...state.orderLines,
          {
            lineId: crypto.randomUUID(),
            itemId: item.itemId,
            itemName: item.name,
            quantity: 1,
            unitPrice: item.price,
            extensions: {},
          },
        ],
      };
    }),

  removeLine: lineId => set(state => ({ orderLines: state.orderLines.filter(l => l.lineId !== lineId) })),

  updateQuantity: (lineId, qty) =>
    set(state => ({
      orderLines: state.orderLines.map(l => (l.lineId === lineId ? { ...l, quantity: Math.max(1, qty) } : l)),
    })),

  updateLineExt: (lineId, ext) =>
    set(state => ({
      orderLines: state.orderLines.map(l => (l.lineId === lineId ? { ...l, extensions: { ...l.extensions, ...ext } } : l)),
    })),

  setPriority: priority => set({ priority }),
  setPromisedAt: promisedAt => set({ promisedAt }),

  getSubtotal: () => get().orderLines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
  getItbis: () => get().getSubtotal() * ITBIS_RATE,
  getTotal: () => get().getSubtotal() + get().getItbis(),

  clear: () =>
    set({
      selectedCustomer: null,
      orderLines: [],
      priority: 'normal',
      promisedAt: null,
      orderExtensions: {},
    }),
}));
