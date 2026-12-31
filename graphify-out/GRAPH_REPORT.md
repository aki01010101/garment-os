# Graph Report - Garment POS  (2026-12-31)

## Corpus Check
- 106 files · ~258,074 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 766 nodes · 2698 edges · 31 communities (27 shown, 4 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `de0c013b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AlterationsManager.tsx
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
- virtual-tryon.ts
- getCloudUser
- portalPinAuth.ts
- CreditNote
- types.ts
- StockAuditModal.tsx
- LoyaltyStampCardConfig
- AlterationRecord
- pos_rules.md
- OfflineSyncIndicator.tsx
- dynamicPwaManifest.ts
- vite

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 98 edges
2. `react` - 75 edges
3. `lucide-react` - 72 edges
4. `AppProvider()` - 49 edges
5. `getCloudUser()` - 48 edges
6. `AppContextType` - 44 edges
7. `getSupabase()` - 36 edges
8. `Product` - 33 edges
9. `EscPosBuilder` - 32 edges
10. `Customer` - 32 edges

## Surprising Connections (you probably didn't know these)
- `registerPrinterRoutes()` --calls--> `handleViteTryOnMiddleware()`  [EXTRACTED]
  vite.config.ts → api/virtual-tryon.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `CompanySettings()` --calls--> `CameraPhotoModal()`  [EXTRACTED]
  src/components/companies/CompanySettings.tsx → src/components/common/CameraPhotoModal.tsx

## Import Cycles
- None detected.

## Communities (31 total, 4 thin omitted)

### Community 0 - "AlterationsManager.tsx"
Cohesion: 0.18
Nodes (11): AlterationNotifyModal(), AlterationsManager(), CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ReturnsExchangeManager(), CreditNoteItem, getAudioContext(), playScannerBeep() (+3 more)

### Community 1 - "escpos.ts"
Cohesion: 0.10
Nodes (46): jsbarcode, TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps, ZReportPreviewModal(), BarcodeSvg(), BarcodeSvgProps (+38 more)

### Community 2 - "AppContextType"
Cohesion: 0.12
Nodes (17): AppContextType, SupabaseConfig, AlterationDetails, AssociateCommissionPayout, BulkProductUpdate, CartItem, CloudUser, CouponCode (+9 more)

### Community 3 - "safeUpsert"
Cohesion: 0.08
Nodes (47): AppProvider(), asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncDayRegister() (+39 more)

### Community 4 - "useApp"
Cohesion: 0.07
Nodes (68): lucide-react, react, ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager() (+60 more)

### Community 5 - "App.tsx"
Cohesion: 0.06
Nodes (52): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+44 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (33): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+25 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.05
Nodes (78): CameraPhotoModal(), CameraPhotoModalProps, SearchableOption, SearchableSelect(), SearchableSelectProps, BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES (+70 more)

### Community 8 - "package.json"
Cohesion: 0.11
Nodes (23): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+15 more)

### Community 9 - "supabase.ts"
Cohesion: 0.13
Nodes (33): asyncSyncCustomerDisplayConfig(), asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, displayAuthIdentifier(), fetchCustomerPortalDashboardData(), mapAlterationFromDb(), mapCampaignTemplateFromDb() (+25 more)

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
Cohesion: 0.13
Nodes (31): qrcode, UpiPaymentQrProps, CustomerDisplay(), loadActiveCompanyFallback(), loadAnyCompanyLogoFallback(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME (+23 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.19
Nodes (26): Navbar(), NavbarProps, PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), VirtualTryOnTab() (+18 more)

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
Nodes (19): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), DEFAULT_STORE_PORTAL_CONFIG, deleteStoreNotification(), fetchPushSubscriptionsCount() (+11 more)

### Community 20 - "portalPinAuth.ts"
Cohesion: 0.57
Nodes (6): clean10(), clearStoredDeviceToken(), deviceKey(), getOrCreateDeviceToken(), getStoredDeviceToken(), hashCustomerPin()

### Community 21 - "CreditNote"
Cohesion: 0.40
Nodes (6): PortalSignedInSectionsProps, StoreCreditNotesModalProps, CreditNotePreviewModalProps, CustomerPortalDashboardData, CreditNote, GiftVoucher

### Community 22 - "types.ts"
Cohesion: 0.09
Nodes (24): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, CATEGORIES, AppTabDefinition, AuthState, CompanyType, CreditStatus, CustomerCreditPaymentAllocation (+16 more)

### Community 23 - "StockAuditModal.tsx"
Cohesion: 0.43
Nodes (5): StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

### Community 26 - "AlterationRecord"
Cohesion: 0.38
Nodes (6): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, AlterationRecord, Company, DayEndRegister

### Community 30 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

### Community 33 - "dynamicPwaManifest.ts"
Cohesion: 0.43
Nodes (7): applyDynamicStoreManifest(), DynamicManifestOptions, loadImage(), renderSquarePngIcon(), toAbsoluteUrl(), upsertLinkTag(), upsertMetaTag()

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 143 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `AlterationsManager.tsx`, `escpos.ts`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `types.ts`, `StockAuditModal.tsx`, `AlterationRecord`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10339506172839506 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `AlterationsManager.tsx`, `escpos.ts`, `App.tsx`, `InventoryManager.tsx`, `package.json`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `types.ts`, `StockAuditModal.tsx`, `AlterationRecord`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `AppContextType` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `AlterationsManager.tsx`, `escpos.ts`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `getCloudUser`, `types.ts`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `safeUpsert` be split into smaller, more focused modules?**
  _Cohesion score 0.07678075855689177 - nodes in this community are weakly interconnected._