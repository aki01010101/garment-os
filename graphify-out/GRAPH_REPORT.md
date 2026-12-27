# Graph Report - Garment POS  (2026-12-27)

## Corpus Check
- 102 files · ~248,223 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 731 nodes · 2574 edges · 34 communities (24 shown, 10 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 115 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `89a133a4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- GiftVouchersModal.tsx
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
- CompanySettings.tsx
- BarcodeSvg.tsx
- main.tsx
- dotenv@^17.2.3
- types.ts
- AppProvider
- jsbarcode
- @supabase/supabase-js
- FirstTimeSetupModal.tsx
- pos_rules.md
- vite
- LoyaltyStampCardConfig
- overrides
- EditSaleModal.tsx
- motion@^12.23.24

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
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `CustomerDisplay()` --calls--> `LoyaltyStampCard()`  [EXTRACTED]
  src/components/pos/CustomerDisplay.tsx → src/components/loyalty/LoyaltyStampCard.tsx
- `CustomerDisplay()` --calls--> `buildUpiPaymentUri()`  [EXTRACTED]
  src/components/pos/CustomerDisplay.tsx → src/utils/upi.ts

## Import Cycles
- None detected.

## Communities (34 total, 10 thin omitted)

### Community 0 - "GiftVouchersModal.tsx"
Cohesion: 0.36
Nodes (7): GiftVouchersModalProps, PRESET_AMOUNTS, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 1 - "escpos.ts"
Cohesion: 0.10
Nodes (37): BarcodeSvg(), GoogleReviewQr(), GoogleReviewQrProps, UpiPaymentQr(), UpiPaymentQrProps, LandingPage(), LandingPageProps, ThermalReceipt() (+29 more)

### Community 2 - "AppContextType"
Cohesion: 0.13
Nodes (15): AppContextType, SupabaseConfig, AlterationDetails, BulkProductUpdate, CartItem, CashDrop, CloudUser, CouponCode (+7 more)

### Community 3 - "safeUpsert"
Cohesion: 0.08
Nodes (49): StorePortalSettings(), asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig() (+41 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.07
Nodes (74): lucide-react, react, AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps (+66 more)

### Community 5 - "App.tsx"
Cohesion: 0.08
Nodes (41): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+33 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (33): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STAMP_CARD_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS (+25 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.05
Nodes (69): SearchableOption, SearchableSelect(), SearchableSelectProps, BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField() (+61 more)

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
Cohesion: 0.16
Nodes (26): CustomerDisplay(), loadActiveCompanyFallback(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig (+18 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.11
Nodes (33): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), LogoCropModal(), LogoCropModalProps, LogoCropShape (+25 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "CompanySettings.tsx"
Cohesion: 0.33
Nodes (5): ACCENT_COLOR_PRESETS, CompanySettings(), RETURN_POLICY_PRESETS, CompanyType, LogoDisplayMode

### Community 20 - "main.tsx"
Cohesion: 0.08
Nodes (21): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ErrorBoundary, Props, State, StockAuditModal(), StockAuditModalProps, StoreCreditNotesModalProps (+13 more)

### Community 22 - "types.ts"
Cohesion: 0.09
Nodes (30): FirstTimeSetupModal(), FirstTimeSetupModalProps, CATEGORIES, PromotionsManager(), ALL_APP_TABS, ALL_PERMISSION_ACTIONS, AppTabDefinition, AuthState (+22 more)

### Community 23 - "AppProvider"
Cohesion: 0.23
Nodes (16): AppProvider(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier(), getCloudSession(), getSupabase() (+8 more)

### Community 26 - "FirstTimeSetupModal.tsx"
Cohesion: 0.27
Nodes (9): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, PortalSignedInSectionsProps, CustomerPortalDashboardData, AlterationRecord, Company, DayEndRegister (+1 more)

### Community 33 - "EditSaleModal.tsx"
Cohesion: 0.25
Nodes (8): DigitalReceiptModalProps, ThermalReceiptProps, EditSaleModalProps, PaymentMode, SaleItem, SaleTransaction, SplitPaymentBreakdown, CustomerSpendMetrics

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 132 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `POSBilling.tsx` to `GiftVouchersModal.tsx`, `escpos.ts`, `EditSaleModal.tsx`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `CompanySettings.tsx`, `BarcodeSvg.tsx`, `main.tsx`, `types.ts`, `FirstTimeSetupModal.tsx`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10396270396270396 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `POSBilling.tsx` to `GiftVouchersModal.tsx`, `escpos.ts`, `EditSaleModal.tsx`, `App.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `CompanySettings.tsx`, `main.tsx`, `types.ts`, `FirstTimeSetupModal.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `AppContextType` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `POSBilling.tsx` to `GiftVouchersModal.tsx`, `escpos.ts`, `EditSaleModal.tsx`, `safeUpsert`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `CompanySettings.tsx`, `BarcodeSvg.tsx`, `main.tsx`, `types.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.07993197278911565 - nodes in this community are weakly interconnected._