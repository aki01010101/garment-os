# Graph Report - Garment POS  (2026-12-23)

## Corpus Check
- 102 files · ~247,848 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 730 nodes · 2571 edges · 34 communities (26 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 115 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `210ffd30`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- escpos.ts
- AppContextType
- safeUpsert
- POSBilling.tsx
- App.tsx
- AppContext.tsx
- InventoryManager.tsx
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
- SmartRestockPredictorModal.tsx
- main.tsx
- LoyaltyStampCard.tsx
- types.ts
- AppProvider
- dotenv@^17.2.3
- jsbarcode
- FirstTimeSetupModal.tsx
- pos_rules.md
- @supabase/supabase-js
- vite
- OfflineSyncIndicator.tsx
- overrides
- motion@^12.23.24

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

## Communities (34 total, 8 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.09
Nodes (57): lucide-react, react, AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps (+49 more)

### Community 1 - "escpos.ts"
Cohesion: 0.10
Nodes (40): GoogleReviewQr(), GoogleReviewQrProps, UpiPaymentQr(), UpiPaymentQrProps, CompanySettings(), ThermalReceipt(), PrinterGuideModal(), PrinterGuideModalProps (+32 more)

### Community 2 - "AppContextType"
Cohesion: 0.10
Nodes (21): StockAuditModalProps, AppContextType, SupabaseConfig, AlterationDetails, AssociateCommissionPayout, BulkProductUpdate, CartItem, CashDrop (+13 more)

### Community 3 - "safeUpsert"
Cohesion: 0.09
Nodes (44): asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig(), asyncSyncDayRegister() (+36 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.06
Nodes (64): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal (+56 more)

### Community 5 - "App.tsx"
Cohesion: 0.10
Nodes (33): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+25 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (31): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+23 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.07
Nodes (46): BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine(), BulkUpdateModalProps (+38 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "supabase.ts"
Cohesion: 0.18
Nodes (26): asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), mapAlterationFromDb(), mapCampaignTemplateFromDb(), mapCommissionConfigFromDb(), mapCompanyFromDb() (+18 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, express@^4.21.2, @google/genai@^2.4.0, html5-qrcode@^2.3.8, lucide-react@^0.546.0, qrcode@^1.5.4, react@^19.0.1, react-dom@^19.0.1 (+13 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): @tailwindcss/vite@^4.3.3, @vitejs/plugin-react@^6.1.1, @tailwindcss/vite, @vitejs/plugin-react, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.17
Nodes (25): CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig, DEFAULT_CUSTOMER_DISPLAY_CONFIG (+17 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.18
Nodes (21): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), DEFAULT_STORE_PORTAL_CONFIG, fetchStoreNewArrivals(), fetchStoreNotifications() (+13 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "StorePortalSettings.tsx"
Cohesion: 0.18
Nodes (17): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), deleteStoreNotification(), fetchPushSubscriptionsCount(), fetchStorePortalConfig() (+9 more)

### Community 19 - "SmartRestockPredictorModal.tsx"
Cohesion: 0.50
Nodes (4): RestockPrediction, SmartRestockPredictorModalProps, PurchaseOrder, Vendor

### Community 20 - "main.tsx"
Cohesion: 0.14
Nodes (6): ErrorBoundary, Props, State, activeStreams, installCameraGuardian(), stopAllCameraHardware()

### Community 21 - "LoyaltyStampCard.tsx"
Cohesion: 0.67
Nodes (3): LoyaltyStampCardProps, DEFAULT_STAMP_CARD_CONFIG, LoyaltyStampCardConfig

### Community 22 - "types.ts"
Cohesion: 0.08
Nodes (26): EditSaleModalProps, CATEGORIES, AppTabDefinition, AuthState, CLOTHING_SIZE_GROUPS, CreditNoteItem, CreditStatus, CustomerCreditPaymentAllocation (+18 more)

### Community 23 - "AppProvider"
Cohesion: 0.15
Nodes (22): Navbar(), NavbarProps, AppProvider(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier() (+14 more)

### Community 26 - "FirstTimeSetupModal.tsx"
Cohesion: 0.20
Nodes (10): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, AlterationRecord, Company, CompanyType (+2 more)

### Community 31 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 133 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `escpos.ts`, `POSBilling.tsx`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `StorePortalSettings.tsx`, `SmartRestockPredictorModal.tsx`, `main.tsx`, `LoyaltyStampCard.tsx`, `types.ts`, `AppProvider`, `FirstTimeSetupModal.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.08733401430030643 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `escpos.ts`, `POSBilling.tsx`, `App.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `StorePortalSettings.tsx`, `SmartRestockPredictorModal.tsx`, `main.tsx`, `LoyaltyStampCard.tsx`, `types.ts`, `AppProvider`, `FirstTimeSetupModal.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09931798806479114 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `escpos.ts`, `POSBilling.tsx`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `StorePortalSettings.tsx`, `SmartRestockPredictorModal.tsx`, `types.ts`, `AppProvider`, `FirstTimeSetupModal.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `AppContextType` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._