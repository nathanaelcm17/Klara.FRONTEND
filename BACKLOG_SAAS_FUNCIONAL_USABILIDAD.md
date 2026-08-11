# Backlog Tecnico SaaS - Klara (Frontend + Backend)

Fecha: 2026-08-11
Alcance: repos Klara.FRONTEND y Klara.api
Objetivo: cerrar brecha funcional critica, mejorar usabilidad operativa y subir confiabilidad para produccion.

## 1) Resumen de priorizacion

- Prioridad P0 (bloqueante de negocio): integracion backend para Orders, Operations, Cash, Customers.
- Prioridad P1 (estabilidad de experiencia): bootstrap de sesion + tenant config + manejo uniforme de errores.
- Prioridad P1 (usabilidad): estados vacio/carga/error consistentes y flujos guiados en POS/Ops/Admin.
- Prioridad P2 (calidad y operacion): pruebas ejecutables reales, observabilidad, hardening de seguridad API.

## 2) Convenciones sugeridas para Jira/Linear

- Tipo: Epic, Story, Task.
- Prioridad: P0, P1, P2.
- Estimacion: S (1-2 dias), M (3-5 dias), L (1-2 semanas).
- DoD (Definition of Done) global:
  - Codigo mergeado con revision.
  - Build/lint/test verdes.
  - Sin regresiones en rutas afectadas.
  - Logging y errores validados en entorno dev.
  - Documentacion breve actualizada.

## 3) EPICAS Y HISTORIAS

## EPIC E1 - Cierre de brecha funcional Frontend/Backend (P0)

Objetivo: que las rutas y flujos principales de POS y Ops funcionen contra API real.

### Story E1-S1 - Implementar API de Orders (P0, L)
Descripcion:
Implementar endpoints de ordenes que ya consume frontend (listar, obtener, crear, confirmar) con validaciones de negocio y control de tenant.

Alcance tecnico:
- Backend: Features/Orders
- Frontend: packages/api-client/orders.api.ts (sin romper contratos)

Criterios de aceptacion:
1. GET /api/v1/orders responde lista filtrable por busqueda/estado/rango de fecha.
2. GET /api/v1/orders/{id} responde detalle completo de la orden.
3. POST /api/v1/orders crea orden en estado draft con lineas validas.
4. POST /api/v1/orders/{id}/confirm cambia estado y dispara reglas de produccion.
5. Todos los endpoints usan envelope de respuesta uniforme.
6. Validaciones devuelven codigo VALIDATION_ERROR con detalle por campo.

Dependencias:
- Tablas y modelos de orden consistentes con migraciones actuales.

Riesgos:
- Inconsistencia en estados de orden entre POS y Ops.

### Story E1-S2 - Implementar API de Operations (P0, L)
Descripcion:
Implementar board de produccion y transiciones de etapas, incluyendo quality check y trazabilidad.

Alcance tecnico:
- Backend: Features/Operations
- Frontend: apps/klara-ops/features/production/useProduction.ts

Criterios de aceptacion:
1. GET /api/v1/operations/board entrega columnas + items por stage para branch.
2. GET /api/v1/operations/items/{id} devuelve item de produccion.
3. GET /api/v1/operations/items/{id}/history devuelve historial de etapas.
4. POST /api/v1/operations/items/{id}/advance aplica transicion valida.
5. POST /api/v1/operations/items/{id}/quality-check aplica aprobacion/rechazo.
6. GET /api/v1/operations/items/by-barcode funciona con barcodeValue.

Dependencias:
- Stage config por tenant disponible.

### Story E1-S3 - Implementar API de Cash (P0, M)
Descripcion:
Soportar sesion de caja activa, apertura y cierre para POS.

Criterios de aceptacion:
1. GET /api/v1/cash/session/{terminalId} devuelve sesion activa o null.
2. POST /api/v1/cash/session/open abre sesion con balance inicial.
3. POST /api/v1/cash/session/{id}/close cierra sesion con conciliacion.
4. Reglas de negocio: no duplicar sesion activa por terminal.

### Story E1-S4 - Implementar API de Customers (P0, M)
Descripcion:
Permitir busqueda, creacion y edicion de clientes para flujo de venta POS.

Criterios de aceptacion:
1. GET /api/v1/customers/search?q=&limit= responde en < 400ms p95 en dev con seed normal.
2. GET /api/v1/customers/{id} devuelve cliente.
3. POST /api/v1/customers crea cliente con validaciones de documento y telefono.
4. PATCH /api/v1/customers/{id} actualiza campos permitidos.

### Story E1-S5 - Integracion E2E funcional minima de POS/Ops (P0, M)
Descripcion:
Verificar flujo punta a punta desde login hasta cierre de orden y avance en produccion.

Criterios de aceptacion:
1. Flujo POS: login -> seleccionar cliente -> crear orden -> confirmar orden.
2. Flujo Ops: board visible -> avanzar etapa -> quality check cuando aplique.
3. Sin errores 4xx/5xx no esperados en consola durante flujos.

---

## EPIC E2 - Sesion, tenant bootstrap y resiliencia UX (P1)

Objetivo: evitar sesiones inconsistentes y mejorar recuperacion ante errores.

### Story E2-S1 - AppShell gate para carga de sesion/config (P1, M)
Descripcion:
Introducir capa de arranque que bloquee rutas protegidas hasta rehidratar auth y tenant config.

Criterios de aceptacion:
1. Si existe token persistido, se intenta cargar tenant config antes del render final.
2. Si falla refresh/config por auth, redirige a login de forma limpia.
3. El usuario no ve UI incompleta sin labels/stages.

### Story E2-S2 - Rehidratacion robusta en refresh/reload (P1, M)
Descripcion:
Al refrescar pagina, mantener estado autentico y config de tenant sin efectos colaterales.

Criterios de aceptacion:
1. Reload de browser mantiene sesion valida sin requerir login manual.
2. Config store queda poblado despues de reload si token es valido.
3. Si refresh token expira, logout controlado y mensaje entendible.

### Story E2-S3 - Normalizacion de errores API en frontend (P1, M)
Descripcion:
Mapear errorCode a mensajes accionables y consistentes.

Criterios de aceptacion:
1. Mensajes de error unificados para VALIDATION_ERROR, UNAUTHORIZED, FORBIDDEN, CONFLICT, BUSINESS_RULE.
2. Formularios muestran errores por campo cuando vienen en errors.
3. Errores de red muestran accion sugerida (reintentar, reconectar, soporte).

---

## EPIC E3 - Usabilidad operativa por flujo (P1)

Objetivo: reducir friccion en tareas diarias de usuario final.

### Story E3-S1 - Estandar de estados UI (P1, M)
Descripcion:
Definir y aplicar patron unico para loading/empty/error/success en tablas y vistas.

Criterios de aceptacion:
1. Todas las paginas principales de Admin/POS/Ops muestran estados coherentes.
2. Empty states incluyen CTA claro (crear, recargar, ajustar filtros).
3. Error states permiten recuperacion sin recargar toda la app.

### Story E3-S2 - Flujo POS optimizado (P1, M)
Descripcion:
Reducir clics en seleccion de cliente, armado de orden y cobro.

Criterios de aceptacion:
1. Busqueda de cliente con debounce + feedback de estado.
2. Confirmacion de orden con resumen legible y validaciones previas.
3. Atajos de teclado para acciones frecuentes (buscar, confirmar, cobrar).

### Story E3-S3 - Flujo Ops de transicion de etapas (P1, M)
Descripcion:
Mejorar claridad y feedback al avanzar/retroceder etapas.

Criterios de aceptacion:
1. Cada accion de etapa muestra resultado inmediato y estado de guardado.
2. Rechazo de quality check solicita razon.
3. Historial por item visible en modal/panel.

### Story E3-S4 - Accesibilidad base en componentes UI (P1, M)
Descripcion:
Corregir patrones base en Modal, Table, Input, Select para navegacion teclado y lectores de pantalla.

Criterios de aceptacion:
1. Modal con focus trap, role=dialog, aria-modal, retorno de foco al cerrar.
2. Tabla usable por teclado cuando hay row click.
3. Inputs/select con aria-invalid y asociacion explicita label-error.
4. Validacion manual de checklist WCAG 2.2 AA en flujos login y formularios clave.

---

## EPIC E4 - Calidad, observabilidad y seguridad SaaS (P2)

Objetivo: reducir riesgo en produccion y acelerar diagnostico.

### Story E4-S1 - Activar test suite real (P2, L)
Descripcion:
Agregar pruebas unitarias e integracion reales para dominios criticos.

Criterios de aceptacion:
1. dotnet test ejecuta pruebas > 0.
2. Cobertura minima inicial en Auth, Orders, Operations, Cash.
3. CI falla si pruebas criticas fallan.

### Story E4-S2 - Observabilidad y correlacion (P2, M)
Descripcion:
Agregar correlation id y trazas utiles por tenant/request.

Criterios de aceptacion:
1. Cada request incluye correlation id en logs.
2. Errores 5xx incluyen contexto suficiente para trazabilidad.
3. Dashboards basicos de latencia y errores por endpoint.

### Story E4-S3 - Hardening de seguridad API (P2, M)
Descripcion:
Rate limit en auth, mejor manejo de secretos y hardening de acceso por schema.

Criterios de aceptacion:
1. Login/refresh con rate limiting configurable.
2. Secretos de desarrollo movidos a variables de entorno seguras.
3. Validacion estricta del schemaName permitido antes de setear search_path.

### Story E4-S4 - Politica de idempotencia para mutaciones criticas (P2, M)
Descripcion:
Prevenir duplicados por reintentos en operaciones de cobro/confirmacion.

Criterios de aceptacion:
1. Endpoints criticos aceptan idempotency key.
2. Reintentos no duplican pagos ni confirmaciones.
3. Logging de idempotency decisions para soporte.

---

## 4) Sprint sugerido (secuencia recomendada)

Sprint 1 (P0): E1-S1, E1-S4
Sprint 2 (P0): E1-S2, E1-S3
Sprint 3 (P0/P1): E1-S5, E2-S1
Sprint 4 (P1): E2-S2, E2-S3, E3-S1
Sprint 5 (P1): E3-S2, E3-S3, E3-S4
Sprint 6 (P2): E4-S1, E4-S2, E4-S3, E4-S4

## 5) Dependencias transversales

- Definir contrato de estados de orden/produccion antes de implementar endpoints.
- Alinear naming y enums entre backend DTOs y types de api-client.
- Confirmar seed data minima para pruebas de integracion reproducibles.
- Establecer criterio unico de permisos por rol para acciones POS/Ops/Admin.

## 6) Riesgos y mitigacion

- Riesgo: cambios de contrato rompen frontend.
  - Mitigacion: congelar contratos actuales del api-client y versionar cambios.
- Riesgo: tiempos largos por deuda en pruebas.
  - Mitigacion: priorizar smoke tests en flujos de negocio primero.
- Riesgo: regresiones por falta de feature flags.
  - Mitigacion: ocultar rutas no listas y activar por modulo progresivamente.

## 7) Checklist de salida a produccion de esta fase

1. Flujos POS/Ops sin endpoints pendientes.
2. Pruebas de regresion de login, ordenes, produccion, caja en verde.
3. Monitoreo basico de errores 4xx/5xx activo.
4. Documentacion minima de incident response y rollback.
