# Graph Report - Garment POS  (2026-12-10)

## Corpus Check
- 91 files · ~214,345 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 626 nodes · 2199 edges · 26 communities (20 shown, 6 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 109 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a4e7583b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- SaleTransaction
- escpos.ts
- supabase.ts
- CustomerCRM.tsx
- StockAuditModal.tsx
- AppContext.tsx
- CompanySettings.tsx
- package.json
- InventoryManager.tsx
- dependencies
- compilerOptions
- vite.config.ts
- CustomerDisplayManager.tsx
- scripts
- escpos.ts
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- types.ts
- react-dom
- StoreCreditNotesModal.tsx
- recharts
- motion@^12.23.24
- overrides
- @tailwindcss/vite
- pos_rules.md

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 94 edges
2. `react` - 67 edges
3. `lucide-react` - 64 edges
4. `AppProvider()` - 46 edges
5. `AppContextType` - 42 edges
6. `EscPosBuilder` - 32 edges
7. `printThermalReceiptHtml()` - 32 edges
8. `ThermalReceipt()` - 31 edges
9. `getCloudUser()` - 29 edges
10. `Customer` - 27 edges

## Surprising Connections (you probably didn't know these)
- `ExtractedInvoiceItem` --references--> `ClothingCategory`  [EXTRACTED]
  src/components/vendors/InvoiceInwardingModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `DigitalReceiptModalProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/pos/DigitalReceiptModal.tsx → src/types.ts

## Import Cycles
- None detected.

## Communities (26 total, 6 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.09
Nodes (44): lucide-react, react, App(), AppContent(), AlterationNotifyModal(), AlterationsManager(), CloudAuthModal(), LoginLockScreen() (+36 more)

### Community 1 - "SaleTransaction"
Cohesion: 0.25
Nodes (8): DigitalReceiptModalProps, ThermalReceiptProps, EditSaleModalProps, PaymentMode, SaleItem, SaleTransaction, SplitPaymentBreakdown, CustomerSpendMetrics

### Community 2 - "escpos.ts"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 3 - "supabase.ts"
Cohesion: 0.07
Nodes (82): AppProvider(), asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig() (+74 more)

### Community 4 - "CustomerCRM.tsx"
Cohesion: 0.10
Nodes (41): CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModalProps, GARMENT_TYPES, PRESET_STANDARDS, CustomerProfileModal(), CustomerProfileModalProps (+33 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.14
Nodes (6): ErrorBoundary, Props, State, activeStreams, installCameraGuardian(), stopAllCameraHardware()

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (32): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STAMP_CARD_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS (+24 more)

### Community 7 - "CompanySettings.tsx"
Cohesion: 0.20
Nodes (10): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, AlterationRecord, Company, CompanyType (+2 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "InventoryManager.tsx"
Cohesion: 0.07
Nodes (55): BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine(), BulkUpdateModal() (+47 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, dotenv@^17.2.3, express@^4.21.2, @google/genai@^2.4.0, html5-qrcode@^2.3.8, jsbarcode@^3.12.3, lucide-react@^0.546.0, qrcode@^1.5.4 (+13 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): vite@^8.3.0, @vitejs/plugin-react@^6.1.1, vite, @vitejs/plugin-react, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "CustomerDisplayManager.tsx"
Cohesion: 0.08
Nodes (46): ManagerPinOverrideModal(), SignaturePadModal(), SignaturePadModalProps, UpiPaymentQr(), UpiPaymentQrProps, CustomerMeasurementModal, LoyaltyStampCard(), LoyaltyStampCardProps (+38 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "escpos.ts"
Cohesion: 0.12
Nodes (39): jsbarcode, qrcode, TailorTagPreviewModal(), ZReportPreviewModal(), BarcodeSvg(), BarcodeSvgProps, GoogleReviewQr(), GoogleReviewQrProps (+31 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "types.ts"
Cohesion: 0.09
Nodes (35): CATEGORIES, AppContextType, SupabaseConfig, AlterationDetails, AppTabDefinition, AssociateCommissionPayout, AuthState, BulkProductUpdate (+27 more)

### Community 21 - "StoreCreditNotesModal.tsx"
Cohesion: 0.67
Nodes (3): StoreCreditNotesModalProps, CreditNotePreviewModalProps, CreditNote

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 117 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `SaleTransaction`, `CustomerCRM.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `CompanySettings.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplayManager.tsx`, `escpos.ts`, `types.ts`, `StoreCreditNotesModal.tsx`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.0913613749434645 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `SaleTransaction`, `CustomerCRM.tsx`, `StockAuditModal.tsx`, `CompanySettings.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplayManager.tsx`, `escpos.ts`, `types.ts`, `StoreCreditNotesModal.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0725760183591509 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `SaleTransaction`, `escpos.ts`, `CustomerCRM.tsx`, `AppContext.tsx`, `CompanySettings.tsx`, `InventoryManager.tsx`, `CustomerDisplayManager.tsx`, `escpos.ts`, `types.ts`, `StoreCreditNotesModal.tsx`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `CustomerCRM.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10377358490566038 - nodes in this community are weakly interconnected._