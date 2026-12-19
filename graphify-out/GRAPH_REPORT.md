# Graph Report - Garment POS  (2026-12-19)

## Corpus Check
- 96 files · ~226,981 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .webmanifest 1)

## Summary
- 659 nodes · 2338 edges · 26 communities (18 shown, 8 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 110 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e50f46cd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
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
- pos_rules.md

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 100 edges
2. `react` - 70 edges
3. `lucide-react` - 67 edges
4. `AppProvider()` - 47 edges
5. `AppContextType` - 42 edges
6. `getCloudUser()` - 40 edges
7. `EscPosBuilder` - 32 edges
8. `printThermalReceiptHtml()` - 32 edges
9. `ThermalReceipt()` - 31 edges
10. `getSupabase()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `WhatsAppLookbookModalProps` --references--> `Customer`  [EXTRACTED]
  src/components/crm/WhatsAppLookbookModal.tsx → src/types.ts
- `registerPrinterRoutes()` --calls--> `detectPrintersAndPorts()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToSerial()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `registerPrinterRoutes()` --calls--> `printRawToWindowsPrinter()`  [EXTRACTED]
  vite.config.ts → src/server/printerBridge.js
- `AppContent()` --calls--> `CustomerPortalPage()`  [EXTRACTED]
  src/App.tsx → src/components/portal/CustomerPortalPage.tsx

## Import Cycles
- None detected.

## Communities (26 total, 8 thin omitted)

### Community 0 - "useApp"
Cohesion: 0.09
Nodes (67): lucide-react, react, AppContent(), AlterationNotifyModal(), AlterationsManager(), TailorTagPreviewModal(), CloudAuthModal(), LoginLockScreen() (+59 more)

### Community 2 - "escpos.ts"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 3 - "supabase.ts"
Cohesion: 0.06
Nodes (106): CustomerRequirementsInbox(), BeforeInstallPromptEvent, CustomerPortalPage(), StorePortalSettings(), AppProvider(), safeLoad(), asyncSyncAlteration(), asyncSyncCampaignTemplates() (+98 more)

### Community 4 - "CustomerCRM.tsx"
Cohesion: 0.05
Nodes (78): ManagerPinOverrideModal(), ManagerPinOverrideModalProps, SignaturePadModal(), SignaturePadModalProps, UpiPaymentQr(), UpiPaymentQrProps, CelebrationEvent, CelebrationsManager() (+70 more)

### Community 5 - "StockAuditModal.tsx"
Cohesion: 0.09
Nodes (16): App(), CameraBarcodeScannerModal(), CameraBarcodeScannerModalProps, ErrorBoundary, Props, State, StockAuditModal(), StockAuditModalProps (+8 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.06
Nodes (61): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, BarcodeSvgProps, CATEGORIES, AppContext, AppContextType, INITIAL_GIFT_VOUCHERS (+53 more)

### Community 7 - "OfflineSyncIndicator.tsx"
Cohesion: 0.50
Nodes (6): OfflineSyncIndicator(), clearOfflineOutbox(), getOfflineOutbox(), OfflineQueueItem, queueOfflineTransaction(), removeOfflineItem()

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "InventoryManager.tsx"
Cohesion: 0.07
Nodes (55): WhatsAppLookbookModal(), WhatsAppLookbookModalProps, BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber() (+47 more)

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
Cohesion: 0.16
Nodes (26): qrcode, CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig (+18 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "CompanySettings.tsx"
Cohesion: 0.40
Nodes (4): ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, CompanyType, LogoDisplayMode

### Community 19 - "GiftVouchersModal.tsx"
Cohesion: 0.31
Nodes (9): GiftVouchersModal(), GiftVouchersModalProps, PRESET_AMOUNTS, GiftVoucher, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage() (+1 more)

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 120 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `supabase.ts`, `CustomerCRM.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `OfflineSyncIndicator.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplayManager.tsx`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.08802308802308802 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `supabase.ts`, `CustomerCRM.tsx`, `StockAuditModal.tsx`, `AppContext.tsx`, `OfflineSyncIndicator.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplayManager.tsx`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05618345618345618 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `escpos.ts`, `supabase.ts`, `CustomerCRM.tsx`, `AppContext.tsx`, `OfflineSyncIndicator.tsx`, `InventoryManager.tsx`, `CustomerDisplayManager.tsx`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `CustomerCRM.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05047250859106529 - nodes in this community are weakly interconnected._