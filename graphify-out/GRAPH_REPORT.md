# Graph Report - Garment POS  (2026-12-20)

## Corpus Check
- 101 files · ~241,417 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 717 nodes · 2521 edges · 28 communities (26 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `386fdd89`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- types.ts
- EscPosBuilder
- safeUpsert
- POSBilling.tsx
- CameraBarcodeScannerModal.tsx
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
- AppProvider
- AppContextType
- react
- SaleTransaction
- ErrorBoundary
- pos_rules.md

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
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `SectionConfig` --references--> `ClothingCategory`  [EXTRACTED]
  src/components/pos/CustomItemModal.tsx → src/types.ts

## Import Cycles
- None detected.

## Communities (28 total, 2 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.10
Nodes (54): jsbarcode, lucide-react, AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps (+46 more)

### Community 1 - "types.ts"
Cohesion: 0.08
Nodes (25): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, StockTransferModalProps, ALL_APP_TABS, AppTabDefinition, AuthState, CompanyType, CreditNoteItem (+17 more)

### Community 2 - "EscPosBuilder"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 3 - "safeUpsert"
Cohesion: 0.07
Nodes (41): asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig(), asyncSyncDayRegister() (+33 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.07
Nodes (54): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, UpiPaymentQr(), CelebrationEvent, CelebrationsManager(), CustomerCRM() (+46 more)

### Community 5 - "CameraBarcodeScannerModal.tsx"
Cohesion: 0.17
Nodes (10): html5-qrcode@^2.3.8, react-dom@^19.0.1, html5-qrcode, react-dom, CameraBarcodeScannerModalProps, getAudioContext(), playScannerBeep(), activeStreams (+2 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.11
Nodes (29): AppContext, INITIAL_GIFT_VOUCHERS, STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS, INITIAL_CAMPAIGN_TEMPLATES (+21 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.05
Nodes (68): CameraBarcodeScannerModal(), WhatsAppLookbookModal(), BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber() (+60 more)

### Community 8 - "package.json"
Cohesion: 0.11
Nodes (23): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+15 more)

### Community 9 - "supabase.ts"
Cohesion: 0.17
Nodes (27): asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), mapAlterationFromDb(), mapCampaignTemplateFromDb(), mapCommissionConfigFromDb(), mapCompanyFromDb() (+19 more)

### Community 10 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, dotenv@^17.2.3, express@^4.21.2, @google/genai@^2.4.0, jsbarcode@^3.12.3, lucide-react@^0.546.0, motion@^12.23.24, qrcode@^1.5.4 (+15 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.17
Nodes (10): @tailwindcss/vite@^4.3.3, vite@^8.3.0, @vitejs/plugin-react@^6.1.1, @tailwindcss/vite, vite, @vitejs/plugin-react, detectPrintersAndPorts(), printRawToSerial() (+2 more)

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.13
Nodes (29): qrcode, UpiPaymentQrProps, CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY (+21 more)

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
Cohesion: 0.23
Nodes (11): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, PortalSignedInSectionsProps, CreditNotePreviewModalProps, CustomerPortalDashboardData, AlterationRecord, Company (+3 more)

### Community 20 - "GiftVouchersModal.tsx"
Cohesion: 0.36
Nodes (7): GiftVouchersModalProps, PRESET_AMOUNTS, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 21 - "AppProvider"
Cohesion: 0.21
Nodes (17): AppProvider(), safeLoad(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier(), getCloudSession() (+9 more)

### Community 22 - "AppContextType"
Cohesion: 0.13
Nodes (15): AppContextType, SupabaseConfig, AlterationDetails, BulkProductUpdate, CartItem, CashDrop, CloudUser, CouponCode (+7 more)

### Community 23 - "react"
Cohesion: 0.08
Nodes (44): react, AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager (+36 more)

### Community 24 - "SaleTransaction"
Cohesion: 0.23
Nodes (10): DigitalReceiptModalProps, ThermalReceiptProps, EditSaleModal(), EditSaleModalProps, SalesRegister(), PaymentMode, SaleItem, SaleTransaction (+2 more)

### Community 25 - "ErrorBoundary"
Cohesion: 0.20
Nodes (3): ErrorBoundary, Props, State

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 127 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `useApp`, `types.ts`, `POSBilling.tsx`, `CameraBarcodeScannerModal.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `AlterationRecord`, `GiftVouchersModal.tsx`, `SaleTransaction`, `ErrorBoundary`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.10105263157894737 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `types.ts`, `POSBilling.tsx`, `CameraBarcodeScannerModal.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `AlterationRecord`, `GiftVouchersModal.tsx`, `react`, `SaleTransaction`, `ErrorBoundary`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08465608465608465 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `types.ts`, `EscPosBuilder`, `POSBilling.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `getCloudUser`, `GiftVouchersModal.tsx`, `react`, `SaleTransaction`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.07195121951219512 - nodes in this community are weakly interconnected._