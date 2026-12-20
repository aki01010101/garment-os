# Graph Report - Garment POS  (2026-12-20)

## Corpus Check
- 101 files · ~241,814 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 720 nodes · 2525 edges · 39 communities (31 shown, 8 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3f5d7058`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- types.ts
- EscPosBuilder
- safeUpsert
- POSBilling.tsx
- AlterationsManager.tsx
- AppContext.tsx
- BulkCsvImportModal.tsx
- package.json
- supabase.ts
- dependencies
- compilerOptions
- vite.config.ts
- CustomerDisplay.tsx
- scripts
- CustomerPortalPage.tsx
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- getCloudUser
- AlterationRecord
- GiftVouchersModal.tsx
- AppProvider
- AppContextType
- react
- EditSaleModal.tsx
- ErrorBoundary
- Product
- pos_rules.md
- ClothingCategory
- InventoryManager.tsx
- InvoiceInwardingModal.tsx
- StockAuditModal.tsx
- html5-qrcode
- motion@^12.23.24
- react-dom
- recharts
- @vitejs/plugin-react
- overrides

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 100 edges
2. `react` - 72 edges
3. `lucide-react` - 69 edges
4. `getCloudUser()` - 47 edges
5. `AppProvider()` - 47 edges
6. `AppContextType` - 42 edges
7. `getSupabase()` - 35 edges
8. `EscPosBuilder` - 32 edges
9. `printThermalReceiptHtml()` - 32 edges
10. `ThermalReceipt()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `StockTransferModalProps` --references--> `Product`  [EXTRACTED]
  src/components/inventory/StockTransferModal.tsx → src/types.ts
- `EditSaleModalProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/sales/EditSaleModal.tsx → src/types.ts
- `ExtractedInvoiceItem` --references--> `ClothingCategory`  [EXTRACTED]
  src/components/vendors/InvoiceInwardingModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js

## Import Cycles
- None detected.

## Communities (39 total, 8 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.10
Nodes (47): TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps, ZReportPreviewModal(), BarcodeSvg(), BarcodeSvgProps, GoogleReviewQr() (+39 more)

### Community 1 - "types.ts"
Cohesion: 0.10
Nodes (22): StockTransferModalProps, CATEGORIES, ALL_APP_TABS, AppTabDefinition, AuthState, CreditStatus, CustomerCreditPaymentAllocation, CustomerDisplayItem (+14 more)

### Community 2 - "EscPosBuilder"
Cohesion: 0.30
Nodes (9): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+1 more)

### Community 3 - "safeUpsert"
Cohesion: 0.07
Nodes (41): asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig(), asyncSyncDayRegister() (+33 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.08
Nodes (56): ManagerPinOverrideModal(), SignaturePadModal(), CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal, CustomerMeasurementModalProps, GARMENT_TYPES (+48 more)

### Community 5 - "AlterationsManager.tsx"
Cohesion: 0.29
Nodes (8): AlterationNotifyModal(), AlterationsManager(), CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ReturnsExchangeManager(), CreditNoteItem, getAudioContext(), playScannerBeep()

### Community 6 - "AppContext.tsx"
Cohesion: 0.11
Nodes (29): AppContext, INITIAL_GIFT_VOUCHERS, STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS, INITIAL_CAMPAIGN_TEMPLATES (+21 more)

### Community 7 - "BulkCsvImportModal.tsx"
Cohesion: 0.17
Nodes (20): BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine(), BulkCsvImportRow (+12 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "supabase.ts"
Cohesion: 0.17
Nodes (27): asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), mapAlterationFromDb(), mapCampaignTemplateFromDb(), mapCommissionConfigFromDb(), mapCompanyFromDb() (+19 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, dotenv@^17.2.3, express@^4.21.2, @google/genai@^2.4.0, jsbarcode@^3.12.3, lucide-react@^0.546.0, qrcode@^1.5.4, react@^19.0.1 (+12 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): @tailwindcss/vite@^4.3.3, vite@^8.3.0, @tailwindcss/vite, vite, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.14
Nodes (28): qrcode, CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig (+20 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.16
Nodes (24): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), DEFAULT_STORE_PORTAL_CONFIG, fetchCustomerRequirements(), fetchStoreNewArrivals() (+16 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "getCloudUser"
Cohesion: 0.19
Nodes (18): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), deleteStoreNotification(), fetchPushSubscriptionsCount(), fetchStoreNotifications() (+10 more)

### Community 19 - "AlterationRecord"
Cohesion: 0.20
Nodes (10): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, AlterationRecord, Company, CompanyType (+2 more)

### Community 20 - "GiftVouchersModal.tsx"
Cohesion: 0.20
Nodes (13): PortalSignedInSectionsProps, GiftVouchersModalProps, PRESET_AMOUNTS, StoreCreditNotesModalProps, CreditNotePreviewModalProps, CustomerPortalDashboardData, CreditNote, GiftVoucher (+5 more)

### Community 21 - "AppProvider"
Cohesion: 0.21
Nodes (17): AppProvider(), safeLoad(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier(), getCloudSession() (+9 more)

### Community 22 - "AppContextType"
Cohesion: 0.14
Nodes (14): AppContextType, SupabaseConfig, AlterationDetails, CartItem, CloudUser, CouponCode, CustomerStampLog, KhataLedgerEntry (+6 more)

### Community 23 - "react"
Cohesion: 0.07
Nodes (52): lucide-react, react, AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager (+44 more)

### Community 24 - "EditSaleModal.tsx"
Cohesion: 0.40
Nodes (4): EditSaleModalProps, PaymentMode, SaleItem, SplitPaymentBreakdown

### Community 25 - "ErrorBoundary"
Cohesion: 0.14
Nodes (6): ErrorBoundary, Props, State, activeStreams, installCameraGuardian(), stopAllCameraHardware()

### Community 26 - "Product"
Cohesion: 0.22
Nodes (11): BulkUpdateModalProps, DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, MatrixProductModalProps, PRESET_COLORS, PRESET_SIZE_GROUPS, PortalPublicGrowthSectionsProps (+3 more)

### Community 29 - "ClothingCategory"
Cohesion: 0.20
Nodes (13): ArticlePreset, CustomItemModalProps, CustomItemPayload, GARMENT_PRICE_CHIPS, SectionConfig, SectionKey, SECTIONS, SERVICE_PRICE_CHIPS (+5 more)

### Community 30 - "InventoryManager.tsx"
Cohesion: 0.26
Nodes (11): BulkUpdateModal(), DeadStockLiquidatorModal(), InventoryManager(), InventoryManagerProps, MatrixProductModal(), SmartRestockPredictorModal(), StockAuditModal(), StockTransferModal() (+3 more)

### Community 31 - "InvoiceInwardingModal.tsx"
Cohesion: 0.24
Nodes (10): RestockPrediction, SmartRestockPredictorModalProps, ExtractedInvoiceItem, InvoiceInwardingModal(), InvoiceInwardingModalProps, SAMPLE_INVOICES, VendorPurchaseManager(), PurchaseItem (+2 more)

### Community 32 - "StockAuditModal.tsx"
Cohesion: 0.47
Nodes (4): StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 129 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `useApp`, `types.ts`, `POSBilling.tsx`, `AlterationsManager.tsx`, `AppContext.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `AlterationRecord`, `GiftVouchersModal.tsx`, `EditSaleModal.tsx`, `ErrorBoundary`, `Product`, `ClothingCategory`, `InventoryManager.tsx`, `InvoiceInwardingModal.tsx`, `StockAuditModal.tsx`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.10336538461538461 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `react` to `useApp`, `types.ts`, `POSBilling.tsx`, `AlterationsManager.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `AlterationRecord`, `GiftVouchersModal.tsx`, `EditSaleModal.tsx`, `ErrorBoundary`, `Product`, `ClothingCategory`, `InventoryManager.tsx`, `InvoiceInwardingModal.tsx`, `StockAuditModal.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09666666666666666 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `POSBilling.tsx` to `useApp`, `types.ts`, `EscPosBuilder`, `AlterationsManager.tsx`, `AppContext.tsx`, `CustomerDisplay.tsx`, `getCloudUser`, `AlterationRecord`, `GiftVouchersModal.tsx`, `react`, `EditSaleModal.tsx`, `Product`, `InventoryManager.tsx`, `InvoiceInwardingModal.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.07195121951219512 - nodes in this community are weakly interconnected._