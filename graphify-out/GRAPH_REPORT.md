# Graph Report - Garment POS  (2026-12-28)

## Corpus Check
- 102 files · ~248,945 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 734 nodes · 2586 edges · 40 communities (33 shown, 7 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 115 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `91c4262f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- POSBilling.tsx
- EscPosBuilder
- AppContextType
- safeUpsert
- useApp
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
- InventoryManager.tsx
- getCloudUser
- ReturnsExchangeManager.tsx
- @tailwindcss/vite
- types.ts
- AppProvider
- ClothingCategory
- Navbar.tsx
- FirstTimeSetupModal.tsx
- pos_rules.md
- FirstTimeSetupModal.tsx
- ErrorBoundary
- VendorPurchaseManager.tsx
- overrides
- Product
- motion@^12.23.24
- StockAuditModal.tsx
- react-dom
- recharts
- MatrixProductModal.tsx
- SmartRestockPredictorModal.tsx

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 98 edges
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

## Communities (40 total, 7 thin omitted)

### Community 0 - "POSBilling.tsx"
Cohesion: 0.08
Nodes (42): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, CustomerMeasurementModal, CustomerPurchasesModal(), RFMCampaignsManager(), LoyaltyStampCard() (+34 more)

### Community 1 - "EscPosBuilder"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 2 - "AppContextType"
Cohesion: 0.12
Nodes (16): AppContextType, SupabaseConfig, AlterationDetails, BulkProductUpdate, CartItem, CloudUser, CouponCode, CustomerStampLog (+8 more)

### Community 3 - "safeUpsert"
Cohesion: 0.07
Nodes (41): asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig(), asyncSyncDayRegister() (+33 more)

### Community 4 - "useApp"
Cohesion: 0.06
Nodes (89): jsbarcode, lucide-react, qrcode, react, AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), DayRegisterManager() (+81 more)

### Community 5 - "App.tsx"
Cohesion: 0.14
Nodes (24): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+16 more)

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
Nodes (21): dependencies, dotenv@^17.2.3, express@^4.21.2, @google/genai@^2.4.0, html5-qrcode@^2.3.8, jsbarcode@^3.12.3, lucide-react@^0.546.0, qrcode@^1.5.4 (+13 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): vite@^8.3.0, @vitejs/plugin-react@^6.1.1, vite, @vitejs/plugin-react, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.14
Nodes (29): CustomerDisplay(), loadActiveCompanyFallback(), loadAnyCompanyLogoFallback(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY (+21 more)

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

### Community 18 - "InventoryManager.tsx"
Cohesion: 0.19
Nodes (12): SearchableOption, SearchableSelectProps, DeadStockLiquidatorModal(), InventoryManager(), InventoryManagerProps, MatrixProductModal(), SmartRestockPredictorModal(), StockTransferModal() (+4 more)

### Community 19 - "getCloudUser"
Cohesion: 0.19
Nodes (18): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), deleteStoreNotification(), fetchPushSubscriptionsCount(), fetchStoreNotifications() (+10 more)

### Community 20 - "ReturnsExchangeManager.tsx"
Cohesion: 0.20
Nodes (9): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ReturnsExchangeManager(), CreditNoteItem, getAudioContext(), playScannerBeep(), activeStreams, installCameraGuardian() (+1 more)

### Community 22 - "types.ts"
Cohesion: 0.09
Nodes (23): EditSaleModalProps, CATEGORIES, ALL_PERMISSION_ACTIONS, AppTabDefinition, AuthState, CreditStatus, CustomerCreditPaymentAllocation, CustomerDisplayItem (+15 more)

### Community 23 - "AppProvider"
Cohesion: 0.21
Nodes (17): AppProvider(), safeLoad(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier(), getCloudSession() (+9 more)

### Community 24 - "ClothingCategory"
Cohesion: 0.20
Nodes (13): ArticlePreset, CustomItemModalProps, CustomItemPayload, GARMENT_PRICE_CHIPS, SectionConfig, SectionKey, SECTIONS, SERVICE_PRICE_CHIPS (+5 more)

### Community 25 - "Navbar.tsx"
Cohesion: 0.28
Nodes (10): OfflineSyncIndicator(), Navbar(), NavbarProps, updateCustomerRequirementStatus(), CustomerRequirement, clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem (+2 more)

### Community 26 - "FirstTimeSetupModal.tsx"
Cohesion: 0.20
Nodes (10): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, AlterationRecord, Company, CompanyType (+2 more)

### Community 29 - "FirstTimeSetupModal.tsx"
Cohesion: 0.26
Nodes (8): LoginLockScreen(), GarmentOsLogo(), GarmentOsLogoProps, FirstTimeSetupModal(), FirstTimeSetupModalProps, Sidebar(), SidebarProps, UserRole

### Community 30 - "ErrorBoundary"
Cohesion: 0.17
Nodes (3): ErrorBoundary, Props, State

### Community 31 - "VendorPurchaseManager.tsx"
Cohesion: 0.29
Nodes (9): SearchableSelect(), EditSaleModal(), SalesRegister(), ExtractedInvoiceItem, InvoiceInwardingModal(), InvoiceInwardingModalProps, SAMPLE_INVOICES, VendorPurchaseManager() (+1 more)

### Community 33 - "Product"
Cohesion: 0.25
Nodes (9): BulkUpdateModal(), BulkUpdateModalProps, DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, StockTransferModalProps, PortalPublicGrowthSectionsProps, Product (+1 more)

### Community 35 - "StockAuditModal.tsx"
Cohesion: 0.43
Nodes (5): StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

### Community 38 - "MatrixProductModal.tsx"
Cohesion: 0.40
Nodes (5): MatrixProductModalProps, PRESET_COLORS, PRESET_SIZE_GROUPS, MatrixBatchProductInput, SUBCATEGORIES_BY_CATEGORY

### Community 39 - "SmartRestockPredictorModal.tsx"
Cohesion: 0.50
Nodes (4): RestockPrediction, SmartRestockPredictorModalProps, PurchaseOrder, Vendor

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 134 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `POSBilling.tsx`, `App.tsx`, `AppContext.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `InventoryManager.tsx`, `getCloudUser`, `ReturnsExchangeManager.tsx`, `types.ts`, `ClothingCategory`, `Navbar.tsx`, `FirstTimeSetupModal.tsx`, `FirstTimeSetupModal.tsx`, `ErrorBoundary`, `VendorPurchaseManager.tsx`, `Product`, `StockAuditModal.tsx`, `MatrixProductModal.tsx`, `SmartRestockPredictorModal.tsx`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `POSBilling.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08069381598793364 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `POSBilling.tsx`, `App.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `InventoryManager.tsx`, `getCloudUser`, `ReturnsExchangeManager.tsx`, `types.ts`, `ClothingCategory`, `Navbar.tsx`, `FirstTimeSetupModal.tsx`, `FirstTimeSetupModal.tsx`, `ErrorBoundary`, `VendorPurchaseManager.tsx`, `Product`, `StockAuditModal.tsx`, `MatrixProductModal.tsx`, `SmartRestockPredictorModal.tsx`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `AppContextType` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `POSBilling.tsx`, `Product`, `EscPosBuilder`, `App.tsx`, `AppContext.tsx`, `SmartRestockPredictorModal.tsx`, `CustomerDisplay.tsx`, `InventoryManager.tsx`, `getCloudUser`, `ReturnsExchangeManager.tsx`, `types.ts`, `Navbar.tsx`, `FirstTimeSetupModal.tsx`, `FirstTimeSetupModal.tsx`, `VendorPurchaseManager.tsx`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.07195121951219512 - nodes in this community are weakly interconnected._