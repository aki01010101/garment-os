# Graph Report - Garment POS  (2026-12-31)

## Corpus Check
- 109 files · ~261,029 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 791 nodes · 2759 edges · 38 communities (29 shown, 9 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9e161f16`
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
- package.json
- StorePortalSettings.tsx
- PromotionsManager.tsx
- AppProvider
- types.ts
- dynamicPwaManifest.ts
- LoyaltyStampCard.tsx
- GiftVouchersModal.tsx
- AlterationsManager.tsx
- pos_rules.md
- CustomerRequirementsInbox.tsx
- motion@^12.23.24
- react-dom
- @tailwindcss/vite
- CompanySettings.tsx
- html5-qrcode
- react-is@^19.3.1
- recharts
- @supabase/supabase-js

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
- `registerPrinterRoutes()` --calls--> `handleViteCatalogModelGenMiddleware()`  [EXTRACTED]
  vite.config.ts → api/catalog-model-gen.ts
- `registerPrinterRoutes()` --calls--> `handleViteTryOnMiddleware()`  [EXTRACTED]
  vite.config.ts → api/virtual-tryon.ts
- `PortalPublicGrowthSectionsProps` --references--> `Product`  [EXTRACTED]
  src/components/portal/CustomerPortalDashboardSections.tsx → src/types.ts
- `TryOnBagItem` --references--> `Product`  [EXTRACTED]
  src/components/portal/VirtualTryOnTab.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js

## Import Cycles
- None detected.

## Communities (38 total, 9 thin omitted)

### Community 0 - "EscPosBuilder"
Cohesion: 0.30
Nodes (9): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+1 more)

### Community 1 - "escpos.ts"
Cohesion: 0.09
Nodes (58): lucide-react, react, TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps, ZReportPreviewModal(), BarcodeSvg() (+50 more)

### Community 2 - "supabase.ts"
Cohesion: 0.18
Nodes (26): asyncSyncCustomerMeasurement(), DEFAULT_SUPABASE_ANON_KEY, DEFAULT_SUPABASE_URL, fetchCustomerPortalDashboardData(), mapAlterationFromDb(), mapCampaignTemplateFromDb(), mapCommissionConfigFromDb(), mapCompanyFromDb() (+18 more)

### Community 3 - "getCloudUser"
Cohesion: 0.09
Nodes (44): asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig(), asyncSyncDayRegister() (+36 more)

### Community 4 - "useApp"
Cohesion: 0.07
Nodes (58): SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal, CustomerMeasurementModalProps, GARMENT_TYPES (+50 more)

### Community 5 - "App.tsx"
Cohesion: 0.06
Nodes (46): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+38 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (31): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+23 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.06
Nodes (67): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber() (+59 more)

### Community 8 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+9 more)

### Community 9 - "SmartRestockPredictorModal.tsx"
Cohesion: 0.50
Nodes (4): RestockPrediction, SmartRestockPredictorModalProps, PurchaseOrder, Vendor

### Community 10 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, express@^4.21.2, @google/genai@^2.4.0, jsbarcode@^3.12.3, lucide-react@^0.546.0, qrcode@^1.5.4, react@^19.0.1, @types/jsbarcode@^3.11.4 (+8 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "catalog-model-gen.ts"
Cohesion: 0.09
Nodes (31): buildShotPrompt(), CatalogModelGenRequest, CatalogModelGenResponse, GeneratedCatalogShot, GeneratedShotKind, generateSingleShot(), generateWithGemini(), generateWithPollinations() (+23 more)

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.08
Nodes (48): qrcode, GoogleReviewQr(), GoogleReviewQrProps, UpiPaymentQr(), UpiPaymentQrProps, CompanySettings(), CustomerDisplay(), loadActiveCompanyFallback() (+40 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.15
Nodes (25): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), LOADING_STAGES, SIZES_BY_GENDER, TryOnBagItem (+17 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "package.json"
Cohesion: 0.18
Nodes (10): dotenv@^17.2.3, vite@^8.3.0, name, overrides, esbuild, private, type, version (+2 more)

### Community 19 - "StorePortalSettings.tsx"
Cohesion: 0.15
Nodes (20): CameraPhotoModal(), CameraPhotoModalProps, LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), DEFAULT_STORE_PORTAL_CONFIG (+12 more)

### Community 20 - "PromotionsManager.tsx"
Cohesion: 0.50
Nodes (3): CATEGORIES, PromotionRule, PromotionType

### Community 21 - "AppProvider"
Cohesion: 0.23
Nodes (16): AppProvider(), asyncSyncDeleteProduct(), asyncSyncDeletePromotion(), asyncSyncDeleteSale(), clearSupabaseCredentials(), displayAuthIdentifier(), getCloudSession(), getSupabase() (+8 more)

### Community 22 - "types.ts"
Cohesion: 0.08
Nodes (39): AppContextType, SupabaseConfig, AlterationDetails, AppTabDefinition, AssociateCommissionPayout, AuthState, BulkProductUpdate, CartItem (+31 more)

### Community 23 - "dynamicPwaManifest.ts"
Cohesion: 0.43
Nodes (7): applyDynamicStoreManifest(), DynamicManifestOptions, loadImage(), renderSquarePngIcon(), toAbsoluteUrl(), upsertLinkTag(), upsertMetaTag()

### Community 24 - "LoyaltyStampCard.tsx"
Cohesion: 0.67
Nodes (3): LoyaltyStampCardProps, DEFAULT_STAMP_CARD_CONFIG, LoyaltyStampCardConfig

### Community 25 - "GiftVouchersModal.tsx"
Cohesion: 0.53
Nodes (5): drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 26 - "AlterationsManager.tsx"
Cohesion: 0.31
Nodes (8): AlterationNotifyModal(), AlterationNotifyModalProps, AlterationsManager(), TailorTagPreviewModalProps, ZReportPreviewModalProps, AlterationRecord, Company, DayEndRegister

### Community 29 - "CustomerRequirementsInbox.tsx"
Cohesion: 0.47
Nodes (5): CustomerRequirementsInbox(), fetchCustomerRequirements(), mapRequirementFromDb(), updateCustomerRequirementStatus(), CustomerRequirement

### Community 33 - "CompanySettings.tsx"
Cohesion: 0.40
Nodes (4): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, CompanyType, LogoDisplayMode

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 147 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `escpos.ts` to `CompanySettings.tsx`, `useApp`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `SmartRestockPredictorModal.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `package.json`, `StorePortalSettings.tsx`, `PromotionsManager.tsx`, `types.ts`, `LoyaltyStampCard.tsx`, `AlterationsManager.tsx`, `CustomerRequirementsInbox.tsx`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0896358543417367 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `escpos.ts` to `CompanySettings.tsx`, `useApp`, `App.tsx`, `InventoryManager.tsx`, `SmartRestockPredictorModal.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `package.json`, `StorePortalSettings.tsx`, `PromotionsManager.tsx`, `types.ts`, `LoyaltyStampCard.tsx`, `AlterationsManager.tsx`, `CustomerRequirementsInbox.tsx`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `getCloudUser` be split into smaller, more focused modules?**
  _Cohesion score 0.08985200845665962 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `escpos.ts` to `EscPosBuilder`, `CompanySettings.tsx`, `useApp`, `App.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `SmartRestockPredictorModal.tsx`, `CustomerDisplay.tsx`, `StorePortalSettings.tsx`, `PromotionsManager.tsx`, `types.ts`, `AlterationsManager.tsx`, `CustomerRequirementsInbox.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.06997929606625258 - nodes in this community are weakly interconnected._