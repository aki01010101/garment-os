# Graph Report - Garment POS  (2026-12-19)

## Corpus Check
- 100 files · ~237,160 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 685 nodes · 2460 edges · 30 communities (22 shown, 8 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3f837afc`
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
- InventoryManager.tsx
- package.json
- Product
- dependencies
- compilerOptions
- vite.config.ts
- CustomerDisplay.tsx
- scripts
- InvoiceInwardingModal.tsx
- vercel.json
- Garment OS - Retail Clothing POS & CRM
- StockAuditModal.tsx
- CompanySettings.tsx
- GiftVouchersModal.tsx
- OfflineSyncIndicator.tsx
- vite
- motion@^12.23.24
- dotenv@^17.2.3
- jsbarcode
- @supabase/supabase-js
- pos_rules.md
- overrides

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 100 edges
2. `react` - 72 edges
3. `lucide-react` - 69 edges
4. `AppProvider()` - 47 edges
5. `getCloudUser()` - 45 edges
6. `AppContextType` - 42 edges
7. `getSupabase()` - 35 edges
8. `EscPosBuilder` - 32 edges
9. `printThermalReceiptHtml()` - 32 edges
10. `ThermalReceipt()` - 31 edges

## Surprising Connections (you probably didn't know these)
- `ExtractedInvoiceItem` --references--> `ClothingCategory`  [EXTRACTED]
  src/components/vendors/InvoiceInwardingModal.tsx → src/types.ts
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

## Communities (30 total, 8 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.08
Nodes (70): lucide-react, react, App(), AppContent(), AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), CloudAuthModal() (+62 more)

### Community 1 - "types.ts"
Cohesion: 0.08
Nodes (33): EditSaleModalProps, AppContextType, SupabaseConfig, ALL_APP_TABS, AlterationDetails, AppTabDefinition, AuthState, BulkProductUpdate (+25 more)

### Community 2 - "EscPosBuilder"
Cohesion: 0.18
Nodes (21): ThermalReceipt(), KhataLedgerEntry, disconnectBluetoothPrinter(), disconnectUsbPrinter(), EscPosBuilder, EscPosOptions, findWritableCharacteristic(), forgetBluetoothPrinter() (+13 more)

### Community 3 - "supabase.ts"
Cohesion: 0.05
Nodes (120): PortalPublicGrowthSections(), PortalSignedInSections(), BeforeInstallPromptEvent, CustomerPortalPage(), sanitizeSafeUrl(), LogoCropModal(), LogoCropModalProps, LogoCropShape (+112 more)

### Community 4 - "POSBilling.tsx"
Cohesion: 0.08
Nodes (52): ManagerPinOverrideModal(), SignaturePadModal(), CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal, CustomerMeasurementModalProps, GARMENT_TYPES (+44 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.12
Nodes (9): CameraBarcodeScannerModalProps, ErrorBoundary, Props, State, getAudioContext(), playScannerBeep(), activeStreams, installCameraGuardian() (+1 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.11
Nodes (30): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+22 more)

### Community 7 - "InventoryManager.tsx"
Cohesion: 0.08
Nodes (44): CameraBarcodeScannerModal(), WhatsAppLookbookModal(), BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber() (+36 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "Product"
Cohesion: 0.18
Nodes (12): DeadStockItem, DeadStockLiquidatorModalProps, SmartBundleSuggestion, MatrixProductModalProps, StockTransferModalProps, PortalPublicGrowthSectionsProps, MatrixBatchProductInput, Product (+4 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, express@^4.21.2, @google/genai@^2.4.0, html5-qrcode@^2.3.8, lucide-react@^0.546.0, qrcode@^1.5.4, react@^19.0.1, react-dom@^19.0.1 (+13 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 12 - "vite.config.ts"
Cohesion: 0.20
Nodes (8): @tailwindcss/vite@^4.3.3, @vitejs/plugin-react@^6.1.1, @tailwindcss/vite, @vitejs/plugin-react, detectPrintersAndPorts(), printRawToSerial(), printRawToWindowsPrinter(), registerPrinterRoutes()

### Community 13 - "CustomerDisplay.tsx"
Cohesion: 0.15
Nodes (27): CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig, DEFAULT_CUSTOMER_DISPLAY_CONFIG (+19 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "InvoiceInwardingModal.tsx"
Cohesion: 0.27
Nodes (8): RestockPrediction, SmartRestockPredictorModalProps, ExtractedInvoiceItem, InvoiceInwardingModalProps, SAMPLE_INVOICES, PurchaseItem, PurchaseOrder, Vendor

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "StockAuditModal.tsx"
Cohesion: 0.47
Nodes (4): StockAuditModalProps, StockAuditItem, StockAuditSession, playBarcodeBeep()

### Community 19 - "CompanySettings.tsx"
Cohesion: 0.13
Nodes (16): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, PortalSignedInSectionsProps, StoreCreditNotesModalProps, CreditNotePreviewModalProps (+8 more)

### Community 20 - "GiftVouchersModal.tsx"
Cohesion: 0.36
Nodes (7): GiftVouchersModalProps, PRESET_AMOUNTS, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 21 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 122 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `types.ts`, `supabase.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `package.json`, `Product`, `dependencies`, `CustomerDisplay.tsx`, `InvoiceInwardingModal.tsx`, `StockAuditModal.tsx`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.07834681042228211 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `types.ts`, `supabase.ts`, `POSBilling.tsx`, `StockAuditModal.tsx`, `InventoryManager.tsx`, `package.json`, `Product`, `dependencies`, `CustomerDisplay.tsx`, `InvoiceInwardingModal.tsx`, `StockAuditModal.tsx`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08403361344537816 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `types.ts`, `EscPosBuilder`, `supabase.ts`, `POSBilling.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `Product`, `CustomerDisplay.tsx`, `InvoiceInwardingModal.tsx`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`, `OfflineSyncIndicator.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05086864141982252 - nodes in this community are weakly interconnected._