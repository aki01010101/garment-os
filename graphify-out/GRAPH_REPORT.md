# Graph Report - Garment POS  (2026-12-19)

## Corpus Check
- 97 files · ~230,456 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 669 nodes · 2395 edges · 27 communities (20 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `709f4572`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- types.ts
- EscPosBuilder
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
- POSBilling.tsx
- scripts
- Customer
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- AlterationRecord
- CustomerProfileModal.tsx
- react-dom
- @tailwindcss/vite
- recharts
- motion@^12.23.24
- overrides
- pos_rules.md

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 100 edges
2. `react` - 71 edges
3. `lucide-react` - 68 edges
4. `AppProvider()` - 47 edges
5. `getCloudUser()` - 43 edges
6. `AppContextType` - 42 edges
7. `EscPosBuilder` - 32 edges
8. `printThermalReceiptHtml()` - 32 edges
9. `getSupabase()` - 31 edges
10. `ThermalReceipt()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `CustomerLedgerModalProps` --references--> `Customer`  [EXTRACTED]
  src/components/khata/CustomerLedgerModal.tsx → src/types.ts
- `PaymentReminderModalProps` --references--> `Customer`  [EXTRACTED]
  src/components/khata/PaymentReminderModal.tsx → src/types.ts
- `DigitalReceiptModalProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/pos/DigitalReceiptModal.tsx → src/types.ts
- `ThermalReceiptProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/pos/ThermalReceipt.tsx → src/types.ts
- `EditSaleModalProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/sales/EditSaleModal.tsx → src/types.ts

## Import Cycles
- None detected.

## Communities (27 total, 7 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.07
Nodes (82): jsbarcode, lucide-react, react, App(), AppContent(), AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal() (+74 more)

### Community 1 - "types.ts"
Cohesion: 0.09
Nodes (23): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, EditSaleModalProps, ALL_APP_TABS, AppTabDefinition, AuthState, CompanyType, CreditNoteItem (+15 more)

### Community 2 - "EscPosBuilder"
Cohesion: 0.30
Nodes (9): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+1 more)

### Community 3 - "supabase.ts"
Cohesion: 0.06
Nodes (109): CustomerRequirementsInbox(), PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), StorePortalSettings(), AppProvider() (+101 more)

### Community 4 - "CustomerCRM.tsx"
Cohesion: 0.24
Nodes (18): CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerProfileModal(), CustomerPurchasesModal(), RFMCampaignsManager(), CustomerRFMProfile, getCustomerTier() (+10 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.14
Nodes (6): ErrorBoundary, Props, State, activeStreams, installCameraGuardian(), stopAllCameraHardware()

### Community 6 - "AppContext.tsx"
Cohesion: 0.07
Nodes (50): AppContext, AppContextType, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STAMP_CARD_CONFIG, DEFAULT_STORE_BRANCHES (+42 more)

### Community 7 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "InventoryManager.tsx"
Cohesion: 0.06
Nodes (59): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, WhatsAppLookbookModal(), WhatsAppLookbookModalProps, BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey (+51 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, dotenv@^17.2.3, express@^4.21.2, @google/genai@^2.4.0, html5-qrcode@^2.3.8, jsbarcode@^3.12.3, lucide-react@^0.546.0, qrcode@^1.5.4 (+13 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): vite@^8.3.0, @vitejs/plugin-react@^6.1.1, vite, @vitejs/plugin-react, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "POSBilling.tsx"
Cohesion: 0.06
Nodes (59): qrcode, ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, CustomerMeasurementModal, LoyaltyStampCard(), LoyaltyStampCardProps (+51 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "Customer"
Cohesion: 0.19
Nodes (14): CustomerMeasurementModalProps, GARMENT_TYPES, PRESET_STANDARDS, CustomerPurchasesModalProps, PortalSignedInSectionsProps, StoreCreditNotesModalProps, CreditNotePreviewModalProps, CustomerPortalDashboardData (+6 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "AlterationRecord"
Cohesion: 0.38
Nodes (6): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, AlterationRecord, Company, DayEndRegister

### Community 19 - "CustomerProfileModal.tsx"
Cohesion: 0.29
Nodes (7): CustomerProfileModalProps, RELATION_OPTIONS, SHIRT_SIZE_PRESETS, WAIST_SIZE_PRESETS, CustomerProfile, FamilyMember, FamilyRelation

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 120 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `types.ts`, `supabase.ts`, `CustomerCRM.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `OfflineSyncIndicator.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `POSBilling.tsx`, `Customer`, `AlterationRecord`, `CustomerProfileModal.tsx`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.06986506746626686 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `types.ts`, `supabase.ts`, `CustomerCRM.tsx`, `StockAuditModal.tsx`, `OfflineSyncIndicator.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `POSBilling.tsx`, `Customer`, `AlterationRecord`, `CustomerProfileModal.tsx`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09230769230769231 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `types.ts`, `EscPosBuilder`, `supabase.ts`, `CustomerCRM.tsx`, `AppContext.tsx`, `OfflineSyncIndicator.tsx`, `InventoryManager.tsx`, `POSBilling.tsx`, `Customer`, `CustomerProfileModal.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0568234746157429 - nodes in this community are weakly interconnected._