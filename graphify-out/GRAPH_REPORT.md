# Graph Report - Garment POS  (2026-12-19)

## Corpus Check
- 99 files · ~235,479 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 680 nodes · 2449 edges · 25 communities (20 shown, 5 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c5009f5`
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
- BulkCsvImportModal.tsx
- package.json
- InventoryManager.tsx
- dependencies
- compilerOptions
- vite.config.ts
- CustomerDisplay.tsx
- scripts
- InvoiceInwardingModal.tsx
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- StockAuditModal.tsx
- CustomerPortalDashboardSections.tsx
- react-is@^19.3.1
- vite
- motion@^12.23.24
- pos_rules.md

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 100 edges
2. `react` - 71 edges
3. `lucide-react` - 68 edges
4. `AppProvider()` - 47 edges
5. `getCloudUser()` - 45 edges
6. `AppContextType` - 42 edges
7. `getSupabase()` - 35 edges
8. `EscPosBuilder` - 32 edges
9. `printThermalReceiptHtml()` - 32 edges
10. `ThermalReceipt()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `StockTransferModalProps` --references--> `Product`  [EXTRACTED]
  src/components/inventory/StockTransferModal.tsx → src/types.ts
- `EditSaleModalProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/sales/EditSaleModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js

## Import Cycles
- None detected.

## Communities (25 total, 5 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.07
Nodes (59): lucide-react, react, App(), AppContent(), AlterationNotifyModal(), AlterationsManager(), CloudAuthModal(), LoginLockScreen() (+51 more)

### Community 1 - "types.ts"
Cohesion: 0.07
Nodes (31): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, StockTransferModalProps, EditSaleModalProps, ALL_APP_TABS, AppTabDefinition, AuthState, CompanyType (+23 more)

### Community 2 - "EscPosBuilder"
Cohesion: 0.12
Nodes (42): jsbarcode, TailorTagPreviewModal(), ZReportPreviewModal(), BarcodeSvg(), BarcodeSvgProps, CustomerKhataManager(), CustomerLedgerModal(), PaymentReminderModal() (+34 more)

### Community 3 - "supabase.ts"
Cohesion: 0.05
Nodes (116): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), StorePortalSettings(), AppProvider(), asyncSyncAlteration() (+108 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.08
Nodes (51): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal (+43 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.12
Nodes (8): react-dom@^19.0.1, react-dom, ErrorBoundary, Props, State, activeStreams, installCameraGuardian(), stopAllCameraHardware()

### Community 6 - "AppContext.tsx"
Cohesion: 0.08
Nodes (47): ZReportPreviewModalProps, AppContext, AppContextType, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES (+39 more)

### Community 7 - "BulkCsvImportModal.tsx"
Cohesion: 0.17
Nodes (20): BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine(), BulkCsvImportRow (+12 more)

### Community 8 - "package.json"
Cohesion: 0.11
Nodes (23): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+15 more)

### Community 9 - "InventoryManager.tsx"
Cohesion: 0.14
Nodes (18): BulkUpdateModal(), BulkUpdateModalProps, DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, InventoryManagerProps, MatrixProductModal(), MatrixProductModalProps (+10 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, dotenv@^17.2.3, express@^4.21.2, @google/genai@^2.4.0, html5-qrcode@^2.3.8, jsbarcode@^3.12.3, lucide-react@^0.546.0, qrcode@^1.5.4 (+13 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): @tailwindcss/vite@^4.3.3, @vitejs/plugin-react@^6.1.1, @tailwindcss/vite, @vitejs/plugin-react, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.13
Nodes (29): qrcode, UpiPaymentQrProps, CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY (+21 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "InvoiceInwardingModal.tsx"
Cohesion: 0.16
Nodes (16): RestockPrediction, SmartRestockPredictorModalProps, COMMON_PRESETS, CustomItemModalProps, CustomItemPayload, PRICE_SHORTCUTS, ExtractedInvoiceItem, InvoiceInwardingModalProps (+8 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "StockAuditModal.tsx"
Cohesion: 0.43
Nodes (5): StockAuditModal(), StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

### Community 19 - "CustomerPortalDashboardSections.tsx"
Cohesion: 0.16
Nodes (17): AlterationNotifyModalProps, TailorTagPreviewModalProps, PortalSignedInSectionsProps, GiftVouchersModal(), GiftVouchersModalProps, PRESET_AMOUNTS, StoreCreditNotesModalProps, CreditNotePreviewModalProps (+9 more)

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 120 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `types.ts`, `EscPosBuilder`, `supabase.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplay.tsx`, `InvoiceInwardingModal.tsx`, `StockAuditModal.tsx`, `CustomerPortalDashboardSections.tsx`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.07450980392156863 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `types.ts`, `EscPosBuilder`, `supabase.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `BulkCsvImportModal.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplay.tsx`, `InvoiceInwardingModal.tsx`, `StockAuditModal.tsx`, `CustomerPortalDashboardSections.tsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07058823529411765 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `types.ts`, `EscPosBuilder`, `supabase.ts`, `POSBilling.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplay.tsx`, `InvoiceInwardingModal.tsx`, `CustomerPortalDashboardSections.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `EscPosBuilder` be split into smaller, more focused modules?**
  _Cohesion score 0.11567567567567567 - nodes in this community are weakly interconnected._