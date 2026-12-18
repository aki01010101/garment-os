# Graph Report - Garment POS  (2026-12-18)

## Corpus Check
- 92 files · ~217,797 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 633 nodes · 2216 edges · 30 communities (22 shown, 8 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 109 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d72730b6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useApp
- types.ts
- escpos.ts
- supabase.ts
- CustomerCRM.tsx
- ErrorBoundary
- AppContext.tsx
- AppContextType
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
- CompanySettings.tsx
- GiftVouchersModal.tsx
- react-dom
- SmartRestockPredictorModal.tsx
- recharts
- motion@^12.23.24
- overrides
- @tailwindcss/vite
- StockTransferModal.tsx
- LoyaltyStampCard.tsx
- pos_rules.md
- CustomerCreditPayment

## God Nodes (most connected - your core abstractions)
1. `useApp()` - 96 edges
2. `react` - 67 edges
3. `lucide-react` - 64 edges
4. `AppProvider()` - 47 edges
5. `AppContextType` - 42 edges
6. `EscPosBuilder` - 32 edges
7. `printThermalReceiptHtml()` - 32 edges
8. `ThermalReceipt()` - 31 edges
9. `getCloudUser()` - 30 edges
10. `Customer` - 27 edges

## Surprising Connections (you probably didn't know these)
- `EditSaleModalProps` --references--> `SaleTransaction`  [EXTRACTED]
  src/components/sales/EditSaleModal.tsx → src/types.ts
- `StockTransferModalProps` --references--> `Product`  [EXTRACTED]
  src/components/inventory/StockTransferModal.tsx → src/types.ts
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
Cohesion: 0.07
Nodes (57): lucide-react, react, App(), AppContent(), AlterationNotifyModal(), AlterationsManager(), CloudAuthModal(), LoginLockScreen() (+49 more)

### Community 1 - "types.ts"
Cohesion: 0.10
Nodes (21): EditSaleModalProps, CATEGORIES, AppTabDefinition, AuthState, CreditNoteItem, CreditStatus, CustomerCreditPaymentAllocation, CustomerDisplayItem (+13 more)

### Community 2 - "escpos.ts"
Cohesion: 0.28
Nodes (10): ThermalReceipt(), EscPosBuilder, formatCreditNoteToEscPos(), formatCreditPaymentReceiptToEscPos(), formatCustomerKhataStatementToEscPos(), formatPriceTagsToEscPos(), formatSaleToEscPos(), formatTailorSlipToEscPos() (+2 more)

### Community 3 - "supabase.ts"
Cohesion: 0.07
Nodes (83): AppProvider(), asyncSyncAlteration(), asyncSyncCampaignTemplates(), asyncSyncCommissionConfigs(), asyncSyncCompany(), asyncSyncCreditNote(), asyncSyncCustomer(), asyncSyncCustomerDisplayConfig() (+75 more)

### Community 4 - "CustomerCRM.tsx"
Cohesion: 0.08
Nodes (50): ManagerPinOverrideModal(), SignaturePadModal(), SignaturePadModalProps, CelebrationEvent, CelebrationsManager(), CustomerCRM(), CustomerMeasurementModal, CustomerMeasurementModalProps (+42 more)

### Community 6 - "AppContext.tsx"
Cohesion: 0.10
Nodes (30): AppContext, INITIAL_GIFT_VOUCHERS, safeLoad(), STORAGE_KEYS, DEFAULT_LOYALTY_CONFIG, DEFAULT_STORE_BRANCHES, DEFAULT_USERS, INITIAL_ALTERATIONS (+22 more)

### Community 7 - "AppContextType"
Cohesion: 0.13
Nodes (15): AppContextType, SupabaseConfig, AlterationDetails, AssociateCommissionPayout, CartItem, CashDrop, CloudUser, CouponCode (+7 more)

### Community 8 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, autoprefixer@^10.4.21, tailwindcss@^4.3.3, tsx@^4.21.0, @types/express@^4.17.21, @types/node@^22.14.0, @types/react@^19.3.0, @types/react-dom@^19.3.0 (+13 more)

### Community 9 - "InventoryManager.tsx"
Cohesion: 0.06
Nodes (56): BulkCsvImportModal(), BulkCsvImportModalProps, FIELD_ALIASES, FieldKey, matchHeaderToField(), parseCleanNumber(), parseCsvLine(), BulkUpdateModal() (+48 more)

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
Cohesion: 0.14
Nodes (28): qrcode, CustomerDisplay(), CustomerDisplayManager(), CustomerDisplayPayload, CHANNEL_NAME, CONFIG_EVENT_NAME, CONFIG_STORAGE_KEY, CustomerDisplayCustomConfig (+20 more)

### Community 14 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, clean, dev, lint, preview

### Community 15 - "escpos.ts"
Cohesion: 0.14
Nodes (35): jsbarcode, TailorTagPreviewModal(), DayRegisterManager(), EndOfDaySummaryModal(), EndOfDaySummaryModalProps, ZReportPreviewModal(), BarcodeSvg(), BarcodeSvgProps (+27 more)

### Community 16 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, rewrites, $schema

### Community 17 - "Garment OS - Retail Clothing POS & CRM"
Cohesion: 0.50
Nodes (3): 50mm Thermal Printer Settings, Complete Feature Suite, Garment OS - Retail Clothing POS & CRM

### Community 18 - "CompanySettings.tsx"
Cohesion: 0.18
Nodes (10): AlterationNotifyModalProps, TailorTagPreviewModalProps, ZReportPreviewModalProps, ACCENT_COLOR_PRESETS, RETURN_POLICY_PRESETS, AlterationRecord, Company, CompanyType (+2 more)

### Community 19 - "GiftVouchersModal.tsx"
Cohesion: 0.33
Nodes (8): GiftVouchersModalProps, PRESET_AMOUNTS, GiftVoucher, drawRoundedRect(), GeneratedVoucherImage, generateGiftVoucherImage(), loadImage(), wrapText()

### Community 21 - "SmartRestockPredictorModal.tsx"
Cohesion: 0.50
Nodes (4): RestockPrediction, SmartRestockPredictorModalProps, PurchaseOrder, Vendor

### Community 26 - "StockTransferModal.tsx"
Cohesion: 0.40
Nodes (4): StockTransferModalProps, StockTransferItem, StockTransferOrder, StockTransferStatus

### Community 27 - "LoyaltyStampCard.tsx"
Cohesion: 0.67
Nodes (3): LoyaltyStampCardProps, DEFAULT_STAMP_CARD_CONFIG, LoyaltyStampCardConfig

## Knowledge Gaps
- **3 isolated node(s):** `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 117 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `useApp` to `types.ts`, `CustomerCRM.tsx`, `AppContext.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplayManager.tsx`, `escpos.ts`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`, `SmartRestockPredictorModal.tsx`, `StockTransferModal.tsx`, `LoyaltyStampCard.tsx`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **What connects `INITIAL_ALTERATIONS`, `INITIAL_CREDIT_NOTES`, `INITIAL_PROMOTIONS` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useApp` be split into smaller, more focused modules?**
  _Cohesion score 0.06923282544774124 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `useApp` to `types.ts`, `CustomerCRM.tsx`, `package.json`, `InventoryManager.tsx`, `dependencies`, `CustomerDisplayManager.tsx`, `escpos.ts`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`, `SmartRestockPredictorModal.tsx`, `StockTransferModal.tsx`, `LoyaltyStampCard.tsx`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10144927536231885 - nodes in this community are weakly interconnected._
- **Why does `useApp()` connect `useApp` to `types.ts`, `escpos.ts`, `CustomerCRM.tsx`, `AppContext.tsx`, `InventoryManager.tsx`, `CustomerDisplayManager.tsx`, `escpos.ts`, `CompanySettings.tsx`, `GiftVouchersModal.tsx`, `SmartRestockPredictorModal.tsx`, `StockTransferModal.tsx`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `supabase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07198879551820728 - nodes in this community are weakly interconnected._