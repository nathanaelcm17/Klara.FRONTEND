import { expect, test, type Page, type Route } from '@playwright/test';

type ApiEnvelope<T> = {
  success: boolean;
  data: T | null;
  errorCode: string | null;
  errorMessage: string | null;
  errors: Record<string, string[]> | null;
};

function ok<T>(data: T): ApiEnvelope<T> {
  return {
    success: true,
    data,
    errorCode: null,
    errorMessage: null,
    errors: null,
  };
}

async function fulfill(route: Route, status: number, payload: unknown) {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(payload),
  });
}

function trackUnexpectedErrors(page: Page) {
  const apiErrors: string[] = [];
  const consoleErrors: string[] = [];

  page.on('response', response => {
    if (response.url().includes('/api/v1/') && response.status() >= 400) {
      apiErrors.push(`${response.status()} ${response.request().method()} ${response.url()}`);
    }
  });

  page.on('console', message => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });

  return { apiErrors, consoleErrors };
}

test('@pos A11y login muestra errores por campo con atributos ARIA', async ({ page }) => {
  await page.goto('/login');

  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  const tenantInput = page.getByLabel('Empresa');
  const emailInput = page.getByLabel('Correo');
  const passwordInput = page.getByLabel('Contraseña');

  await expect(tenantInput).toHaveAttribute('aria-invalid', 'true');
  await expect(emailInput).toHaveAttribute('aria-invalid', 'true');
  await expect(passwordInput).toHaveAttribute('aria-invalid', 'true');

  const tenantErrorId = await tenantInput.getAttribute('aria-describedby');
  const emailErrorId = await emailInput.getAttribute('aria-describedby');
  const passwordErrorId = await passwordInput.getAttribute('aria-describedby');

  expect(tenantErrorId).toBeTruthy();
  expect(emailErrorId).toBeTruthy();
  expect(passwordErrorId).toBeTruthy();

  await expect(page.locator(`#${tenantErrorId}`)).toBeVisible();
  await expect(page.locator(`#${emailErrorId}`)).toBeVisible();
  await expect(page.locator(`#${passwordErrorId}`)).toBeVisible();
  await expect(page.locator('[role="alert"]')).toHaveCount(3);
});

test('@pos Flujo POS login -> cliente -> crear+confirmar orden', async ({ page }) => {
  const { apiErrors, consoleErrors } = trackUnexpectedErrors(page);

  await page.route('**/api/v1/**', async route => {
    const req = route.request();
    const method = req.method();
    const url = new URL(req.url());
    const path = url.pathname;

    if (method === 'POST' && path === '/api/v1/auth/login') {
      await fulfill(
        route,
        200,
        ok({
          accessToken: 'token-pos',
          refreshToken: 'refresh-pos',
          user: {
            userId: 'u-pos-1',
            fullName: 'Cajera POS',
            email: 'pos@klara.local',
            role: 'cashier',
            permissions: ['orders.create', 'orders.confirm'],
            branchId: 'branch-1',
            avatarUrl: null,
          },
        })
      );
      return;
    }

    if (method === 'GET' && path === '/api/v1/tenant/config') {
      await fulfill(
        route,
        200,
        ok({
          tenant: {
            tenantId: 't-1',
            slug: 'demo',
            name: 'Demo Laundry',
            currency: 'DOP',
            timezone: 'America/Santo_Domingo',
          },
          verticalType: {
            code: 'laundry',
            displayName: 'Lavanderia',
            icon: 'K',
            fulfillmentLabel: 'Produccion',
            orderItemLabel: 'Prenda',
            customerLabel: 'Cliente',
            orderLabel: 'Orden',
            posLayout: 'standard',
          },
          stages: [
            {
              stageId: 'stage-1',
              name: 'Recibido',
              sortOrder: 1,
              estimatedDurationMin: null,
              requiresQualityCheck: false,
              isInitial: true,
              isFinal: false,
              color: '#94A3B8',
              icon: 'R',
            },
          ],
          entityExtensions: {
            customer: [],
            catalogItem: [],
            order: [],
            orderLine: [],
            productionItem: [],
          },
          uiConfig: {
            primaryColor: '#1D4ED8',
            showProductionTab: true,
            showBarcodeScan: true,
            showDiscountField: false,
            showPrioritySelector: true,
            showPromisedDate: false,
            dashboardWidgets: [],
          },
        })
      );
      return;
    }

    if (method === 'GET' && path === '/api/v1/catalog/categories') {
      await fulfill(route, 200, ok([{ categoryId: 'cat-1', name: 'Camisas', icon: 'S', sortOrder: 1 }]));
      return;
    }

    if (method === 'GET' && path === '/api/v1/catalog/items') {
      await fulfill(
        route,
        200,
        ok([
          {
            itemId: 'item-1',
            categoryId: 'cat-1',
            name: 'Camisa Ejecutiva',
            description: 'Lavado y planchado',
            icon: null,
            price: 150,
            isActive: true,
            sortOrder: 1,
            extensions: {},
          },
        ])
      );
      return;
    }

    if (method === 'GET' && path === '/api/v1/customers/search') {
      await fulfill(route, 200, ok([{ customerId: 'cust-1', fullName: 'Ana Perez', phone: '8091231234' }]));
      return;
    }

    if (method === 'GET' && path === '/api/v1/customers/cust-1') {
      await fulfill(
        route,
        200,
        ok({
          customerId: 'cust-1',
          fullName: 'Ana Perez',
          phone: '8091231234',
          email: 'ana@demo.local',
          address: 'Santo Domingo',
          extensions: {},
          isActive: true,
          createdAt: '2026-01-01T10:00:00Z',
          updatedAt: '2026-01-01T10:00:00Z',
        })
      );
      return;
    }

    if (method === 'POST' && path === '/api/v1/orders') {
      const now = '2026-08-11T12:00:00Z';
      await fulfill(
        route,
        200,
        ok({
          orderId: 'ord-1',
          orderNumber: 'ORD-0001',
          customerId: 'cust-1',
          customerName: 'Ana Perez',
          status: 'draft',
          priority: 'normal',
          promisedAt: null,
          subtotal: 150,
          itbis: 27,
          total: 177,
          lines: [
            {
              lineId: 'line-1',
              itemId: 'item-1',
              itemName: 'Camisa Ejecutiva',
              quantity: 1,
              unitPrice: 150,
              extensions: {},
            },
          ],
          createdAt: now,
        })
      );
      return;
    }

    if (method === 'POST' && path === '/api/v1/orders/ord-1/confirm') {
      const now = '2026-08-11T12:00:00Z';
      await fulfill(
        route,
        200,
        ok({
          orderId: 'ord-1',
          orderNumber: 'ORD-0001',
          customerId: 'cust-1',
          customerName: 'Ana Perez',
          status: 'in_production',
          priority: 'normal',
          promisedAt: null,
          subtotal: 150,
          itbis: 27,
          total: 177,
          lines: [
            {
              lineId: 'line-1',
              itemId: 'item-1',
              itemName: 'Camisa Ejecutiva',
              quantity: 1,
              unitPrice: 150,
              extensions: {},
            },
          ],
          createdAt: now,
        })
      );
      return;
    }

    if (method === 'GET' && path === '/api/v1/orders') {
      await fulfill(route, 200, ok([]));
      return;
    }

    await fulfill(route, 500, {
      success: false,
      data: null,
      errorCode: 'UNMOCKED_ENDPOINT',
      errorMessage: `No mock definido para ${method} ${path}`,
      errors: null,
    });
  });

  await page.goto('/login');

  await page.getByLabel('Empresa').fill('demo');
  await page.getByLabel('Correo').fill('pos@klara.local');
  await page.getByLabel('Contraseña').fill('password123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  await expect(page.getByText('KlaraPOS')).toBeVisible();

  await page.getByPlaceholder('Buscar cliente por nombre o teléfono...').fill('ana');
  await page.getByRole('button', { name: /Ana Perez/i }).click();

  await expect(page.getByText('Ana Perez')).toBeVisible();

  await page.getByRole('button', { name: /Camisa Ejecutiva/i }).click();

  const openConfirmModalButton = page.getByRole('button', { name: 'Confirmar orden' });
  await openConfirmModalButton.click();

  await expect(page.getByRole('heading', { name: 'Confirmar orden' })).toBeVisible();
  const closeButton = page.locator('.fixed.inset-0').getByRole('button', { name: 'Cerrar modal' });
  const confirmButton = page.locator('.fixed.inset-0').getByRole('button', { name: 'Confirmar' });

  await expect(closeButton).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(confirmButton).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(closeButton).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Confirmar orden' })).toBeHidden();
  await expect(openConfirmModalButton).toBeFocused();

  await openConfirmModalButton.click();
  await expect(page.getByRole('heading', { name: 'Confirmar orden' })).toBeVisible();
  await page.locator('.fixed.inset-0').getByRole('button', { name: 'Confirmar' }).click();

  await expect(page.getByText('Orden confirmada')).toBeVisible();

  expect(apiErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('@ops Flujo Ops board visible -> avanzar etapa', async ({ page }) => {
  const { apiErrors, consoleErrors } = trackUnexpectedErrors(page);

  const stageA = {
    stageId: 'stage-received',
    name: 'Recibido',
    sortOrder: 1,
    estimatedDurationMin: null,
    requiresQualityCheck: false,
    isInitial: true,
    isFinal: false,
    color: '#94A3B8',
    icon: 'R',
  };

  const stageB = {
    stageId: 'stage-wash',
    name: 'Lavado',
    sortOrder: 2,
    estimatedDurationMin: null,
    requiresQualityCheck: false,
    isInitial: false,
    isFinal: false,
    color: '#3B82F6',
    icon: 'W',
  };

  const boardItem = {
    itemId: 'pi-1',
    orderId: 'ord-1',
    orderNumber: 'ORD-0001',
    itemName: 'Camisa Ejecutiva',
    customerName: 'Ana Perez',
    stageId: stageA.stageId,
    priority: 'normal',
    promisedAt: null,
    barcodeValue: 'K-ORD-0001-1',
    extensions: {},
  };

  await page.route('**/api/v1/**', async route => {
    const req = route.request();
    const method = req.method();
    const url = new URL(req.url());
    const path = url.pathname;

    if (method === 'POST' && path === '/api/v1/auth/login') {
      await fulfill(
        route,
        200,
        ok({
          accessToken: 'token-ops',
          refreshToken: 'refresh-ops',
          user: {
            userId: 'u-ops-1',
            fullName: 'Operador Ops',
            email: 'ops@klara.local',
            role: 'operator',
            permissions: ['operations.advance'],
            branchId: 'branch-1',
            avatarUrl: null,
          },
        })
      );
      return;
    }

    if (method === 'GET' && path === '/api/v1/tenant/config') {
      await fulfill(
        route,
        200,
        ok({
          tenant: {
            tenantId: 't-1',
            slug: 'demo',
            name: 'Demo Laundry',
            currency: 'DOP',
            timezone: 'America/Santo_Domingo',
          },
          verticalType: {
            code: 'laundry',
            displayName: 'Lavanderia',
            icon: 'K',
            fulfillmentLabel: 'Produccion',
            orderItemLabel: 'Prenda',
            customerLabel: 'Cliente',
            orderLabel: 'Orden',
            posLayout: 'standard',
          },
          stages: [stageA, stageB],
          entityExtensions: {
            customer: [],
            catalogItem: [],
            order: [],
            orderLine: [],
            productionItem: [],
          },
          uiConfig: {
            primaryColor: '#1D4ED8',
            showProductionTab: true,
            showBarcodeScan: true,
            showDiscountField: false,
            showPrioritySelector: true,
            showPromisedDate: false,
            dashboardWidgets: [],
          },
        })
      );
      return;
    }

    if (method === 'GET' && path === '/api/v1/operations/board') {
      await fulfill(route, 200, ok({ columns: [{ stageId: stageA.stageId, items: [boardItem] }, { stageId: stageB.stageId, items: [] }] }));
      return;
    }

    if (method === 'GET' && path === '/api/v1/operations/items/pi-1/history') {
      await fulfill(
        route,
        200,
        ok([
          {
            stageId: stageA.stageId,
            stageName: stageA.name,
            enteredAt: '2026-08-11T11:55:00Z',
            exitedAt: null,
            userName: 'Operador Ops',
          },
        ])
      );
      return;
    }

    if (method === 'POST' && path === '/api/v1/operations/items/pi-1/advance') {
      boardItem.stageId = stageB.stageId;
      await fulfill(route, 200, ok(boardItem));
      return;
    }

    await fulfill(route, 500, {
      success: false,
      data: null,
      errorCode: 'UNMOCKED_ENDPOINT',
      errorMessage: `No mock definido para ${method} ${path}`,
      errors: null,
    });
  });

  await page.goto('/login');

  await page.getByLabel('Empresa').fill('demo');
  await page.getByLabel('Correo').fill('ops@klara.local');
  await page.getByLabel('Contraseña').fill('password123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  await expect(page.getByText('Kanban')).toBeVisible();
  await expect(page.getByText('Camisa Ejecutiva')).toBeVisible();

  await page.getByRole('button', { name: /Camisa Ejecutiva/i }).click();
  await expect(page.getByText('Avanzar: Camisa Ejecutiva')).toBeVisible();

  await page.locator('.fixed.inset-0 select').selectOption(stageB.stageId);
  await page.locator('.fixed.inset-0').getByRole('button', { name: 'Confirmar' }).click();

  await expect(page.getByText('Etapa actualizada')).toBeVisible();

  expect(apiErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('@admin A11y tabla clickable permite abrir modal con teclado', async ({ page }) => {
  const { apiErrors, consoleErrors } = trackUnexpectedErrors(page);

  await page.route('**/api/v1/**', async route => {
    const req = route.request();
    const method = req.method();
    const url = new URL(req.url());
    const path = url.pathname;

    if (method === 'POST' && path === '/api/v1/auth/login') {
      await fulfill(
        route,
        200,
        ok({
          accessToken: 'token-admin',
          refreshToken: 'refresh-admin',
          user: {
            userId: 'u-admin-1',
            fullName: 'Admin User',
            email: 'admin@klara.local',
            role: 'admin',
            permissions: ['catalog.read', 'catalog.write'],
            branchId: 'branch-1',
            avatarUrl: null,
          },
        })
      );
      return;
    }

    if (method === 'GET' && path === '/api/v1/tenant/config') {
      await fulfill(
        route,
        200,
        ok({
          tenant: {
            tenantId: 't-1',
            slug: 'demo',
            name: 'Demo Laundry',
            currency: 'DOP',
            timezone: 'America/Santo_Domingo',
          },
          verticalType: {
            code: 'laundry',
            displayName: 'Lavanderia',
            icon: 'K',
            fulfillmentLabel: 'Produccion',
            orderItemLabel: 'Prenda',
            customerLabel: 'Cliente',
            orderLabel: 'Orden',
            posLayout: 'standard',
          },
          stages: [],
          entityExtensions: {
            customer: [],
            catalogItem: [],
            order: [],
            orderLine: [],
            productionItem: [],
          },
          uiConfig: {
            primaryColor: '#1D4ED8',
            showProductionTab: false,
            showBarcodeScan: false,
            showDiscountField: false,
            showPrioritySelector: false,
            showPromisedDate: false,
            dashboardWidgets: [],
          },
        })
      );
      return;
    }

    if (method === 'GET' && path === '/api/v1/catalog/categories') {
      await fulfill(route, 200, ok([{ categoryId: 'cat-1', name: 'Camisas', icon: null, sortOrder: 1 }]));
      return;
    }

    if (method === 'GET' && path === '/api/v1/inventory/suppliers') {
      await fulfill(route, 200, ok([{ supplierId: 'sup-1', name: 'Proveedor Uno', phone: null, email: null, isActive: true }]));
      return;
    }

    if (method === 'GET' && path === '/api/v1/catalog/items') {
      await fulfill(
        route,
        200,
        ok([
          {
            itemId: 'item-1',
            categoryId: 'cat-1',
            name: 'Camisa Ejecutiva',
            description: 'Lavado y planchado',
            icon: null,
            price: 150,
            isActive: true,
            sortOrder: 1,
            isService: false,
            trackStock: true,
            minStock: 1,
            maxStock: 10,
            currentStock: 4,
            costAvg: 90,
            defaultSupplierId: 'sup-1',
            extensions: {},
          },
        ])
      );
      return;
    }

    await fulfill(route, 500, {
      success: false,
      data: null,
      errorCode: 'UNMOCKED_ENDPOINT',
      errorMessage: `No mock definido para ${method} ${path}`,
      errors: null,
    });
  });

  await page.goto('/login');

  await page.getByLabel('Empresa').fill('demo');
  await page.getByLabel('Correo').fill('admin@klara.local');
  await page.getByLabel('Contraseña').fill('password123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  await page.goto('/inventario/productos');
  await expect(page.getByRole('heading', { name: 'Productos' })).toBeVisible();
  await expect(page.getByText('Camisa Ejecutiva')).toBeVisible();

  const productRow = page.locator('tr', { hasText: 'Camisa Ejecutiva' });
  await productRow.focus();
  await expect(productRow).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { name: 'Editar producto' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Editar producto' })).toBeHidden();
  await expect(productRow).toBeFocused();

  expect(apiErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
