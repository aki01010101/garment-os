# Graph Report - Garment POS  (2026-12-31)

## Corpus Check
- 108 files · ~260,288 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 786 nodes · 2740 edges · 33 communities (27 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f225fb15`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EscPosBuilder
- escpos.ts
- AppContextType
- supabase.ts
- useApp
- App.tsx
- AppContext.tsx
- BulkCsvImportModal.tsx
- package.json
- InvoiceInwardingModal.tsx
- dependencies
- compilerOptions
- catalog-model-gen.ts
- CustomerDisplay.tsx
- scripts
- CustomerPortalPage.tsx
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- @google/genai
- CustomItemModal.tsx
- Product
- InventoryManager.tsx
- types.ts
- StockAuditModal.tsx
- LoyaltyStampCard.tsx
- GiftVouchersModal.tsx
- AlterationRecord
- pos_rules.md
- dotenv
- motion@^12.23.24
- react-dom
- @tailwindcss/vite

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 98 edges
2. `react` - 76 edges
3. `lucide-react` - 73 edges
4. `AppProvider()` - 49 edges
5. `getCloudUser()` - 48 edges
6. `AppContextType` - 44 edges
7. `getSupabase()` - 36 edges
8. `Product` - 33 edges
9. `Customer` - 32 edges
10. `EscPosBuilder` - 32 edges

## Surprising Connections (you probably didn't know these)
- `registerPrinterRoutes()` --calls--> `handleViteCatalogModelGenMiddleware()`  [EXTRACTED]
  vite.config.ts → api/catalog-model-gen.ts
- `EditSaleModalProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/sales/EditSaleModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `handleViteTryOnMiddleware()`  [EXTRACTED]
  vite.config.ts → api/virtual-tryon.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js

## Import Cycles
- None detected.

## Communities (33 total, 6 thin omitted)

### Community 0 - "EscPosBuilder"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 1 - "escpos.ts"
Cohesion: 0.09
Nodes (60): jsbarcode, lucide-react, react, AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal() (+52 more)

### Community 2 - "AppContextType"
Cohesion: 0.11
Nodes (19): MatrixProductModalProps, AppContextType, SupabaseConfig, AlterationDetails, AssociateCommissionPayout, BulkProductUpdate, CartItem, CashDrop (+11 more)

### Community 3 - "supabase.ts"
Cohesion: 0.05
Nodes (110): LogoCropModal(), LogoCropModalProps, LogoCropShape, SHAPE_OPTIONS, StorePortalSettings(), AppProvider(), safeLoad(), asyncSyncAlteration() (+102 more)

### Community 4 - "useApp"
Cohesion: 0.07
Nodes (58): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), UpiPaymentQr(), UpiPaymentQrProps, CelebrationEvent, CelebrationsManager(), CustomerCRM() (+50 more)

### Community 5 - "App.tsx"
Cohesion: 0.05
Nodes (49): AlterationsManager, App(), AppContent(), CustomerCRM, CustomerDisplay, CustomerDisplayManager, CustomerKhataManager, CustomerPortalPage (+41 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.11
Nodes (30): AppContext, INITIAL_GIFT_VOUCHERS, STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS, INITIAL_CAMPAIGN_TEMPLATES (+22 more)

### Community 7 - "BulkCsvImportModal.tsx"
Cohesion: 0.17
Nodes (21): BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine(), BulkCsvImportRow (+13 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "InvoiceInwardingModal.tsx"
Cohesion: 0.19
Nodes (14): SearchableOption, SearchableSelect(), SearchableSelectProps, RestockPrediction, SmartRestockPredictorModal(), SmartRestockPredictorModalProps, EditSaleModal(), SalesRegister() (+6 more)

### Community 10 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, express@^4.21.2, html5-qrcode@^2.3.8, jsbarcode@^3.12.3, lucide-react@^0.546.0, react@^19.0.1, react-is@^19.3.1, recharts@^3.10.1 (+14 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "catalog-model-gen.ts"
Cohesion: 0.09
Nodes (27): buildShotPrompt(), CatalogModelGenRequest, CatalogModelGenResponse, GeneratedCatalogShot, GeneratedShotKind, generateSingleShot(), generateWithGemini(), generateWithPollinations() (+19 more)

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.16
Nodes (27): CustomerDisplay(), loadActiveCompanyFallback(), loadAnyCompanyLogoFallback(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY (+19 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CustomerPortalPage.tsx"
Cohesion: 0.09
Nodes (36): CameraPhotoModal(), CameraPhotoModalProps, compressDataUrlIfNeeded(), GarmentPhotoStudio(), GarmentPhotoStudioProps, getPersonaBadgeText(), PRESET_SALE_PRICES, PRESET_SIZE_GROUPS (+28 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "@google/genai"
Cohesion: 0.33
Nodes (4): @google/genai@^2.4.0, overrides, esbuild, @google/genai

### Community 19 - "CustomItemModal.tsx"
Cohesion: 0.19
Nodes (13): ArticlePreset, CustomItemModalProps, CustomItemPayload, GARMENT_PRICE_CHIPS, SectionConfig, SectionKey, SECTIONS, SERVICE_PRICE_CHIPS (+5 more)

### Community 20 - "Product"
Cohesion: 0.19
Nodes (11): DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, StockTransferModal(), StockTransferModalProps, PortalPublicGrowthSectionsProps, TryOnBagItem, Product (+3 more)

### Community 21 - "InventoryManager.tsx"
Cohesion: 0.27
Nodes (10): WhatsAppLookbookModal(), BulkUpdateModal(), BulkUpdateModalProps, DeadStockLiquidatorModal(), InventoryManager(), InventoryManagerProps, MatrixProductModal(), CLOTHING_SIZE_GROUPS (+2 more)

### Community 22 - "types.ts"
Cohesion: 0.08
Nodes (27): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, EditSaleModalProps, ALL_PERMISSION_ACTIONS, AppTabDefinition, AuthState, CompanyType, CreditNoteItem (+19 more)

### Community 23 - "StockAuditModal.tsx"
Cohesion: 0.26
Nodes (9): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep(), getAudioContext() (+1 more)

### Community 24 - "LoyaltyStampCard.tsx"
Cohesion: 0.67
Nodes (3): LoyaltyStampCardProps, DEFAULT_STAMP_CARD_CONFIG, LoyaltyStampCardConfig

### Community 25 - "GiftVouchersModal.tsx"
Cohesion: 0.27
Nodes (9): qrcode@^1.5.4, qrcode, GiftVouchersModalProps, PRESET_AMOUNTS, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage() (+1 more)

### Community 26 - "AlterationRecord"
Cohesion: 0.20
Nodes (12): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, PortalSignedInSectionsProps, StoreCreditNotesModalProps, CreditNotePreviewModalProps, CustomerPortalDashboardData, AlterationRecord (+4 more)

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 146 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `escpos.ts` to `supabase.ts`, `useApp`, `App.tsx`, `AppContext.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `InvoiceInwardingModal.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `CustomItemModal.tsx`, `Product`, `InventoryManager.tsx`, `types.ts`, `StockAuditModal.tsx`, `LoyaltyStampCard.tsx`, `GiftVouchersModal.tsx`, `AlterationRecord`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `escpos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0908344733242134 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `escpos.ts` to `supabase.ts`, `useApp`, `App.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `InvoiceInwardingModal.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CustomerPortalPage.tsx`, `CustomItemModal.tsx`, `Product`, `InventoryManager.tsx`, `types.ts`, `StockAuditModal.tsx`, `LoyaltyStampCard.tsx`, `GiftVouchersModal.tsx`, `AlterationRecord`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `AppContextType` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `escpos.ts` to `EscPosBuilder`, `supabase.ts`, `useApp`, `App.tsx`, `AppContext.tsx`, `InvoiceInwardingModal.tsx`, `CustomerDisplay.tsx`, `Product`, `InventoryManager.tsx`, `types.ts`, `GiftVouchersModal.tsx`, `AlterationRecord`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05339435545385202 - nodes in this community are weakly interconnected._