# Graph Report - Garment POS  (2026-12-19)

## Corpus Check
- 96 files · ~224,392 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 653 nodes · 2309 edges · 30 communities (21 shown, 9 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 110 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d8ba4e38`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- types.ts
- escpos.ts
- supabase.ts
- CustomerCRM.tsx
- StockAuditModal.tsx
- AppContext.tsx
- OfflineSyncIndicator.tsx
- package.json
- InventoryManager.tsx
- dependencies
- compilerOptions
- vite.config.ts
- CustomerDisplayManager.tsx
- scripts
- PromotionsManager.tsx
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- CompanySettings.tsx
- GiftVouchersModal.tsx
- react-dom
- html5-qrcode
- recharts
- motion@^12.23.24
- overrides
- @vitejs/plugin-react
- StockTransferModal.tsx
- pos_rules.md
- CustomerCreditPayment

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 100 edges
2. `react` - 70 edges
3. `lucide-react` - 67 edges
4. `AppProvider()` - 47 edges
5. `AppContextType` - 42 edges
6. `getCloudUser()` - 36 edges
7. `EscPosBuilder` - 32 edges
8. `printThermalReceiptHtml()` - 32 edges
9. `ThermalReceipt()` - 31 edges
10. `Customer` - 28 edges

## Surprising Connections (you probably didn't know these)
- `StockTransferModalProps` --references--> `Product`  [EXTRACTED]
  src/components/inventory/StockTransferModal.tsx → src/types.ts
- `WhatsAppLookbookModalProps` --references--> `Customer`  [EXTRACTED]
  src/components/crm/WhatsAppLookbookModal.tsx → src/types.ts
- `CustomerLedgerModalProps` --references--> `Customer`  [EXTRACTED]
  src/components/khata/CustomerLedgerModal.tsx → src/types.ts
- `PaymentReminderModalProps` --references--> `Customer`  [EXTRACTED]
  src/components/khata/PaymentReminderModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js

## Import Cycles
- None detected.

## Communities (30 total, 9 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.08
Nodes (73): lucide-react, qrcode, react, App(), AppContent(), AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal() (+65 more)

### Community 1 - "types.ts"
Cohesion: 0.08
Nodes (36): AppContextType, SupabaseConfig, AlterationDetails, AppTabDefinition, AssociateCommissionPayout, AuthState, BulkProductUpdate, CartItem (+28 more)

### Community 2 - "escpos.ts"
Cohesion: 0.20
Nodes (17): ThermalReceipt(), disconnectBluetoothPrinter(), disconnectUsbPrinter(), EscPosBuilder, EscPosOptions, forgetBluetoothPrinter(), formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos() (+9 more)

### Community 3 - "supabase.ts"
Cohesion: 0.06
Nodes (98): CustomerRequirementsInbox(), BeforeInstallPromptEvent, CustomerPortalPage(), StorePortalSettings(), AppProvider(), asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs() (+90 more)

### Community 4 - "CustomerCRM.tsx"
Cohesion: 0.09
Nodes (47): ManagerPinOverrideModal(), SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal, CustomerMeasurementModalProps (+39 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.10
Nodes (15): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ErrorBoundary, Props, State, StockAuditModal(), StockAuditModalProps, StockAuditItem (+7 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (31): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+23 more)

### Community 7 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "InventoryManager.tsx"
Cohesion: 0.07
Nodes (54): WhatsAppLookbookModal(), WhatsAppLookbookModalProps, BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber() (+46 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, dotenv@^17.2.3, express@^4.21.2, @google/genai@^2.4.0, jsbarcode@^3.12.3, lucide-react@^0.546.0, qrcode@^1.5.4, react@^19.0.1 (+12 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): @tailwindcss/vite@^4.3.3, vite@^8.3.0, @tailwindcss/vite, vite, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "CustomerDisplayManager.tsx"
Cohesion: 0.15
Nodes (27): CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig, DEFAULT_CUSTOMER_DISPLAY_CONFIG (+19 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "PromotionsManager.tsx"
Cohesion: 0.50
Nodes (3): CATEGORIES, PromotionRule, PromotionType

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "CompanySettings.tsx"
Cohesion: 0.20
Nodes (10): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, AlterationRecord, Company, CompanyType (+2 more)

### Community 19 - "GiftVouchersModal.tsx"
Cohesion: 0.31
Nodes (9): GiftVouchersModal(), GiftVouchersModalProps, PRESET_AMOUNTS, GiftVoucher, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage() (+1 more)

### Community 26 - "StockTransferModal.tsx"
Cohesion: 0.40
Nodes (4): StockTransferModalProps, StockTransferItem, StockTransferOrder, StockTransferStatus

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 119 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `supabase.ts`, `CustomerCRM.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `OfflineSyncIndicator.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplayManager.tsx`, `PromotionsManager.tsx`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`, `StockTransferModal.tsx`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.07670604831599365 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `supabase.ts`, `CustomerCRM.tsx`, `StockAuditModal.tsx`, `OfflineSyncIndicator.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplayManager.tsx`, `PromotionsManager.tsx`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`, `StockTransferModal.tsx`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07807807807807808 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `escpos.ts`, `supabase.ts`, `CustomerCRM.tsx`, `AppContext.tsx`, `OfflineSyncIndicator.tsx`, `InventoryManager.tsx`, `CustomerDisplayManager.tsx`, `PromotionsManager.tsx`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`, `StockTransferModal.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05958499904816295 - nodes in this community are weakly interconnected._