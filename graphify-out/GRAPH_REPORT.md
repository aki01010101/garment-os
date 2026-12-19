# Graph Report - Garment POS  (2026-12-19)

## Corpus Check
- 98 files · ~231,712 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 676 nodes · 2420 edges · 26 communities (19 shown, 7 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b4bd7de3`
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
- InvoiceInwardingModal.tsx
- package.json
- InventoryManager.tsx
- dependencies
- compilerOptions
- vite.config.ts
- CustomerDisplay.tsx
- scripts
- CompanySettings.tsx
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- AlterationRecord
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
- `ExtractedInvoiceItem` --references--> `ClothingCategory`  [EXTRACTED]
  src/components/vendors/InvoiceInwardingModal.tsx → src/types.ts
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

## Communities (26 total, 7 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.07
Nodes (76): jsbarcode, lucide-react, react, App(), AppContent(), AlterationsManager(), TailorTagPreviewModal(), CloudAuthModal() (+68 more)

### Community 1 - "types.ts"
Cohesion: 0.08
Nodes (38): BarcodeSvgProps, AppContextType, SupabaseConfig, ALL_APP_TABS, AlterationDetails, AppTabDefinition, AssociateCommissionPayout, AuthState (+30 more)

### Community 2 - "EscPosBuilder"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 3 - "supabase.ts"
Cohesion: 0.05
Nodes (117): qrcode, CustomerRequirementsInbox(), PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), StorePortalSettings() (+109 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.06
Nodes (70): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal, CustomerMeasurementModalProps (+62 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.20
Nodes (3): ErrorBoundary, Props, State

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (31): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+23 more)

### Community 7 - "InvoiceInwardingModal.tsx"
Cohesion: 0.31
Nodes (7): ExtractedInvoiceItem, InvoiceInwardingModal(), InvoiceInwardingModalProps, SAMPLE_INVOICES, PurchaseItem, PurchaseOrder, Vendor

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "InventoryManager.tsx"
Cohesion: 0.05
Nodes (63): CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, WhatsAppLookbookModal(), BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField() (+55 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, dotenv@^17.2.3, express@^4.21.2, @google/genai@^2.4.0, html5-qrcode@^2.3.8, jsbarcode@^3.12.3, lucide-react@^0.546.0, qrcode@^1.5.4 (+13 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): vite@^8.3.0, @vitejs/plugin-react@^6.1.1, vite, @vitejs/plugin-react, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.13
Nodes (28): UpiPaymentQrProps, CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig (+20 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "CompanySettings.tsx"
Cohesion: 0.40
Nodes (4): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, CompanyType, LogoDisplayMode

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "AlterationRecord"
Cohesion: 0.33
Nodes (7): AlterationNotifyModal(), AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, AlterationRecord, Company, DayEndRegister

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 120 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `supabase.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `InvoiceInwardingModal.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CompanySettings.tsx`, `AlterationRecord`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.07436527436527436 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `supabase.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `InvoiceInwardingModal.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplay.tsx`, `CompanySettings.tsx`, `AlterationRecord`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `EscPosBuilder`, `supabase.ts`, `POSBilling.tsx`, `AppContext.tsx`, `InvoiceInwardingModal.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `CompanySettings.tsx`, `AlterationRecord`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05224576835932294 - nodes in this community are weakly interconnected._