# Graph Report - Garment POS  (2026-12-23)

## Corpus Check
- 102 files · ~244,671 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 724 nodes · 2550 edges · 28 communities (20 shown, 8 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a288c8ef`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- EscPosBuilder
- safeUpsert
- POSBilling.tsx
- AlterationsManager.tsx
- AppContext.tsx
- InventoryManager.tsx
- package.json
- supabase.ts
- dependencies
- compilerOptions
- vite.config.ts
- CustomerDisplay.tsx
- scripts
- portalPinAuth.ts
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- getCloudUser
- AppProvider
- react
- pos_rules.md
- html5-qrcode
- motion@^12.23.24
- react-dom
- recharts
- @vitejs/plugin-react
- overrides

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 100 edges
2. `react` - 73 edges
3. `lucide-react` - 70 edges
4. `getCloudUser()` - 47 edges
5. `AppProvider()` - 47 edges
6. `AppContextType` - 42 edges
7. `getSupabase()` - 35 edges
8. `EscPosBuilder` - 32 edges
9. `printThermalReceiptHtml()` - 32 edges
10. `ThermalReceipt()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `PortalPublicGrowthSectionsProps` --references--> `Product`  [EXTRACTED]
  src/components/portal/CustomerPortalDashboardSections.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `PriceTagGenerator()` --calls--> `SearchableSelect()`  [EXTRACTED]
  src/components/tags/PriceTagGenerator.tsx → src/components/common/SearchableSelect.tsx

## Import Cycles
- None detected.

## Communities (28 total, 8 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.09
Nodes (58): lucide-react, qrcode, react, AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal() (+50 more)

### Community 1 - "EscPosBuilder"
Cohesion: 0.30
Nodes (9): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+1 more)

### Community 3 - "safeUpsert"
Cohesion: 0.07
Nodes (41): asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncDayRegister(), asyncSyncGiftVoucher() (+33 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.06
Nodes (71): ManagerPinOverrideModal(), SignaturePadModal(), CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal, CustomerMeasurementModalProps, GARMENT_TYPES (+63 more)

### Community 5 - "AlterationsManager.tsx"
Cohesion: 0.11
Nodes (12): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ErrorBoundary, Props, State, ReturnsExchangeManager(), CreditNoteItem, getAudioContext() (+4 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.05
Nodes (84): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, BarcodeSvgProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, RestockPrediction, SmartRestockPredictorModalProps (+76 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.05
Nodes (65): SearchableOption, SearchableSelect(), SearchableSelectProps, BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField() (+57 more)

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
Nodes (29): UpiPaymentQrProps, CustomerDisplay(), CustomerDisplayManager(), asyncSyncCustomerDisplayConfig(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY (+21 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "portalPinAuth.ts"
Cohesion: 0.46
Nodes (7): verifyOrSetupCustomerPortalPin(), clean10(), clearStoredDeviceToken(), deviceKey(), getOrCreateDeviceToken(), getStoredDeviceToken(), hashCustomerPin()

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "getCloudUser"
Cohesion: 0.13
Nodes (31): PortalPublicGrowthSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS (+23 more)

### Community 21 - "AppProvider"
Cohesion: 0.21
Nodes (17): AppProvider(), safeLoad(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier(), getCloudSession() (+9 more)

### Community 23 - "react"
Cohesion: 0.07
Nodes (46): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+38 more)

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 131 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `POSBilling.tsx`, `AlterationsManager.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `getCloudUser`, `react`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.09294320137693632 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `POSBilling.tsx`, `AlterationsManager.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `getCloudUser`, `react`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.07195121951219512 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `EscPosBuilder`, `POSBilling.tsx`, `AlterationsManager.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `getCloudUser`, `react`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `POSBilling.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05658263305322129 - nodes in this community are weakly interconnected._