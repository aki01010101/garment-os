# Graph Report - Garment POS  (2026-12-23)

## Corpus Check
- 102 files · ~246,330 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 729 nodes · 2570 edges · 36 communities (29 shown, 7 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 115 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9413c788`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- EscPosBuilder
- types.ts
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
- react-dom
- signUpWithEmail
- SaleTransaction
- getCloudUser
- recharts
- @tailwindcss/vite
- FirstTimeSetupModal.tsx
- pos_rules.md
- Product
- GiftVouchersModal.tsx
- OfflineSyncIndicator.tsx
- overrides
- StockAuditModal.tsx
- motion@^12.23.24
- PromotionsManager.tsx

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
- `StockTransferModalProps` --references--> `Product`  [EXTRACTED]
  src/components/inventory/StockTransferModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `AppContent()` --calls--> `LoginLockScreen()`  [EXTRACTED]
  src/App.tsx → src/components/auth/LoginLockScreen.tsx

## Import Cycles
- None detected.

## Communities (36 total, 7 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.08
Nodes (66): jsbarcode, lucide-react, react, TailorTagPreviewModal(), LoginLockScreen(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps (+58 more)

### Community 1 - "EscPosBuilder"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 2 - "types.ts"
Cohesion: 0.08
Nodes (34): StockTransferModalProps, AppContextType, SupabaseConfig, ALL_PERMISSION_ACTIONS, AlterationDetails, AppTabDefinition, AuthState, CartItem (+26 more)

### Community 3 - "safeUpsert"
Cohesion: 0.08
Nodes (45): AppProvider(), asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncDayRegister() (+37 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.07
Nodes (53): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal (+45 more)

### Community 5 - "App.tsx"
Cohesion: 0.06
Nodes (38): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+30 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.11
Nodes (30): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+22 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.06
Nodes (58): SearchableOption, SearchableSelect(), SearchableSelectProps, BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField() (+50 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "supabase.ts"
Cohesion: 0.15
Nodes (30): asyncSyncCustomerDisplayConfig(), asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), getSupabaseConfig(), mapAlterationFromDb(), mapCampaignTemplateFromDb() (+22 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, dotenv@^17.2.3, express@^4.21.2, @google/genai@^2.4.0, html5-qrcode@^2.3.8, jsbarcode@^3.12.3, lucide-react@^0.546.0, qrcode@^1.5.4 (+13 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): vite@^8.3.0, @vitejs/plugin-react@^6.1.1, vite, @vitejs/plugin-react, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.13
Nodes (29): qrcode, UpiPaymentQrProps, CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY (+21 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.22
Nodes (19): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), fetchStoreNewArrivals(), lookupCustomerForPortal(), registerCustomerForPortal() (+11 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "StorePortalSettings.tsx"
Cohesion: 0.19
Nodes (13): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, DEFAULT_STORE_PORTAL_CONFIG, StoreNotification, StorePortalConfig, StorePortalTheme (+5 more)

### Community 19 - "SmartRestockPredictorModal.tsx"
Cohesion: 0.50
Nodes (4): RestockPrediction, SmartRestockPredictorModalProps, PurchaseOrder, Vendor

### Community 21 - "signUpWithEmail"
Cohesion: 0.50
Nodes (4): displayAuthIdentifier(), normalizeAuthIdentifier(), signInWithEmail(), signUpWithEmail()

### Community 22 - "SaleTransaction"
Cohesion: 0.25
Nodes (8): DigitalReceiptModalProps, ThermalReceiptProps, EditSaleModalProps, PaymentMode, SaleItem, SaleTransaction, SplitPaymentBreakdown, CustomerSpendMetrics

### Community 23 - "getCloudUser"
Cohesion: 0.20
Nodes (19): Navbar(), NavbarProps, StorePortalSettings(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), deleteStoreNotification(), fetchCustomerRequirements() (+11 more)

### Community 26 - "FirstTimeSetupModal.tsx"
Cohesion: 0.20
Nodes (10): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, AlterationRecord, Company, CompanyType (+2 more)

### Community 29 - "Product"
Cohesion: 0.22
Nodes (12): DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, MatrixProductModalProps, PortalPublicGrowthSectionsProps, PortalSignedInSectionsProps, CreditNotePreviewModalProps, CustomerPortalDashboardData (+4 more)

### Community 30 - "GiftVouchersModal.tsx"
Cohesion: 0.36
Nodes (7): GiftVouchersModalProps, PRESET_AMOUNTS, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 31 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

### Community 33 - "StockAuditModal.tsx"
Cohesion: 0.43
Nodes (5): StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

### Community 35 - "PromotionsManager.tsx"
Cohesion: 0.50
Nodes (3): CATEGORIES, PromotionRule, PromotionType

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 132 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `types.ts`, `POSBilling.tsx`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `StorePortalSettings.tsx`, `SmartRestockPredictorModal.tsx`, `SaleTransaction`, `getCloudUser`, `FirstTimeSetupModal.tsx`, `Product`, `GiftVouchersModal.tsx`, `OfflineSyncIndicator.tsx`, `StockAuditModal.tsx`, `PromotionsManager.tsx`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.0844932844932845 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `StockAuditModal.tsx`, `types.ts`, `PromotionsManager.tsx`, `POSBilling.tsx`, `App.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `StorePortalSettings.tsx`, `SmartRestockPredictorModal.tsx`, `SaleTransaction`, `getCloudUser`, `FirstTimeSetupModal.tsx`, `Product`, `GiftVouchersModal.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08412698412698413 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `EscPosBuilder`, `types.ts`, `PromotionsManager.tsx`, `POSBilling.tsx`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `StorePortalSettings.tsx`, `SmartRestockPredictorModal.tsx`, `SaleTransaction`, `getCloudUser`, `FirstTimeSetupModal.tsx`, `Product`, `GiftVouchersModal.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.08080808080808081 - nodes in this community are weakly interconnected._