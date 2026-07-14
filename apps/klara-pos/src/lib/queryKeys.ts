export const queryKeys = {
  customers: {
    search: (q: string) => ['customers', 'search', q],
    detail: (id: string) => ['customers', id],
    orders: (id: string) => ['customers', id, 'orders'],
  },
  catalog: {
    all: () => ['catalog'],
    byCategory: (cat: string) => ['catalog', cat],
  },
  orders: {
    list: (filters: object) => ['orders', filters],
    detail: (id: string) => ['orders', id],
  },
  production: {
    board: (branchId: string) => ['production', 'board', branchId],
    item: (id: string) => ['production', 'items', id],
    history: (id: string) => ['production', 'items', id, 'history'],
  },
  cash: {
    active: (terminalId: string) => ['cash', 'session', terminalId],
  },
  config: {
    tenant: () => ['tenant', 'config'],
  },
};
