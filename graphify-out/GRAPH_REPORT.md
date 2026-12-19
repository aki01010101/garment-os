# Graph Report - Garment POS  (2026-12-19)

## Corpus Check
- 98 files · ~233,593 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 678 nodes · 2433 edges · 31 communities (22 shown, 9 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8ec5af6e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- types.ts
- EscPosBuilder
- supabase.ts
- POSBilling.tsx
- StockAuditModal.tsx
- AppContext.tsx
- SmartRestockPredictorModal.tsx
- package.json
- InventoryManager.tsx
- dependencies
- compilerOptions
- vite.config.ts
- CustomerDisplay.tsx
- scripts
- AppContextType
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- AlterationRecord
- CustomerPortalDashboardSections.tsx
- react-dom
- SaleTransaction
- recharts
- motion@^12.23.24
- overrides
- OfflineSyncIndicator.tsx
- LoyaltyStampCard.tsx
- pos_rules.md
- html5-qrcode
- @vitejs/plugin-react

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 100 edges
2. `react` - 71 edges
3. `lucide-react` - 68 edges
4. `AppProvider()` - 47 edges
5. `getCloudUser()` - 45 edges
6. `AppContextType` - 42 edges
7. `getSupabase()` - 33 edges
8. `EscPosBuilder` - 32 edges
9. `printThermalReceiptHtml()` - 32 edges
10. `ThermalReceipt()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `StockTransferModalProps` --references--> `Product`  [EXTRACTED]
  src/components/inventory/StockTransferModal.tsx → src/types.ts
- `CustomerLedgerModalProps` --references--> `Customer`  [EXTRACTED]
  src/components/khata/CustomerLedgerModal.tsx → src/types.ts
- `PaymentReminderModalProps` --references--> `Customer`  [EXTRACTED]
  src/components/khata/PaymentReminderModal.tsx → src/types.ts
- `ExtractedInvoiceItem` --references--> `ClothingCategory`  [EXTRACTED]
  src/components/vendors/InvoiceInwardingModal.tsx → src/types.ts
- `PortalPublicGrowthSectionsProps` --references--> `Product`  [EXTRACTED]
  src/components/portal/CustomerPortalDashboardSections.tsx → src/types.ts

## Import Cycles
- None detected.

## Communities (31 total, 9 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.08
Nodes (73): lucide-react, react, App(), AppContent(), AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), CloudAuthModal() (+65 more)

### Community 1 - "types.ts"
Cohesion: 0.09
Nodes (23): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, StockTransferModalProps, ALL_APP_TABS, AppTabDefinition, AuthState, CompanyType, CreditNoteItem (+15 more)

### Community 2 - "EscPosBuilder"
Cohesion: 0.18
Nodes (20): ThermalReceipt(), disconnectBluetoothPrinter(), disconnectUsbPrinter(), EscPosBuilder, EscPosOptions, findWritableCharacteristic(), forgetBluetoothPrinter(), formatCreditNoteToEscPos() (+12 more)

### Community 3 - "supabase.ts"
Cohesion: 0.05
Nodes (117): CustomerRequirementsInbox(), PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), StorePortalSettings(), AppProvider() (+109 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.08
Nodes (52): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal (+44 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.14
Nodes (6): ErrorBoundary, Props, State, activeStreams, installCameraGuardian(), stopAllCameraHardware()

### Community 6 - "AppContext.tsx"
Cohesion: 0.11
Nodes (30): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STAMP_CARD_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS (+22 more)

### Community 7 - "SmartRestockPredictorModal.tsx"
Cohesion: 0.50
Nodes (4): RestockPrediction, SmartRestockPredictorModalProps, PurchaseOrder, Vendor

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "InventoryManager.tsx"
Cohesion: 0.07
Nodes (50): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, WhatsAppLookbookModal(), BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField() (+42 more)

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
Cohesion: 0.14
Nodes (28): qrcode, CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig (+20 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "AppContextType"
Cohesion: 0.14
Nodes (14): AppContextType, SupabaseConfig, AlterationDetails, AssociateCommissionPayout, CartItem, CashDrop, CloudUser, CouponCode (+6 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "AlterationRecord"
Cohesion: 0.38
Nodes (6): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, AlterationRecord, Company, DayEndRegister

### Community 19 - "CustomerPortalDashboardSections.tsx"
Cohesion: 0.16
Nodes (16): PortalPublicGrowthSectionsProps, PortalSignedInSectionsProps, GiftVouchersModal(), GiftVouchersModalProps, PRESET_AMOUNTS, StoreCreditNotesModal(), StoreCreditNotesModalProps, CreditNotePreviewModalProps (+8 more)

### Community 21 - "SaleTransaction"
Cohesion: 0.24
Nodes (8): DigitalReceiptModalProps, ThermalReceiptProps, EditSaleModalProps, PaymentMode, SaleItem, SaleTransaction, SplitPaymentBreakdown, CustomerSpendMetrics

### Community 25 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 120 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `types.ts`, `supabase.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `SmartRestockPredictorModal.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplay.tsx`, `AlterationRecord`, `CustomerPortalDashboardSections.tsx`, `SaleTransaction`, `OfflineSyncIndicator.tsx`, `LoyaltyStampCard.tsx`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.07582436959971786 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `types.ts`, `supabase.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `SmartRestockPredictorModal.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplay.tsx`, `AlterationRecord`, `CustomerPortalDashboardSections.tsx`, `SaleTransaction`, `OfflineSyncIndicator.tsx`, `LoyaltyStampCard.tsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09230769230769231 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `types.ts`, `EscPosBuilder`, `supabase.ts`, `POSBilling.tsx`, `AppContext.tsx`, `SmartRestockPredictorModal.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `CustomerPortalDashboardSections.tsx`, `SaleTransaction`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05357856857257097 - nodes in this community are weakly interconnected._