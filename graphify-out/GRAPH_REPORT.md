# Graph Report - Garment POS  (2026-12-20)

## Corpus Check
- 101 files · ~239,458 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 712 nodes · 2515 edges · 34 communities (27 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2294a19f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- types.ts
- EscPosBuilder
- safeUpsert
- POSBilling.tsx
- StockAuditModal.tsx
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
- getCloudUser
- AlterationRecord
- GiftVouchersModal.tsx
- getCloudUser
- AppContextType
- motion@^12.23.24
- CompanySettings.tsx
- Product
- StockAuditModal.tsx
- pos_rules.md
- overrides
- signUpWithEmail
- react-dom
- recharts
- @tailwindcss/vite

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

## Communities (34 total, 7 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.05
Nodes (101): jsbarcode, lucide-react, react, AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay (+93 more)

### Community 1 - "types.ts"
Cohesion: 0.08
Nodes (27): StockTransferModalProps, EditSaleModalProps, CATEGORIES, AppTabDefinition, AuthState, CreditNoteItem, CreditStatus, CustomerCreditPaymentAllocation (+19 more)

### Community 2 - "EscPosBuilder"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 3 - "safeUpsert"
Cohesion: 0.08
Nodes (45): AppProvider(), asyncSyncAlteration(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncDayRegister(), asyncSyncGiftVoucher() (+37 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.09
Nodes (49): ManagerPinOverrideModal(), SignaturePadModal(), CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal, CustomerMeasurementModalProps, GARMENT_TYPES (+41 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.11
Nodes (12): AlterationNotifyModal(), AlterationsManager(), CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ErrorBoundary, Props, State, getAudioContext() (+4 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (31): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+23 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.08
Nodes (43): WhatsAppLookbookModal(), BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine() (+35 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "supabase.ts"
Cohesion: 0.15
Nodes (30): asyncSyncCampaignTemplates(), asyncSyncCustomerDisplayConfig(), asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), mapAlterationFromDb(), mapCampaignTemplateFromDb() (+22 more)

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
Cohesion: 0.18
Nodes (17): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, sanitizeSafeUrl(), DEFAULT_STORE_PORTAL_CONFIG, resetCustomerPortalPinByAdmin(), updateCustomerProfileFromPortal(), verifyOrSetupCustomerPortalPin() (+9 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "getCloudUser"
Cohesion: 0.26
Nodes (10): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalTheme, DEFAULT_PORTAL_THEME, getPortalButtonRadiusClass(), getPortalFontStyle() (+2 more)

### Community 19 - "AlterationRecord"
Cohesion: 0.20
Nodes (12): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, PortalSignedInSectionsProps, StoreCreditNotesModalProps, CreditNotePreviewModalProps, CustomerPortalDashboardData, AlterationRecord (+4 more)

### Community 20 - "GiftVouchersModal.tsx"
Cohesion: 0.36
Nodes (7): GiftVouchersModalProps, PRESET_AMOUNTS, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 21 - "getCloudUser"
Cohesion: 0.22
Nodes (22): CustomerPortalPage(), StorePortalSettings(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), deleteStoreNotification(), fetchCustomerRequirements(), fetchPushSubscriptionsCount() (+14 more)

### Community 22 - "AppContextType"
Cohesion: 0.14
Nodes (14): AppContextType, SupabaseConfig, AlterationDetails, CartItem, CashDrop, CloudUser, CouponCode, CustomerStampLog (+6 more)

### Community 24 - "CompanySettings.tsx"
Cohesion: 0.40
Nodes (4): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, CompanyType, LogoDisplayMode

### Community 25 - "Product"
Cohesion: 0.16
Nodes (15): DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, MatrixProductModalProps, RestockPrediction, SmartRestockPredictorModalProps, PortalPublicGrowthSectionsProps, ExtractedInvoiceItem (+7 more)

### Community 26 - "StockAuditModal.tsx"
Cohesion: 0.43
Nodes (5): StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

### Community 30 - "signUpWithEmail"
Cohesion: 0.50
Nodes (4): displayAuthIdentifier(), normalizeAuthIdentifier(), signInWithEmail(), signUpWithEmail()

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 123 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `types.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `AlterationRecord`, `GiftVouchersModal.tsx`, `CompanySettings.tsx`, `Product`, `StockAuditModal.tsx`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.05356376127093173 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `types.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `AlterationRecord`, `GiftVouchersModal.tsx`, `CompanySettings.tsx`, `Product`, `StockAuditModal.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08172043010752689 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `types.ts`, `EscPosBuilder`, `POSBilling.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `getCloudUser`, `AlterationRecord`, `GiftVouchersModal.tsx`, `getCloudUser`, `CompanySettings.tsx`, `Product`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.08080808080808081 - nodes in this community are weakly interconnected._