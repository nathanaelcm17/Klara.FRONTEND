export const queryKeys = {
  config: {
    tenant: () => ['tenant', 'config'],
  },
  catalog: {
    categories: () => ['catalog', 'categories'],
    items: (categoryId?: string) => ['catalog', 'items', categoryId ?? 'all'],
  },
  inventory: {
    suppliers: () => ['inventory', 'suppliers'],
    entries: (itemId?: string) => ['inventory', 'entries', itemId ?? 'all'],
  },
  purchasing: {
    orders: () => ['purchasing', 'orders'],
    order: (id: string) => ['purchasing', 'orders', id],
    invoices: () => ['purchasing', 'invoices'],
    invoice: (id: string) => ['purchasing', 'invoices', id],
    minorExpenseCategories: () => ['purchasing', 'minor-expense-categories'],
    minorExpenses: () => ['purchasing', 'minor-expenses'],
  },
  billing: {
    taxes: () => ['billing-config', 'taxes'],
    paymentMethods: () => ['billing-config', 'payment-methods'],
    fiscalProfile: () => ['billing-config', 'fiscal-profile'],
    documentTypes: () => ['billing-config', 'document-types'],
    series: () => ['billing-config', 'series'],
    documents: () => ['billing', 'documents'],
  },
};
