# Graph Report - Garment POS  (2027-01-01)

## Corpus Check
- 113 files · ~262,663 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 803 nodes · 2778 edges · 33 communities (31 shown, 2 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `952a4029`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EscPosBuilder
- escpos.ts
- supabase.ts
- getCloudUser
- useApp
- App.tsx
- AppContext.tsx
- InventoryManager.tsx
- package.json
- SmartRestockPredictorModal.tsx
- dependencies
- compilerOptions
- catalog-model-gen.ts
- CustomerDisplay.tsx
- scripts
- CustomerPortalPage.tsx
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- vite.config.ts
- StorePortalSettings.tsx
- virtual-tryon.ts
- Product
- types.ts
- dynamicPwaManifest.ts
- _storeMeta.ts
- GiftVouchersModal.tsx
- SaleTransaction
- pos_rules.md
- CustomerRequirementsInbox.tsx
- OfflineSyncIndicator.tsx
- StockAuditModal.tsx
- CompanySettings.tsx

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 98 edges
2. `react` - 76 edges
3. `lucide-react` - 73 edges
4. `AppProvider()` - 49 edges
5. `getCloudUser()` - 48 edges
6. `AppContextType` - 44 edges
7. `getSupabase()` - 36 edges
8. `Product` - 33 edges
9. `EscPosBuilder` - 32 edges
10. `Customer` - 32 edges

## Surprising Connections (you probably didn't know these)
- `TryOnBagItem` --references--> `Product`  [EXTRACTED]
  src/components/portal/VirtualTryOnTab.tsx → src/types.ts
- `CustomerPurchasesModalProps` --references--> `Customer`  [EXTRACTED]
  src/components/crm/CustomerPurchasesModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `handleViteCatalogModelGenMiddleware()`  [EXTRACTED]
  vite.config.ts → api/catalog-model-gen.ts
- `registerPrinterRoutes()` --calls--> `handleViteTryOnMiddleware()`  [EXTRACTED]
  vite.config.ts → api/virtual-tryon.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js

## Import Cycles
- None detected.

## Communities (33 total, 2 thin omitted)

### Community 0 - "EscPosBuilder"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 1 - "escpos.ts"
Cohesion: 0.08
Nodes (71): jsbarcode, lucide-react, qrcode, react, TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps (+63 more)

### Community 2 - "supabase.ts"
Cohesion: 0.16
Nodes (28): asyncSyncCustomerDisplayConfig(), asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), mapAlterationFromDb(), mapCampaignTemplateFromDb(), mapCommissionConfigFromDb() (+20 more)

### Community 3 - "getCloudUser"
Cohesion: 0.08
Nodes (58): AppProvider(), asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncDayRegister() (+50 more)

### Community 4 - "useApp"
Cohesion: 0.11
Nodes (39): ManagerPinOverrideModal(), SignaturePadModal(), CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal, CustomerProfileModal(), CustomerProfileModalProps (+31 more)

### Community 5 - "App.tsx"
Cohesion: 0.05
Nodes (46): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+38 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.11
Nodes (28): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+20 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.05
Nodes (72): CameraPhotoModal(), CameraPhotoModalProps, SearchableOption, SearchableSelect(), SearchableSelectProps, WhatsAppLookbookModal(), BulkCsvImportModal(), BulkCsvImportModalProps (+64 more)

### Community 8 - "package.json"
Cohesion: 0.11
Nodes (23): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+15 more)

### Community 9 - "SmartRestockPredictorModal.tsx"
Cohesion: 0.50
Nodes (4): RestockPrediction, SmartRestockPredictorModalProps, PurchaseOrder, Vendor

### Community 10 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, express@^4.21.2, html5-qrcode@^2.3.8, jsbarcode@^3.12.3, lucide-react@^0.546.0, motion@^12.23.24, qrcode@^1.5.4, react@^19.0.1 (+19 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "catalog-model-gen.ts"
Cohesion: 0.17
Nodes (14): buildShotPrompt(), CatalogModelGenRequest, CatalogModelGenResponse, GeneratedCatalogShot, GeneratedShotKind, generateSingleShot(), generateWithGemini(), generateWithPollinations() (+6 more)

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.13
Nodes (30): UpiPaymentQrProps, CustomerDisplay(), loadActiveCompanyFallback(), loadAnyCompanyLogoFallback(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME (+22 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.18
Nodes (22): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), VirtualTryOnTab(), DEFAULT_STORE_PORTAL_CONFIG, fetchStoreNewArrivals() (+14 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "vite.config.ts"
Cohesion: 0.17
Nodes (11): handleViteCatalogModelGenMiddleware(), readJsonBody(), handleViteTryOnMiddleware(), dotenv@^17.2.3, @vitejs/plugin-react@^6.1.1, dotenv, @vitejs/plugin-react, detectPrintersAndPorts() (+3 more)

### Community 19 - "StorePortalSettings.tsx"
Cohesion: 0.17
Nodes (18): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), deleteStoreNotification(), fetchPushSubscriptionsCount(), fetchStorePortalConfig() (+10 more)

### Community 20 - "virtual-tryon.ts"
Cohesion: 0.29
Nodes (12): generateWithBytez(), generateWithNvidia(), generateWithOpenRouter(), ProviderImageResult, buildTryOnPrompt(), generateVirtualTryOn(), handler(), tryFalAi() (+4 more)

### Community 21 - "Product"
Cohesion: 0.19
Nodes (11): DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, MatrixProductModalProps, StockTransferModalProps, PortalPublicGrowthSectionsProps, MatrixBatchProductInput, Product (+3 more)

### Community 22 - "types.ts"
Cohesion: 0.08
Nodes (36): CATEGORIES, AppContextType, SupabaseConfig, AlterationDetails, AppTabDefinition, AssociateCommissionPayout, AuthState, CartItem (+28 more)

### Community 23 - "dynamicPwaManifest.ts"
Cohesion: 0.43
Nodes (7): applyDynamicStoreManifest(), DynamicManifestOptions, loadImage(), renderSquarePngIcon(), toAbsoluteUrl(), upsertLinkTag(), upsertMetaTag()

### Community 24 - "_storeMeta.ts"
Cohesion: 0.29
Nodes (8): handler(), escapeHtml(), handler(), handler(), DEFAULT_META, getServerSupabase(), ResolvedStoreMeta, resolveStoreMeta()

### Community 25 - "GiftVouchersModal.tsx"
Cohesion: 0.33
Nodes (8): GiftVouchersModal(), GiftVouchersModalProps, PRESET_AMOUNTS, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 26 - "SaleTransaction"
Cohesion: 0.24
Nodes (12): TailorTagPreviewModalProps, PortalSignedInSectionsProps, DigitalReceiptModalProps, ThermalReceiptProps, CreditNotePreviewModalProps, EditSaleModalProps, CustomerPortalDashboardData, AlterationRecord (+4 more)

### Community 29 - "CustomerRequirementsInbox.tsx"
Cohesion: 0.39
Nodes (6): Navbar(), NavbarProps, fetchCustomerRequirements(), mapRequirementFromDb(), updateCustomerRequirementStatus(), CustomerRequirement

### Community 30 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

### Community 31 - "StockAuditModal.tsx"
Cohesion: 0.43
Nodes (5): StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

### Community 33 - "CompanySettings.tsx"
Cohesion: 0.17
Nodes (10): ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, FirstTimeSetupModalProps, Company, CompanyType, DayEndRegister, LogoDisplayMode (+2 more)

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 149 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `escpos.ts` to `CompanySettings.tsx`, `useApp`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `SmartRestockPredictorModal.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `StorePortalSettings.tsx`, `Product`, `types.ts`, `GiftVouchersModal.tsx`, `SaleTransaction`, `CustomerRequirementsInbox.tsx`, `OfflineSyncIndicator.tsx`, `StockAuditModal.tsx`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07538659793814433 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `escpos.ts` to `CompanySettings.tsx`, `useApp`, `App.tsx`, `InventoryManager.tsx`, `package.json`, `SmartRestockPredictorModal.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `StorePortalSettings.tsx`, `Product`, `types.ts`, `GiftVouchersModal.tsx`, `SaleTransaction`, `CustomerRequirementsInbox.tsx`, `OfflineSyncIndicator.tsx`, `StockAuditModal.tsx`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `getCloudUser` be split into smaller, more focused modules?**
  _Cohesion score 0.0822746521476104 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `escpos.ts` to `EscPosBuilder`, `CompanySettings.tsx`, `useApp`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `SmartRestockPredictorModal.tsx`, `CustomerDisplay.tsx`, `StorePortalSettings.tsx`, `Product`, `types.ts`, `GiftVouchersModal.tsx`, `CustomerRequirementsInbox.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.1099290780141844 - nodes in this community are weakly interconnected._