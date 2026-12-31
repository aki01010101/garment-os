# Graph Report - Garment POS  (2026-12-31)

## Corpus Check
- 105 files · ~256,893 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 763 nodes · 2673 edges · 35 communities (32 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `96f84a80`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- SettingsManager.tsx
- escpos.ts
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
- virtual-tryon.ts
- getCloudUser
- EscPosBuilder
- VendorPurchaseManager.tsx
- types.ts
- StockAuditModal.tsx
- CustomItemModal.tsx
- Product
- CompanySettings.tsx
- pos_rules.md
- InventoryManager.tsx
- OfflineSyncIndicator.tsx
- Navbar.tsx
- AppProvider
- dynamicPwaManifest.ts
- vite

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 98 edges
2. `react` - 74 edges
3. `lucide-react` - 71 edges
4. `AppProvider()` - 49 edges
5. `getCloudUser()` - 48 edges
6. `AppContextType` - 44 edges
7. `getSupabase()` - 36 edges
8. `Product` - 33 edges
9. `EscPosBuilder` - 32 edges
10. `Customer` - 32 edges

## Surprising Connections (you probably didn't know these)
- `ExtractedInvoiceItem` --references--> `ClothingCategory`  [EXTRACTED]
  src/components/vendors/InvoiceInwardingModal.tsx → src/types.ts
- `PortalPublicGrowthSectionsProps` --references--> `Product`  [EXTRACTED]
  src/components/portal/CustomerPortalDashboardSections.tsx → src/types.ts
- `EditSaleModalProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/sales/EditSaleModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `handleViteTryOnMiddleware()`  [EXTRACTED]
  vite.config.ts → api/virtual-tryon.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js

## Import Cycles
- None detected.

## Communities (35 total, 3 thin omitted)

### Community 0 - "SettingsManager.tsx"
Cohesion: 0.15
Nodes (13): FirstTimeSetupModalProps, CATEGORIES, PromotionsManager(), ALL_APP_TABS, ALL_PERMISSION_ACTIONS, getDefaultModulePermissions(), ModulePermissionsMap, PermissionAction (+5 more)

### Community 1 - "escpos.ts"
Cohesion: 0.09
Nodes (59): jsbarcode, lucide-react, qrcode, react, AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), DayRegisterManager() (+51 more)

### Community 2 - "AppContextType"
Cohesion: 0.13
Nodes (15): AppContextType, SupabaseConfig, AlterationDetails, AssociateCommissionPayout, CartItem, CashDrop, CloudUser, CouponCode (+7 more)

### Community 3 - "safeUpsert"
Cohesion: 0.07
Nodes (41): asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig(), asyncSyncDayRegister() (+33 more)

### Community 4 - "useApp"
Cohesion: 0.05
Nodes (75): AlterationNotifyModalProps, TailorTagPreviewModalProps, ManagerPinOverrideModal(), SignaturePadModal(), UpiPaymentQr(), UpiPaymentQrProps, CelebrationEvent, CelebrationsManager() (+67 more)

### Community 5 - "App.tsx"
Cohesion: 0.07
Nodes (35): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+27 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (31): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+23 more)

### Community 7 - "BulkCsvImportModal.tsx"
Cohesion: 0.17
Nodes (20): BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine(), BulkCsvImportRow (+12 more)

### Community 8 - "package.json"
Cohesion: 0.11
Nodes (23): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+15 more)

### Community 9 - "supabase.ts"
Cohesion: 0.18
Nodes (26): asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), mapAlterationFromDb(), mapCampaignTemplateFromDb(), mapCommissionConfigFromDb(), mapCompanyFromDb() (+18 more)

### Community 10 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, express@^4.21.2, html5-qrcode@^2.3.8, jsbarcode@^3.12.3, lucide-react@^0.546.0, motion@^12.23.24, qrcode@^1.5.4, react@^19.0.1 (+15 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.16
Nodes (11): handleViteTryOnMiddleware(), dotenv@^17.2.3, @tailwindcss/vite@^4.3.3, @vitejs/plugin-react@^6.1.1, dotenv, @tailwindcss/vite, @vitejs/plugin-react, detectPrintersAndPorts() (+3 more)

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.16
Nodes (27): CustomerDisplay(), loadActiveCompanyFallback(), loadAnyCompanyLogoFallback(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY (+19 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.20
Nodes (21): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), VirtualTryOnTab(), fetchStoreNewArrivals(), fetchStoreTryOnProducts() (+13 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "virtual-tryon.ts"
Cohesion: 0.23
Nodes (10): buildTryOnPrompt(), generateVirtualTryOn(), handler(), tryFalAi(), tryGemini(), tryPollinations(), VirtualTryOnRequest, VirtualTryOnResponse (+2 more)

### Community 19 - "getCloudUser"
Cohesion: 0.16
Nodes (21): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), DEFAULT_STORE_PORTAL_CONFIG, deleteStoreNotification(), fetchPushSubscriptionsCount() (+13 more)

### Community 20 - "EscPosBuilder"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 21 - "VendorPurchaseManager.tsx"
Cohesion: 0.21
Nodes (13): SearchableOption, SearchableSelect(), SearchableSelectProps, RestockPrediction, SmartRestockPredictorModalProps, ExtractedInvoiceItem, InvoiceInwardingModal(), InvoiceInwardingModalProps (+5 more)

### Community 22 - "types.ts"
Cohesion: 0.10
Nodes (21): EditSaleModalProps, AppTabDefinition, AuthState, CreditNoteItem, CreditStatus, CustomerCreditPaymentAllocation, CustomerDisplayItem, CustomerDisplayState (+13 more)

### Community 23 - "StockAuditModal.tsx"
Cohesion: 0.26
Nodes (9): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep(), getAudioContext() (+1 more)

### Community 24 - "CustomItemModal.tsx"
Cohesion: 0.20
Nodes (13): ArticlePreset, CustomItemModalProps, CustomItemPayload, GARMENT_PRICE_CHIPS, SectionConfig, SectionKey, SECTIONS, SERVICE_PRICE_CHIPS (+5 more)

### Community 25 - "Product"
Cohesion: 0.22
Nodes (11): DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, StockTransferModalProps, LOADING_STAGES, SIZES_BY_GENDER, TryOnBagItem, TryOnGender (+3 more)

### Community 26 - "CompanySettings.tsx"
Cohesion: 0.22
Nodes (8): ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, CompanySettings(), RETURN_POLICY_PRESETS, Company, CompanyType, DayEndRegister, LogoDisplayMode

### Community 29 - "InventoryManager.tsx"
Cohesion: 0.18
Nodes (16): BulkUpdateModal(), BulkUpdateModalProps, DeadStockLiquidatorModal(), InventoryManager(), InventoryManagerProps, MatrixProductModal(), MatrixProductModalProps, PRESET_SALE_PRICES (+8 more)

### Community 30 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

### Community 31 - "Navbar.tsx"
Cohesion: 0.39
Nodes (7): CustomerRequirementsInbox(), Navbar(), NavbarProps, fetchCustomerRequirements(), mapRequirementFromDb(), updateCustomerRequirementStatus(), CustomerRequirement

### Community 32 - "AppProvider"
Cohesion: 0.23
Nodes (16): AppProvider(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier(), getCloudSession(), getSupabase() (+8 more)

### Community 33 - "dynamicPwaManifest.ts"
Cohesion: 0.43
Nodes (7): applyDynamicStoreManifest(), DynamicManifestOptions, loadImage(), renderSquarePngIcon(), toAbsoluteUrl(), upsertLinkTag(), upsertMetaTag()

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 142 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `escpos.ts` to `SettingsManager.tsx`, `useApp`, `App.tsx`, `AppContext.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `VendorPurchaseManager.tsx`, `types.ts`, `StockAuditModal.tsx`, `CustomItemModal.tsx`, `Product`, `CompanySettings.tsx`, `InventoryManager.tsx`, `OfflineSyncIndicator.tsx`, `Navbar.tsx`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08687516706762898 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `escpos.ts` to `SettingsManager.tsx`, `useApp`, `App.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `VendorPurchaseManager.tsx`, `types.ts`, `StockAuditModal.tsx`, `CustomItemModal.tsx`, `Product`, `CompanySettings.tsx`, `InventoryManager.tsx`, `OfflineSyncIndicator.tsx`, `Navbar.tsx`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `AppContextType` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `escpos.ts` to `SettingsManager.tsx`, `useApp`, `App.tsx`, `AppContext.tsx`, `CustomerDisplay.tsx`, `getCloudUser`, `EscPosBuilder`, `VendorPurchaseManager.tsx`, `types.ts`, `Product`, `CompanySettings.tsx`, `InventoryManager.tsx`, `OfflineSyncIndicator.tsx`, `Navbar.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.07195121951219512 - nodes in this community are weakly interconnected._