# Graph Report - Garment POS  (2026-12-31)

## Corpus Check
- 104 files · ~254,586 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 753 nodes · 2642 edges · 29 communities (25 shown, 4 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 115 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d7a0354e`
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
- FirstTimeSetupModal.tsx
- @tailwindcss/vite
- types.ts
- AppProvider
- @vitejs/plugin-react
- FirstTimeSetupModal.tsx
- pos_rules.md
- useApp

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 98 edges
2. `react` - 74 edges
3. `lucide-react` - 71 edges
4. `AppProvider()` - 49 edges
5. `getCloudUser()` - 47 edges
6. `AppContextType` - 44 edges
7. `getSupabase()` - 35 edges
8. `Product` - 33 edges
9. `Customer` - 32 edges
10. `EscPosBuilder` - 32 edges

## Surprising Connections (you probably didn't know these)
- `registerPrinterRoutes()` --calls--> `handleViteTryOnMiddleware()`  [EXTRACTED]
  vite.config.ts → api/virtual-tryon.ts
- `PortalPublicGrowthSectionsProps` --references--> `Product`  [EXTRACTED]
  src/components/portal/CustomerPortalDashboardSections.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js

## Import Cycles
- None detected.

## Communities (29 total, 4 thin omitted)

### Community 0 - "GiftVouchersModal.tsx"
Cohesion: 0.33
Nodes (8): GiftVouchersModal(), GiftVouchersModalProps, PRESET_AMOUNTS, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 1 - "escpos.ts"
Cohesion: 0.08
Nodes (63): jsbarcode@^3.12.3, qrcode@^1.5.4, jsbarcode, qrcode, TailorTagPreviewModal(), BarcodeSvg(), BarcodeSvgProps, GoogleReviewQr() (+55 more)

### Community 2 - "AppContextType"
Cohesion: 0.11
Nodes (19): AppContextType, SupabaseConfig, AlterationDetails, AssociateCommissionPayout, BulkProductUpdate, CartItem, CashDrop, CloudUser (+11 more)

### Community 3 - "safeUpsert"
Cohesion: 0.07
Nodes (41): asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig(), asyncSyncDayRegister() (+33 more)

### Community 4 - "useApp"
Cohesion: 0.07
Nodes (56): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal (+48 more)

### Community 5 - "App.tsx"
Cohesion: 0.05
Nodes (47): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+39 more)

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
Cohesion: 0.10
Nodes (21): dependencies, express@^4.21.2, html5-qrcode@^2.3.8, lucide-react@^0.546.0, motion@^12.23.24, react@^19.0.1, react-dom@^19.0.1, react-is@^19.3.1 (+13 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.19
Nodes (9): handleViteTryOnMiddleware(), dotenv@^17.2.3, vite@^8.3.0, dotenv, vite, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter() (+1 more)

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.14
Nodes (28): CustomerDisplay(), loadActiveCompanyFallback(), loadAnyCompanyLogoFallback(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY (+20 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.16
Nodes (25): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), VirtualTryOnTab(), fetchStoreNewArrivals(), lookupCustomerForPortal() (+17 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "virtual-tryon.ts"
Cohesion: 0.24
Nodes (9): buildTryOnPrompt(), generateVirtualTryOn(), handler(), tryGemini(), tryPollinations(), VirtualTryOnRequest, VirtualTryOnResponse, @google/genai@^2.4.0 (+1 more)

### Community 19 - "getCloudUser"
Cohesion: 0.19
Nodes (17): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), DEFAULT_STORE_PORTAL_CONFIG, deleteStoreNotification(), fetchPushSubscriptionsCount() (+9 more)

### Community 20 - "FirstTimeSetupModal.tsx"
Cohesion: 0.50
Nodes (3): FirstTimeSetupModalProps, UserAccount, UserRole

### Community 22 - "types.ts"
Cohesion: 0.07
Nodes (28): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, CATEGORIES, AppTabDefinition, AuthState, CLOTHING_SIZE_GROUPS, CompanyType, CreditNoteItem (+20 more)

### Community 23 - "AppProvider"
Cohesion: 0.23
Nodes (16): AppProvider(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier(), getCloudSession(), getSupabase() (+8 more)

### Community 26 - "FirstTimeSetupModal.tsx"
Cohesion: 0.22
Nodes (12): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, PortalPublicGrowthSectionsProps, PortalSignedInSectionsProps, CreditNotePreviewModalProps, CustomerPortalDashboardData, AlterationRecord (+4 more)

### Community 29 - "useApp"
Cohesion: 0.06
Nodes (75): lucide-react, react, AlterationNotifyModal(), AlterationsManager(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps, ZReportPreviewModal() (+67 more)

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 141 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `GiftVouchersModal.tsx`, `escpos.ts`, `useApp`, `App.tsx`, `AppContext.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `FirstTimeSetupModal.tsx`, `types.ts`, `FirstTimeSetupModal.tsx`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07544836116264687 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `GiftVouchersModal.tsx`, `escpos.ts`, `useApp`, `App.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `FirstTimeSetupModal.tsx`, `types.ts`, `FirstTimeSetupModal.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `AppContextType` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `GiftVouchersModal.tsx`, `escpos.ts`, `useApp`, `App.tsx`, `AppContext.tsx`, `CustomerDisplay.tsx`, `getCloudUser`, `FirstTimeSetupModal.tsx`, `types.ts`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.07195121951219512 - nodes in this community are weakly interconnected._