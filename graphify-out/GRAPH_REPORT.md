# Graph Report - Garment POS  (2026-12-27)

## Corpus Check
- 102 files · ~248,061 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 730 nodes · 2574 edges · 39 communities (31 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 115 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e6d4a0fe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- VendorPurchaseManager.tsx
- escpos.ts
- AppContextType
- safeUpsert
- POSBilling.tsx
- App.tsx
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
- StorePortalSettings.tsx
- ClothingCategory
- main.tsx
- InventoryManager.tsx
- types.ts
- signUpWithEmail
- Product
- CustomerRequirementsInbox.tsx
- FirstTimeSetupModal.tsx
- pos_rules.md
- StockAuditModal.tsx
- MatrixProductModal.tsx
- OfflineSyncIndicator.tsx
- overrides
- EditSaleModal.tsx
- motion@^12.23.24
- html5-qrcode
- react-dom
- recharts
- @vitejs/plugin-react

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 100 edges
2. `react` - 73 edges
3. `lucide-react` - 70 edges
4. `AppProvider()` - 48 edges
5. `getCloudUser()` - 47 edges
6. `AppContextType` - 44 edges
7. `getSupabase()` - 35 edges
8. `EscPosBuilder` - 32 edges
9. `printThermalReceiptHtml()` - 32 edges
10. `ThermalReceipt()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `ExtractedInvoiceItem` --references--> `ClothingCategory`  [EXTRACTED]
  src/components/vendors/InvoiceInwardingModal.tsx → src/types.ts
- `EditSaleModalProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/sales/EditSaleModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js

## Import Cycles
- None detected.

## Communities (39 total, 8 thin omitted)

### Community 0 - "VendorPurchaseManager.tsx"
Cohesion: 0.17
Nodes (15): SearchableOption, SearchableSelect(), SearchableSelectProps, RestockPrediction, SmartRestockPredictorModal(), SmartRestockPredictorModalProps, SalesRegister(), ExtractedInvoiceItem (+7 more)

### Community 1 - "escpos.ts"
Cohesion: 0.10
Nodes (47): lucide-react, AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps, ZReportPreviewModal() (+39 more)

### Community 2 - "AppContextType"
Cohesion: 0.12
Nodes (16): AppContextType, SupabaseConfig, AlterationDetails, CartItem, CloudUser, CouponCode, CustomerStampLog, KhataLedgerEntry (+8 more)

### Community 3 - "safeUpsert"
Cohesion: 0.08
Nodes (45): AppProvider(), safeLoad(), asyncSyncAlteration(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncDayRegister() (+37 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.06
Nodes (70): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal (+62 more)

### Community 5 - "App.tsx"
Cohesion: 0.07
Nodes (51): react, AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager (+43 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.11
Nodes (30): AppContext, INITIAL_GIFT_VOUCHERS, STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS, INITIAL_CAMPAIGN_TEMPLATES (+22 more)

### Community 7 - "BulkCsvImportModal.tsx"
Cohesion: 0.17
Nodes (20): BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine(), BulkCsvImportRow (+12 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "supabase.ts"
Cohesion: 0.14
Nodes (31): asyncSyncCampaignTemplates(), asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), getSupabaseConfig(), mapAlterationFromDb(), mapCampaignTemplateFromDb() (+23 more)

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
Nodes (28): CustomerDisplay(), CustomerDisplayManager(), asyncSyncCustomerDisplayConfig(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig (+20 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.17
Nodes (30): Navbar(), PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion() (+22 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "StorePortalSettings.tsx"
Cohesion: 0.16
Nodes (19): qrcode, LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), DEFAULT_STORE_PORTAL_CONFIG, deleteStoreNotification() (+11 more)

### Community 19 - "ClothingCategory"
Cohesion: 0.20
Nodes (13): ArticlePreset, CustomItemModalProps, CustomItemPayload, GARMENT_PRICE_CHIPS, SectionConfig, SectionKey, SECTIONS, SERVICE_PRICE_CHIPS (+5 more)

### Community 20 - "main.tsx"
Cohesion: 0.11
Nodes (12): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ErrorBoundary, Props, State, ReturnsExchangeManager(), CreditNoteItem, getAudioContext() (+4 more)

### Community 21 - "InventoryManager.tsx"
Cohesion: 0.26
Nodes (10): BulkUpdateModal(), BulkUpdateModalProps, DeadStockLiquidatorModal(), InventoryManager(), InventoryManagerProps, MatrixProductModal(), BulkProductUpdate, CLOTHING_SIZE_GROUPS (+2 more)

### Community 22 - "types.ts"
Cohesion: 0.09
Nodes (22): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, CATEGORIES, AppTabDefinition, AuthState, CompanyType, CreditStatus, CustomerCreditPaymentAllocation (+14 more)

### Community 23 - "signUpWithEmail"
Cohesion: 0.50
Nodes (4): displayAuthIdentifier(), normalizeAuthIdentifier(), signInWithEmail(), signUpWithEmail()

### Community 24 - "Product"
Cohesion: 0.24
Nodes (9): DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, StockTransferModal(), StockTransferModalProps, PortalPublicGrowthSectionsProps, Product, StockTransferItem (+1 more)

### Community 25 - "CustomerRequirementsInbox.tsx"
Cohesion: 0.33
Nodes (6): CustomerRequirementsInbox(), AssociateCommissionReport(), ReportsDashboard(), AssociateCommissionConfig, AssociateCommissionPayout, CustomerRequirement

### Community 26 - "FirstTimeSetupModal.tsx"
Cohesion: 0.38
Nodes (6): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, AlterationRecord, Company, DayEndRegister

### Community 29 - "StockAuditModal.tsx"
Cohesion: 0.43
Nodes (5): StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

### Community 30 - "MatrixProductModal.tsx"
Cohesion: 0.50
Nodes (4): MatrixProductModalProps, PRESET_COLORS, PRESET_SIZE_GROUPS, MatrixBatchProductInput

### Community 31 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

### Community 33 - "EditSaleModal.tsx"
Cohesion: 0.40
Nodes (4): EditSaleModalProps, PaymentMode, SaleItem, SplitPaymentBreakdown

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_PROMOTIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_ALTERATIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 132 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.tsx` to `VendorPurchaseManager.tsx`, `escpos.ts`, `POSBilling.tsx`, `AppContext.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `StorePortalSettings.tsx`, `ClothingCategory`, `main.tsx`, `InventoryManager.tsx`, `types.ts`, `Product`, `CustomerRequirementsInbox.tsx`, `FirstTimeSetupModal.tsx`, `StockAuditModal.tsx`, `MatrixProductModal.tsx`, `OfflineSyncIndicator.tsx`, `EditSaleModal.tsx`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `INITIAL_PROMOTIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_ALTERATIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10255656773435204 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `escpos.ts` to `VendorPurchaseManager.tsx`, `POSBilling.tsx`, `App.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `StorePortalSettings.tsx`, `ClothingCategory`, `main.tsx`, `InventoryManager.tsx`, `types.ts`, `Product`, `CustomerRequirementsInbox.tsx`, `FirstTimeSetupModal.tsx`, `StockAuditModal.tsx`, `MatrixProductModal.tsx`, `OfflineSyncIndicator.tsx`, `EditSaleModal.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `AppContextType` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `POSBilling.tsx` to `VendorPurchaseManager.tsx`, `escpos.ts`, `EditSaleModal.tsx`, `App.tsx`, `AppContext.tsx`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `StorePortalSettings.tsx`, `main.tsx`, `InventoryManager.tsx`, `types.ts`, `Product`, `CustomerRequirementsInbox.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.0797979797979798 - nodes in this community are weakly interconnected._