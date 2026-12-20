# Graph Report - Garment POS  (2026-12-20)

## Corpus Check
- 101 files · ~239,221 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 695 nodes · 2496 edges · 34 communities (26 shown, 8 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bff73560`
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
- AlterationsManager.tsx
- GiftVouchersModal.tsx
- AppProvider
- AppContextType
- motion@^12.23.24
- CompanySettings.tsx
- EditSaleModal.tsx
- LoyaltyStampCard.tsx
- pos_rules.md
- overrides
- html5-qrcode
- react-dom
- recharts
- @vitejs/plugin-react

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
Cohesion: 0.07
Nodes (79): lucide-react, qrcode, react, App(), AppContent(), AlterationsManager(), TailorTagPreviewModal(), CloudAuthModal() (+71 more)

### Community 1 - "types.ts"
Cohesion: 0.08
Nodes (26): StockTransferModalProps, CATEGORIES, ALL_APP_TABS, AppTabDefinition, AuthState, CreditNoteItem, CreditStatus, CustomerCreditPaymentAllocation (+18 more)

### Community 2 - "EscPosBuilder"
Cohesion: 0.30
Nodes (9): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+1 more)

### Community 3 - "safeUpsert"
Cohesion: 0.07
Nodes (41): asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig(), asyncSyncDayRegister() (+33 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.07
Nodes (56): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, UpiPaymentQr(), CelebrationEvent, CelebrationsManager(), CustomerCRM() (+48 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.12
Nodes (10): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ErrorBoundary, Props, State, getAudioContext(), playScannerBeep(), activeStreams (+2 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.11
Nodes (29): AppContext, INITIAL_GIFT_VOUCHERS, STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS, INITIAL_CAMPAIGN_TEMPLATES (+21 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.06
Nodes (62): BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine(), BulkUpdateModal() (+54 more)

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
Cohesion: 0.13
Nodes (28): UpiPaymentQrProps, CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig (+20 more)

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

### Community 19 - "AlterationsManager.tsx"
Cohesion: 0.33
Nodes (7): AlterationNotifyModal(), AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, AlterationRecord, Company, DayEndRegister

### Community 20 - "GiftVouchersModal.tsx"
Cohesion: 0.31
Nodes (9): GiftVouchersModal(), GiftVouchersModalProps, PRESET_AMOUNTS, GiftVoucher, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage() (+1 more)

### Community 21 - "AppProvider"
Cohesion: 0.21
Nodes (17): AppProvider(), safeLoad(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier(), getCloudSession() (+9 more)

### Community 22 - "AppContextType"
Cohesion: 0.12
Nodes (16): AppContextType, SupabaseConfig, AlterationDetails, AssociateCommissionPayout, CartItem, CashDrop, CloudUser, CouponCode (+8 more)

### Community 24 - "CompanySettings.tsx"
Cohesion: 0.40
Nodes (4): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, CompanyType, LogoDisplayMode

### Community 25 - "EditSaleModal.tsx"
Cohesion: 0.40
Nodes (4): EditSaleModalProps, PaymentMode, SaleItem, SplitPaymentBreakdown

### Community 26 - "LoyaltyStampCard.tsx"
Cohesion: 0.67
Nodes (3): LoyaltyStampCardProps, DEFAULT_STAMP_CARD_CONFIG, LoyaltyStampCardConfig

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 123 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `types.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `AlterationsManager.tsx`, `GiftVouchersModal.tsx`, `CompanySettings.tsx`, `EditSaleModal.tsx`, `LoyaltyStampCard.tsx`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.07253476611883691 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `types.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `AlterationsManager.tsx`, `GiftVouchersModal.tsx`, `CompanySettings.tsx`, `EditSaleModal.tsx`, `LoyaltyStampCard.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0812807881773399 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `types.ts`, `EscPosBuilder`, `POSBilling.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `getCloudUser`, `AlterationsManager.tsx`, `GiftVouchersModal.tsx`, `CompanySettings.tsx`, `EditSaleModal.tsx`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.07195121951219512 - nodes in this community are weakly interconnected._