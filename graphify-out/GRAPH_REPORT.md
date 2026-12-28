# Graph Report - Garment POS  (2026-12-28)

## Corpus Check
- 102 files · ~249,088 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 735 nodes · 2590 edges · 36 communities (28 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 115 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fda21e38`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- GiftVouchersModal.tsx
- escpos.ts
- AppContextType
- safeUpsert
- useApp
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
- Navbar.tsx
- getCloudUser
- SaleTransaction
- html5-qrcode
- types.ts
- signUpWithEmail
- @vitejs/plugin-react
- Navbar.tsx
- FirstTimeSetupModal.tsx
- pos_rules.md
- overrides
- Product
- motion@^12.23.24
- StockAuditModal.tsx
- react-dom
- recharts
- SmartRestockPredictorModal.tsx

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 98 edges
2. `react` - 73 edges
3. `lucide-react` - 70 edges
4. `AppProvider()` - 49 edges
5. `getCloudUser()` - 47 edges
6. `AppContextType` - 44 edges
7. `getSupabase()` - 35 edges
8. `EscPosBuilder` - 32 edges
9. `printThermalReceiptHtml()` - 32 edges
10. `ThermalReceipt()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `POSBilling()` --calls--> `CameraBarcodeScannerModal()`  [EXTRACTED]
  src/components/pos/POSBilling.tsx → src/components/common/CameraBarcodeScannerModal.tsx
- `POSBilling()` --calls--> `UpiPaymentQr()`  [EXTRACTED]
  src/components/pos/POSBilling.tsx → src/components/common/UpiPaymentQr.tsx

## Import Cycles
- None detected.

## Communities (36 total, 8 thin omitted)

### Community 0 - "GiftVouchersModal.tsx"
Cohesion: 0.36
Nodes (7): GiftVouchersModalProps, PRESET_AMOUNTS, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 1 - "escpos.ts"
Cohesion: 0.10
Nodes (41): qrcode, GoogleReviewQr(), GoogleReviewQrProps, UpiPaymentQr(), UpiPaymentQrProps, CompanySettings(), ThermalReceipt(), PrinterGuideModal() (+33 more)

### Community 2 - "AppContextType"
Cohesion: 0.12
Nodes (16): AppContextType, SupabaseConfig, AlterationDetails, CartItem, CashDrop, CloudUser, CouponCode, CustomerStampLog (+8 more)

### Community 3 - "safeUpsert"
Cohesion: 0.08
Nodes (46): AppProvider(), safeLoad(), asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer() (+38 more)

### Community 4 - "useApp"
Cohesion: 0.07
Nodes (77): lucide-react, react, TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps, ZReportPreviewModal(), BarcodeSvg() (+69 more)

### Community 5 - "App.tsx"
Cohesion: 0.05
Nodes (47): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+39 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.12
Nodes (28): AppContext, INITIAL_GIFT_VOUCHERS, STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS, INITIAL_CAMPAIGN_TEMPLATES (+20 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.06
Nodes (59): SearchableOption, SearchableSelect(), SearchableSelectProps, BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField() (+51 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "supabase.ts"
Cohesion: 0.14
Nodes (31): asyncSyncCustomerDisplayConfig(), asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), getSupabaseConfig(), mapAlterationFromDb(), mapCampaignTemplateFromDb() (+23 more)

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
Cohesion: 0.16
Nodes (27): CustomerDisplay(), loadActiveCompanyFallback(), loadAnyCompanyLogoFallback(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY (+19 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.16
Nodes (29): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale() (+21 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "Navbar.tsx"
Cohesion: 0.39
Nodes (7): CustomerRequirementsInbox(), Navbar(), NavbarProps, fetchCustomerRequirements(), mapRequirementFromDb(), updateCustomerRequirementStatus(), CustomerRequirement

### Community 19 - "getCloudUser"
Cohesion: 0.21
Nodes (15): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), deleteStoreNotification(), fetchPushSubscriptionsCount(), saveStorePortalConfig() (+7 more)

### Community 20 - "SaleTransaction"
Cohesion: 0.25
Nodes (8): DigitalReceiptModalProps, ThermalReceiptProps, EditSaleModalProps, PaymentMode, SaleItem, SaleTransaction, SplitPaymentBreakdown, CustomerSpendMetrics

### Community 22 - "types.ts"
Cohesion: 0.08
Nodes (26): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, LoyaltyStampCardProps, CATEGORIES, AppTabDefinition, AuthState, CompanyType, CreditStatus (+18 more)

### Community 23 - "signUpWithEmail"
Cohesion: 0.50
Nodes (4): displayAuthIdentifier(), normalizeAuthIdentifier(), signInWithEmail(), signUpWithEmail()

### Community 25 - "Navbar.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

### Community 26 - "FirstTimeSetupModal.tsx"
Cohesion: 0.21
Nodes (12): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, PortalSignedInSectionsProps, StoreCreditNotesModalProps, CreditNotePreviewModalProps, CustomerPortalDashboardData, AlterationRecord (+4 more)

### Community 33 - "Product"
Cohesion: 0.19
Nodes (11): DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, MatrixProductModalProps, StockTransferModalProps, PortalPublicGrowthSectionsProps, MatrixBatchProductInput, Product (+3 more)

### Community 35 - "StockAuditModal.tsx"
Cohesion: 0.43
Nodes (5): StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

### Community 39 - "SmartRestockPredictorModal.tsx"
Cohesion: 0.50
Nodes (4): RestockPrediction, SmartRestockPredictorModalProps, PurchaseOrder, Vendor

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 134 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `GiftVouchersModal.tsx`, `escpos.ts`, `Product`, `StockAuditModal.tsx`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `SmartRestockPredictorModal.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `Navbar.tsx`, `getCloudUser`, `SaleTransaction`, `types.ts`, `Navbar.tsx`, `FirstTimeSetupModal.tsx`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09577464788732394 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `GiftVouchersModal.tsx`, `escpos.ts`, `Product`, `StockAuditModal.tsx`, `App.tsx`, `InventoryManager.tsx`, `package.json`, `SmartRestockPredictorModal.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `Navbar.tsx`, `getCloudUser`, `SaleTransaction`, `types.ts`, `Navbar.tsx`, `FirstTimeSetupModal.tsx`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `AppContextType` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `GiftVouchersModal.tsx`, `escpos.ts`, `Product`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `SmartRestockPredictorModal.tsx`, `CustomerDisplay.tsx`, `Navbar.tsx`, `getCloudUser`, `SaleTransaction`, `types.ts`, `Navbar.tsx`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.0782608695652174 - nodes in this community are weakly interconnected._