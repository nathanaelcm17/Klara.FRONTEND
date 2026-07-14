export const queryKeys = {
  production: {
    board: (branchId: string) => ['production', 'board', branchId],
    item: (id: string) => ['production', 'items', id],
    history: (id: string) => ['production', 'items', id, 'history'],
  },
  config: {
    tenant: () => ['tenant', 'config'],
  },
};
