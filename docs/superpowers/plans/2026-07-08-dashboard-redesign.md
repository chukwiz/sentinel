# Apex Lending — Bug Fixes + Dashboard Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the three known bugs (wagmi v1 API used against an installed wagmi v2 stack, missing Solidity `InvalidAddress` error, dead `setShowConnectModal` call) and rebuild the lending dashboard as a fully interactive, Awwwards-caliber dark-glass UI with working deposit/withdraw/borrow/repay actions.

**Architecture:** Next.js App Router single-page dashboard (`app/page.tsx`) composed from small focused client components (`MetricCard`, `HealthGauge`, `PositionSummary`, `ActionDialog`) backed by wagmi v2 read/write hooks against `OvercollateralizedLendingPool.sol` and its WETH/USDC tokens on Sepolia. shadcn/ui supplies primitives (Dialog, Tabs, Skeleton, Button, Input, Label), sonner supplies toast feedback, framer-motion supplies all entrance/hover/gauge/spinner motion.

**Tech Stack:** Next.js 16, React 19, wagmi 2.19, @rainbow-me/rainbowkit 2.2, viem 2.x, @tanstack/react-query 5, framer-motion 12, shadcn/ui (Radix primitives + tailwind-merge + class-variance-authority, already partially installed), sonner, Tailwind CSS v4, Foundry (forge-std) for the Solidity side.

## Global Constraints

- Dark theme only — no light mode / theme toggle (spec: Non-goals).
- Single route — no new pages, all UI stays in `app/page.tsx` and its subcomponents (spec: Non-goals).
- Chain stays Sepolia; no protocol economics change (collateral factor 75%, close factor 50%, liquidation bonus 10% — unchanged) (spec: Non-goals).
- Must run against the **installed** wagmi v2.19.5 / RainbowKit v2.2.11 APIs — no v1 APIs (`createClient`, `configureChains`, `WagmiConfig`) (spec: Part 1.2).
- Accent gradient: electric blue → violet (`sky-400` → `violet-400`), used sparingly for primary/active affordances (spec: Visual direction).
- Tabular numerals (`tabular-nums`) on all monetary/numeric figures (spec: Visual direction).
- No new frontend test suite — this repo has zero JS/TS tests today; verification is `tsc --noEmit` + `next build` + manual wallet smoke test. Solidity correctness is verified via the existing `forge test` suite (spec: Testing).
- When `NEXT_PUBLIC_LENDING_POOL_ADDRESS` / `NEXT_PUBLIC_PRICE_FEED_ADDRESS` / `NEXT_PUBLIC_WETH_ADDRESS` / `NEXT_PUBLIC_USDC_ADDRESS` are unset, the UI must show an inline "not deployed" banner and disable actions — never silently fall back to `"0x"` (spec: Part 2, "Not-deployed state").

---

### Task 1: Solidity — add the missing `InvalidAddress` error

**Files:**
- Modify: `src/OvercollateralizedLendingPool.sol:27-38` (error declarations block)

**Interfaces:**
- Produces: `error InvalidAddress();` on `OvercollateralizedLendingPool`, consumed by the existing constructor reverts at lines 52-55 (no signature change needed there — they already call `revert InvalidAddress()`).

- [ ] **Step 1: Add the error declaration**

In `src/OvercollateralizedLendingPool.sol`, the error block currently reads:

```solidity
    error InvalidAmount();
    error HealthFactorTooLow();
    error HealthFactorAboveThreshold();
    error BorrowAmountExceedsLimit();
    error WithdrawalUnsafe();
    error RepayAmountTooLarge();
    error LiquidationNotAllowed();
    error LiquidationAmountTooLarge();
    error OracleStale();
    error PriceIsZero();
    error InsufficientCollateral();
    error ReentrancyGuard();
```

Change it to:

```solidity
    error InvalidAmount();
    error InvalidAddress();
    error HealthFactorTooLow();
    error HealthFactorAboveThreshold();
    error BorrowAmountExceedsLimit();
    error WithdrawalUnsafe();
    error RepayAmountTooLarge();
    error LiquidationNotAllowed();
    error LiquidationAmountTooLarge();
    error OracleStale();
    error PriceIsZero();
    error InsufficientCollateral();
    error ReentrancyGuard();
```

- [ ] **Step 2: Build the contract**

Run: `forge build`
Expected: `Compiler run successful` (no "Undeclared identifier" error for `InvalidAddress`).

- [ ] **Step 3: Run the existing Solidity test suite**

Run: `forge test --match-path test/OvercollateralizedLendingPool.t.sol -vv`
Expected: all existing tests still PASS (this change only adds an unused-until-now error declaration; no behavior changes).

- [ ] **Step 4: Commit**

```bash
git add src/OvercollateralizedLendingPool.sol
git commit -m "fix: declare missing InvalidAddress error in lending pool constructor"
```

---

### Task 2: Expand `lib/abis.ts` with write functions, ERC-20 approve/allowance, and custom errors

The current `LENDING_POOL_ABI` only has read functions (no `deposit`/`withdraw`/`borrow`/`repay`, no error definitions), and `ERC20_ABI` only has `balanceOf`. The redesign needs write calls and viem-decoded revert reasons, both of which require these ABI entries.

**Files:**
- Modify: `lib/abis.ts` (whole file rewritten below)

**Interfaces:**
- Produces: `LENDING_POOL_ABI` (now includes `deposit(uint256)`, `withdraw(uint256)`, `borrow(uint256)`, `repay(uint256)`, and all 12 custom errors), `ERC20_ABI` (now includes `approve(address,uint256)` and `allowance(address,address)`), `PRICE_FEED_ABI` (unchanged). Consumed by: `app/page.tsx`, `app/components/ActionDialog.tsx`, `lib/contract-errors.ts` (Tasks 3-8).

- [ ] **Step 1: Replace the contents of `lib/abis.ts`**

```typescript
export const LENDING_POOL_ABI = [
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "collateral",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "debt",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "getHealthFactor",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "getCollateralValueUSD18",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "getBorrowedValueUSD18",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalCollateral",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalDebt",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "amount", type: "uint256" }],
    name: "deposit",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "amount", type: "uint256" }],
    name: "withdraw",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "amount", type: "uint256" }],
    name: "borrow",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "amount", type: "uint256" }],
    name: "repay",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  { type: "error", name: "InvalidAmount", inputs: [] },
  { type: "error", name: "InvalidAddress", inputs: [] },
  { type: "error", name: "HealthFactorTooLow", inputs: [] },
  { type: "error", name: "HealthFactorAboveThreshold", inputs: [] },
  { type: "error", name: "BorrowAmountExceedsLimit", inputs: [] },
  { type: "error", name: "WithdrawalUnsafe", inputs: [] },
  { type: "error", name: "RepayAmountTooLarge", inputs: [] },
  { type: "error", name: "LiquidationNotAllowed", inputs: [] },
  { type: "error", name: "LiquidationAmountTooLarge", inputs: [] },
  { type: "error", name: "OracleStale", inputs: [] },
  { type: "error", name: "PriceIsZero", inputs: [] },
  { type: "error", name: "InsufficientCollateral", inputs: [] },
  { type: "error", name: "ReentrancyGuard", inputs: [] },
] as const;

export const ERC20_ABI = [
  {
    inputs: [{ internalType: "address", name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "address", name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "spender", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

export const PRICE_FEED_ABI = [
  {
    name: "latestRoundData",
    outputs: [
      { name: "roundId", type: "uint80" },
      { name: "answer", type: "int256" },
      { name: "startedAt", type: "uint256" },
      { name: "updatedAt", type: "uint256" },
      { name: "answeredInRound", type: "uint80" },
    ],
    stateMutability: "view",
    type: "function",
    inputs: [],
  },
] as const;
```

- [ ] **Step 2: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no new errors introduced by this file (pre-existing unrelated errors from other files not yet fixed are expected at this point in the plan — ignore those for now).

- [ ] **Step 3: Commit**

```bash
git add lib/abis.ts
git commit -m "feat: add write functions, ERC-20 approve/allowance, and error ABI entries"
```

---

### Task 3: Rewrite `lib/wagmi.ts` for wagmi v2 / RainbowKit v2

**Files:**
- Modify: `lib/wagmi.ts` (whole file rewritten below)
- Modify: `.env.example` (align WalletConnect var name with what the code actually reads)

**Interfaces:**
- Produces: `wagmiConfig` (a wagmi v2 `Config` from RainbowKit's `getDefaultConfig`), consumed by `app/layout.tsx` (Task 4).
- Consumes: `process.env.NEXT_PUBLIC_RPC_URL`, `process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` (both already present in `.env.local`).

- [ ] **Step 1: Replace the contents of `lib/wagmi.ts`**

```typescript
import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { sepolia } from "wagmi/chains";

const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL;
const walletConnectProjectId =
  process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID ?? "";

export const wagmiConfig = getDefaultConfig({
  appName: "Apex Lending",
  projectId: walletConnectProjectId,
  chains: [sepolia],
  transports: {
    [sepolia.id]: http(rpcUrl || undefined),
  },
  ssr: true,
});

export { sepolia };
```

- [ ] **Step 2: Align `.env.example` with the variable name the app reads**

`.env.example` currently has `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` (no underscore between WALLET and CONNECT) and is missing `NEXT_PUBLIC_RPC_URL`, while `.env.local` (and now `lib/wagmi.ts`) use `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID`. Replace the contents of `.env.example` with:

```
# Deployment
PRIVATE_KEY=your_private_key_here
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY

# Deployed Addresses (fill after deployment)
NEXT_PUBLIC_WETH_ADDRESS=
NEXT_PUBLIC_USDC_ADDRESS=
NEXT_PUBLIC_LENDING_POOL_ADDRESS=
NEXT_PUBLIC_PRICE_FEED_ADDRESS=0x694AA1769357215DE4FAC081bf1f309aDC325306

# Frontend RPC (used by lib/wagmi.ts)
NEXT_PUBLIC_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY

# WalletConnect
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id_here
```

- [ ] **Step 3: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors from `lib/wagmi.ts` itself (errors from `app/layout.tsx` / `app/components/WalletConnectButton.tsx` still importing the old shape are expected until Task 4).

- [ ] **Step 4: Commit**

```bash
git add lib/wagmi.ts .env.example
git commit -m "fix: migrate wagmi config from v1 API to v2 getDefaultConfig"
```

---

### Task 4: Fix `app/layout.tsx` (WagmiProvider, Toaster, themed RainbowKit) and delete the dead `WalletConnectButton`

**Files:**
- Modify: `app/layout.tsx` (whole file rewritten below)
- Delete: `app/components/WalletConnectButton.tsx`

**Interfaces:**
- Consumes: `wagmiConfig` from `lib/wagmi.ts` (Task 3).
- Produces: mounts `<Toaster />` globally, consumed implicitly by any `toast(...)` call in later tasks (Task 7).

- [ ] **Step 1: Install sonner**

Run: `pnpm add sonner`
Expected: `sonner` added to `package.json` `dependencies`.

- [ ] **Step 2: Delete the dead wallet connect component**

RainbowKit v2's `ConnectButton` (already rendered in the header) fully replaces this hand-rolled component now that `getDefaultConfig` supplies real connectors — the file is unused after this task.

Run: `rm app/components/WalletConnectButton.tsx`

- [ ] **Step 3: Replace the contents of `app/layout.tsx`**

```tsx
"use client";

import { Geist, Geist_Mono } from "next/font/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { Toaster } from "sonner";
import { useState } from "react";
import { wagmiConfig } from "@/lib/wagmi";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const rainbowKitTheme = darkTheme({
  accentColor: "#38bdf8",
  accentColorForeground: "#020617",
  borderRadius: "medium",
  overlayBlur: "small",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full dark antialiased`}
    >
      <head>
        <title>Apex Lending — Overcollateralized Protocol</title>
        <meta
          name="description"
          content="Enterprise dashboard for an ETH-backed overcollateralized lending protocol."
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-50">
        <WagmiProvider config={wagmiConfig}>
          <QueryClientProvider client={queryClient}>
            <RainbowKitProvider theme={rainbowKitTheme}>
              {children}
              <Toaster theme="dark" position="bottom-right" richColors />
            </RainbowKitProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
```

Note the provider order: `WagmiProvider` must wrap `QueryClientProvider` (wagmi v2 hooks use react-query internally and require a `QueryClientProvider` ancestor), and `RainbowKitProvider` must be inside `QueryClientProvider`.

- [ ] **Step 4: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors from `app/layout.tsx`. `app/page.tsx` will still error because it imports the now-deleted `WalletConnectButton` — that's expected until Task 8.

- [ ] **Step 5: Commit**

```bash
git add app/layout.tsx
git rm app/components/WalletConnectButton.tsx
git commit -m "fix: migrate layout to WagmiProvider v2, mount sonner Toaster, remove dead wallet modal"
```

---

### Task 5: Install and configure shadcn/ui primitives

**Files:**
- Create: `components.json`
- Create: `lib/utils.ts`
- Create: `components/ui/button.tsx`, `components/ui/card.tsx`, `components/ui/dialog.tsx`, `components/ui/tabs.tsx`, `components/ui/skeleton.tsx`, `components/ui/tooltip.tsx`, `components/ui/input.tsx`, `components/ui/label.tsx` (generated by the shadcn CLI)
- Modify: `app/globals.css` (CLI appends shadcn's CSS variable theme tokens)
- Modify: `package.json` (CLI adds any missing Radix peer deps, e.g. `@radix-ui/react-tabs`, `@radix-ui/react-tooltip`, `@radix-ui/react-label`)

**Interfaces:**
- Produces: `cn()` from `@/lib/utils`, and `Button`, `Card`/`CardHeader`/`CardContent`, `Dialog`/`DialogContent`/`DialogHeader`/`DialogTitle`/`DialogDescription`/`DialogFooter`, `Tabs`/`TabsList`/`TabsTrigger`, `Skeleton`, `Tooltip`/`TooltipTrigger`/`TooltipContent`, `Input`, `Label` from `@/components/ui/*`. Consumed by Tasks 6, 9, 10, 11, 12.

- [ ] **Step 1: Create `components.json`**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "app/globals.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

- [ ] **Step 2: Create `lib/utils.ts`**

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 3: Generate the primitives via the shadcn CLI**

Run: `pnpm dlx shadcn@latest add button card dialog tabs skeleton tooltip input label --yes`
Expected: the CLI reports each component added (e.g. "button.tsx", "card.tsx", ...) under `components/ui/`, installs any missing `@radix-ui/*` peer packages into `package.json`, and appends CSS custom properties (`--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`, etc.) to `app/globals.css` inside `:root` / `.dark` blocks. Since `html` already carries the `dark` class globally, no further theme wiring is needed.

- [ ] **Step 4: Verify the generated files exist**

Run: `ls components/ui/`
Expected: `button.tsx card.tsx dialog.tsx input.tsx label.tsx skeleton.tsx tabs.tsx tooltip.tsx`

- [ ] **Step 5: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors from the newly generated `components/ui/*` or `lib/utils.ts` files.

- [ ] **Step 6: Commit**

```bash
git add components.json lib/utils.ts components/ui package.json pnpm-lock.yaml app/globals.css
git commit -m "chore: install shadcn/ui primitives (button, card, dialog, tabs, skeleton, tooltip, input, label)"
```

---

### Task 6: Custom-error-to-message mapping (`lib/contract-errors.ts`)

**Files:**
- Create: `lib/contract-errors.ts`

**Interfaces:**
- Consumes: `LENDING_POOL_ABI` error entries from `lib/abis.ts` (Task 2) — viem needs those `type: "error"` entries present in the ABI passed to `writeContract` for `ContractFunctionRevertedError.data.errorName` to resolve.
- Produces: `getContractErrorMessage(error: unknown): string`, consumed by `app/components/ActionDialog.tsx` (Task 11).

- [ ] **Step 1: Create `lib/contract-errors.ts`**

```typescript
import { BaseError, ContractFunctionRevertedError } from "viem";

const ERROR_MESSAGES: Record<string, string> = {
  InvalidAmount: "Amount must be greater than zero.",
  InvalidAddress: "Invalid contract configuration.",
  HealthFactorTooLow:
    "This action would put your position below the safe health factor.",
  HealthFactorAboveThreshold: "You have no outstanding debt to repay.",
  BorrowAmountExceedsLimit:
    "This borrow amount exceeds your available borrowing capacity.",
  WithdrawalUnsafe: "Withdrawing this amount would make your position unsafe.",
  RepayAmountTooLarge: "Repay amount exceeds the amount owed.",
  LiquidationNotAllowed: "This position is not eligible for liquidation.",
  LiquidationAmountTooLarge:
    "Liquidation amount exceeds the allowed maximum.",
  OracleStale: "Price feed unavailable — try again shortly.",
  PriceIsZero: "Price feed unavailable — try again shortly.",
  InsufficientCollateral:
    "Token transfer failed — insufficient balance or allowance.",
  ReentrancyGuard: "Transaction rejected — please try again.",
};

export function getContractErrorMessage(error: unknown): string {
  if (error instanceof BaseError) {
    const revertError = error.walk(
      (err) => err instanceof ContractFunctionRevertedError,
    );
    if (revertError instanceof ContractFunctionRevertedError) {
      const errorName = revertError.data?.errorName;
      if (errorName && ERROR_MESSAGES[errorName]) {
        return ERROR_MESSAGES[errorName];
      }
    }
    if (error.shortMessage?.toLowerCase().includes("user rejected")) {
      return "Transaction rejected in wallet.";
    }
  }
  return "Transaction failed. Please try again.";
}
```

- [ ] **Step 2: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors from `lib/contract-errors.ts`.

- [ ] **Step 3: Commit**

```bash
git add lib/contract-errors.ts
git commit -m "feat: map lending pool custom errors to human-readable messages"
```

---

### Task 7: Animated number hook (`lib/hooks/useAnimatedNumber.ts`)

**Files:**
- Create: `lib/hooks/useAnimatedNumber.ts`

**Interfaces:**
- Produces: `useAnimatedNumber(target: number, duration?: number): number`, consumed by `app/components/MetricCard.tsx` (Task 9).

- [ ] **Step 1: Create `lib/hooks/useAnimatedNumber.ts`**

```typescript
"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";

export function useAnimatedNumber(target: number, duration = 0.6): number {
  const [value, setValue] = useState(target);
  const previous = useRef(target);

  useEffect(() => {
    const controls = animate(previous.current, target, {
      duration,
      ease: "easeOut",
      onUpdate: (latest) => setValue(latest),
    });
    previous.current = target;
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return value;
}
```

- [ ] **Step 2: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors from `lib/hooks/useAnimatedNumber.ts`.

- [ ] **Step 3: Commit**

```bash
git add lib/hooks/useAnimatedNumber.ts
git commit -m "feat: add useAnimatedNumber hook for tweened metric values"
```

---

### Task 8: `MetricCard` component

**Files:**
- Create: `app/components/MetricCard.tsx`

**Interfaces:**
- Consumes: `useAnimatedNumber` from `@/lib/hooks/useAnimatedNumber` (Task 7), `Skeleton` from `@/components/ui/skeleton` (Task 5).
- Produces: `MetricCard` component with props `{ label: string; value: number; format: (value: number) => string; subtext: string; highlight?: boolean; loading?: boolean }`, consumed by `app/page.tsx` (Task 12).

- [ ] **Step 1: Create `app/components/MetricCard.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { useAnimatedNumber } from "@/lib/hooks/useAnimatedNumber";
import { Skeleton } from "@/components/ui/skeleton";

interface MetricCardProps {
  label: string;
  value: number;
  format: (value: number) => string;
  subtext: string;
  highlight?: boolean;
  loading?: boolean;
}

export function MetricCard({
  label,
  value,
  format,
  subtext,
  highlight,
  loading,
}: MetricCardProps) {
  const animated = useAnimatedNumber(value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.3 }}
      className={`rounded-2xl border p-5 backdrop-blur-xl transition-shadow ${
        highlight
          ? "border-emerald-400/30 bg-emerald-400/[0.06] shadow-[0_0_24px_-8px_rgba(52,211,153,0.4)]"
          : "border-white/10 bg-white/[0.03] hover:shadow-[0_0_24px_-12px_rgba(56,189,248,0.5)]"
      }`}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-28 bg-slate-800" />
      ) : (
        <p
          className={`mt-3 text-2xl font-semibold tabular-nums ${
            highlight ? "text-emerald-400" : "text-slate-50"
          }`}
        >
          {format(animated)}
        </p>
      )}
      <p className="mt-1 text-xs text-slate-500">{subtext}</p>
    </motion.div>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors from `app/components/MetricCard.tsx`.

- [ ] **Step 3: Commit**

```bash
git add app/components/MetricCard.tsx
git commit -m "feat: add MetricCard component with animated tabular-nums values"
```

---

### Task 9: `HealthGauge` component

**Files:**
- Create: `app/components/HealthGauge.tsx`

**Interfaces:**
- Produces: `HealthGauge` component with props `{ healthFactor: number; maxDisplay?: number }`, consumed by `app/page.tsx` (Task 12).

- [ ] **Step 1: Create `app/components/HealthGauge.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";

interface HealthGaugeProps {
  healthFactor: number;
  maxDisplay?: number;
}

const RADIUS = 70;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function colorForHealthFactor(hf: number): string {
  if (hf >= 1.3) return "#34d399";
  if (hf >= 1.0) return "#facc15";
  return "#f87171";
}

export function HealthGauge({ healthFactor, maxDisplay = 2 }: HealthGaugeProps) {
  const clamped = Math.min(Math.max(healthFactor, 0), maxDisplay);
  const progress = clamped / maxDisplay;
  const offset = CIRCUMFERENCE * (1 - progress);
  const color = colorForHealthFactor(healthFactor);

  return (
    <div className="relative flex h-40 w-40 items-center justify-center">
      <svg width={160} height={160} viewBox="0 0 160 160" className="-rotate-90">
        <circle
          cx={80}
          cy={80}
          r={RADIUS}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={12}
          fill="none"
        />
        <motion.circle
          cx={80}
          cy={80}
          r={RADIUS}
          stroke={color}
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-semibold tabular-nums text-slate-50">
          {Number.isFinite(healthFactor) ? healthFactor.toFixed(2) : "∞"}
        </span>
        <span className="text-xs uppercase tracking-wider text-slate-400">
          Health Factor
        </span>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors from `app/components/HealthGauge.tsx`.

- [ ] **Step 3: Commit**

```bash
git add app/components/HealthGauge.tsx
git commit -m "feat: add radial HealthGauge component"
```

---

### Task 10: `ActionDialog` component (deposit/withdraw/borrow/repay)

**Files:**
- Create: `app/components/ActionDialog.tsx`

**Interfaces:**
- Consumes: `Dialog`/`DialogContent`/`DialogHeader`/`DialogTitle`/`DialogDescription`/`DialogFooter` from `@/components/ui/dialog`, `Button` from `@/components/ui/button`, `Input` from `@/components/ui/input`, `Label` from `@/components/ui/label` (Task 5); `ERC20_ABI`, `LENDING_POOL_ABI` from `@/lib/abis` (Task 2); `getContractErrorMessage` from `@/lib/contract-errors` (Task 6); `sepolia` from `@/lib/wagmi` (Task 3).
- Produces: `ActionType = "deposit" | "withdraw" | "borrow" | "repay"` and `ActionDialog` component with props `{ action: ActionType | null; onOpenChange: (open: boolean) => void; poolAddress: Address; wethAddress: Address; usdcAddress: Address; maxAmount: number; onSuccess: () => void }`, consumed by `app/components/PositionSummary.tsx` (Task 11).

- [ ] **Step 1: Create `app/components/ActionDialog.tsx`**

```tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { parseUnits, type Address } from "viem";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ERC20_ABI, LENDING_POOL_ABI } from "@/lib/abis";
import { getContractErrorMessage } from "@/lib/contract-errors";
import { sepolia } from "@/lib/wagmi";

export type ActionType = "deposit" | "withdraw" | "borrow" | "repay";

const ACTION_CONFIG: Record<
  ActionType,
  {
    title: string;
    description: string;
    tokenSymbol: "WETH" | "USDC";
    decimals: number;
    needsApproval: boolean;
  }
> = {
  deposit: {
    title: "Deposit collateral",
    description:
      "Deposit WETH as collateral to increase your borrowing capacity.",
    tokenSymbol: "WETH",
    decimals: 18,
    needsApproval: true,
  },
  withdraw: {
    title: "Withdraw collateral",
    description:
      "Withdraw WETH collateral. Your health factor must stay above 1.00.",
    tokenSymbol: "WETH",
    decimals: 18,
    needsApproval: false,
  },
  borrow: {
    title: "Borrow USDC",
    description: "Borrow USDC against your deposited collateral.",
    tokenSymbol: "USDC",
    decimals: 6,
    needsApproval: false,
  },
  repay: {
    title: "Repay debt",
    description: "Repay outstanding USDC debt.",
    tokenSymbol: "USDC",
    decimals: 6,
    needsApproval: true,
  },
};

interface ActionDialogProps {
  action: ActionType | null;
  onOpenChange: (open: boolean) => void;
  poolAddress: Address;
  wethAddress: Address;
  usdcAddress: Address;
  maxAmount: number;
  onSuccess: () => void;
}

export function ActionDialog({
  action,
  onOpenChange,
  poolAddress,
  wethAddress,
  usdcAddress,
  maxAmount,
  onSuccess,
}: ActionDialogProps) {
  const { address } = useAccount();
  const [amountInput, setAmountInput] = useState("");

  const open = action !== null;
  const config = action ? ACTION_CONFIG[action] : null;
  const tokenAddress = config?.tokenSymbol === "WETH" ? wethAddress : usdcAddress;

  const amount = useMemo(() => {
    if (!config || !amountInput) return 0n;
    try {
      return parseUnits(amountInput, config.decimals);
    } catch {
      return 0n;
    }
  }, [amountInput, config]);

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: address ? [address, poolAddress] : undefined,
    query: { enabled: open && !!address && !!config?.needsApproval },
  });

  const needsApprovalNow =
    !!config?.needsApproval && amount > 0n && (allowance ?? 0n) < amount;

  const approveWrite = useWriteContract();
  const approveReceipt = useWaitForTransactionReceipt({
    hash: approveWrite.data,
  });

  const actionWrite = useWriteContract();
  const actionReceipt = useWaitForTransactionReceipt({
    hash: actionWrite.data,
  });

  useEffect(() => {
    if (approveReceipt.isSuccess) {
      toast.success("Approval confirmed");
      refetchAllowance();
      approveWrite.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [approveReceipt.isSuccess]);

  useEffect(() => {
    if (actionReceipt.isSuccess && config) {
      toast.success(`${config.title} confirmed`);
      onSuccess();
      setAmountInput("");
      actionWrite.reset();
      onOpenChange(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionReceipt.isSuccess]);

  if (!config || !action) return null;

  const explorerBase = sepolia.blockExplorers?.default.url ?? "";

  function handleApprove() {
    approveWrite.writeContract(
      {
        address: tokenAddress,
        abi: ERC20_ABI,
        functionName: "approve",
        args: [poolAddress, amount],
      },
      {
        onSuccess: (hash) => {
          toast("Approval submitted", {
            description: explorerBase ? `${explorerBase}/tx/${hash}` : undefined,
          });
        },
        onError: (error) => {
          toast.error(getContractErrorMessage(error));
        },
      },
    );
  }

  function handleSubmit() {
    if (amount === 0n || !action) return;
    actionWrite.writeContract(
      {
        address: poolAddress,
        abi: LENDING_POOL_ABI,
        functionName: action,
        args: [amount],
      },
      {
        onSuccess: (hash) => {
          toast("Transaction submitted", {
            description: explorerBase ? `${explorerBase}/tx/${hash}` : undefined,
          });
        },
        onError: (error) => {
          toast.error(getContractErrorMessage(error));
        },
      },
    );
  }

  const isApproving = approveWrite.isPending || approveReceipt.isLoading;
  const isSubmitting = actionWrite.isPending || actionReceipt.isLoading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-white/10 bg-slate-950/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
          <DialogDescription>{config.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount ({config.tokenSymbol})</Label>
            <div className="flex gap-2">
              <Input
                id="amount"
                inputMode="decimal"
                placeholder="0.0"
                value={amountInput}
                onChange={(event) => setAmountInput(event.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => setAmountInput(maxAmount.toString())}
              >
                Max
              </Button>
            </div>
            <p className="text-xs text-slate-500">
              Available: {maxAmount.toFixed(config.decimals === 18 ? 4 : 2)}{" "}
              {config.tokenSymbol}
            </p>
          </div>
        </div>

        <DialogFooter>
          <AnimatePresence mode="wait">
            {needsApprovalNow ? (
              <motion.div
                key="approve"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                <Button
                  className="w-full"
                  disabled={amount === 0n || isApproving}
                  onClick={handleApprove}
                >
                  {isApproving && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Approve {config.tokenSymbol}
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="submit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                <Button
                  className="w-full"
                  disabled={amount === 0n || isSubmitting}
                  onClick={handleSubmit}
                >
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Confirm {config.title}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors from `app/components/ActionDialog.tsx`.

- [ ] **Step 3: Commit**

```bash
git add app/components/ActionDialog.tsx
git commit -m "feat: add ActionDialog for deposit/withdraw/borrow/repay with approve flow"
```

---

### Task 11: `PositionSummary` component

**Files:**
- Create: `app/components/PositionSummary.tsx`

**Interfaces:**
- Consumes: `Tabs`/`TabsList`/`TabsTrigger` from `@/components/ui/tabs` (Task 5), `ActionDialog`, `ActionType` from `./ActionDialog` (Task 10).
- Produces: `PositionSummary` component with props `{ collateral: number; debt: number; utilizationRatio: number; availableToBorrow: number; poolAddress: Address; wethAddress: Address; usdcAddress: Address; wethBalance: number; usdcBalance: number; onActionSuccess: () => void; disabled?: boolean }`, consumed by `app/page.tsx` (Task 12).

- [ ] **Step 1: Create `app/components/PositionSummary.tsx`**

```tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Address } from "viem";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ActionDialog, type ActionType } from "./ActionDialog";

interface PositionSummaryProps {
  collateral: number;
  debt: number;
  utilizationRatio: number;
  availableToBorrow: number;
  poolAddress: Address;
  wethAddress: Address;
  usdcAddress: Address;
  wethBalance: number;
  usdcBalance: number;
  onActionSuccess: () => void;
  disabled?: boolean;
}

export function PositionSummary({
  collateral,
  debt,
  utilizationRatio,
  availableToBorrow,
  poolAddress,
  wethAddress,
  usdcAddress,
  wethBalance,
  usdcBalance,
  onActionSuccess,
  disabled,
}: PositionSummaryProps) {
  const [openAction, setOpenAction] = useState<ActionType | null>(null);

  const maxAmountByAction: Record<ActionType, number> = {
    deposit: wethBalance,
    withdraw: collateral,
    borrow: Math.max(0, availableToBorrow),
    repay: Math.min(usdcBalance, debt),
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.15 }}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
    >
      <h3 className="text-sm font-semibold text-slate-50">Position Summary</h3>
      <div className="mt-6 space-y-4">
        <SummaryRow
          label="Collateral"
          value={`${collateral.toFixed(3)} WETH`}
          tone="emerald"
        />
        <SummaryRow label="Debt" value={`$${debt.toFixed(2)}`} tone="red" />
        <SummaryRow
          label="Utilization"
          value={`${utilizationRatio}%`}
          tone="sky"
        />
        <div className="flex items-center justify-between pt-2">
          <p className="text-slate-400">Available to Borrow</p>
          <p className="font-semibold tabular-nums text-slate-300">
            ${availableToBorrow.toFixed(2)}
          </p>
        </div>
      </div>

      <Tabs
        value={openAction ?? undefined}
        onValueChange={(value) => setOpenAction(value as ActionType)}
        className="mt-6"
      >
        <TabsList className="grid w-full grid-cols-4 bg-slate-900/60">
          <TabsTrigger value="deposit" disabled={disabled}>
            Deposit
          </TabsTrigger>
          <TabsTrigger value="withdraw" disabled={disabled}>
            Withdraw
          </TabsTrigger>
          <TabsTrigger value="borrow" disabled={disabled}>
            Borrow
          </TabsTrigger>
          <TabsTrigger value="repay" disabled={disabled}>
            Repay
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <ActionDialog
        action={openAction}
        onOpenChange={(isOpen) => setOpenAction(isOpen ? openAction : null)}
        poolAddress={poolAddress}
        wethAddress={wethAddress}
        usdcAddress={usdcAddress}
        maxAmount={openAction ? maxAmountByAction[openAction] : 0}
        onSuccess={onActionSuccess}
      />
    </motion.div>
  );
}

function SummaryRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "emerald" | "red" | "sky";
}) {
  const toneClass = {
    emerald: "text-emerald-400",
    red: "text-red-400",
    sky: "text-sky-400",
  }[tone];

  return (
    <div className="flex items-center justify-between border-b border-white/10 pb-4">
      <p className="text-slate-400">{label}</p>
      <p className={`font-semibold tabular-nums ${toneClass}`}>{value}</p>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: no errors from `app/components/PositionSummary.tsx`.

- [ ] **Step 3: Commit**

```bash
git add app/components/PositionSummary.tsx
git commit -m "feat: add PositionSummary with segmented action tabs"
```

---

### Task 12: Rewrite `app/page.tsx`

**Files:**
- Modify: `app/page.tsx` (whole file rewritten below)

**Interfaces:**
- Consumes: `MetricCard` (Task 8), `HealthGauge` (Task 9), `PositionSummary` (Task 11), `LENDING_POOL_ABI`/`PRICE_FEED_ABI`/`ERC20_ABI` (Task 2).

- [ ] **Step 1: Replace the contents of `app/page.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { motion } from "framer-motion";
import { AlertCircle, ShieldAlert, Wallet, Zap } from "lucide-react";
import { formatUnits, type Address } from "viem";
import { ERC20_ABI, LENDING_POOL_ABI, PRICE_FEED_ABI } from "@/lib/abis";
import { MetricCard } from "@/app/components/MetricCard";
import { HealthGauge } from "@/app/components/HealthGauge";
import { PositionSummary } from "@/app/components/PositionSummary";

const POOL_ADDRESS = process.env.NEXT_PUBLIC_LENDING_POOL_ADDRESS as
  | Address
  | undefined;
const PRICE_FEED_ADDRESS = process.env.NEXT_PUBLIC_PRICE_FEED_ADDRESS as
  | Address
  | undefined;
const WETH_ADDRESS = process.env.NEXT_PUBLIC_WETH_ADDRESS as
  | Address
  | undefined;
const USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_ADDRESS as
  | Address
  | undefined;

const isDeployed = Boolean(
  POOL_ADDRESS && PRICE_FEED_ADDRESS && WETH_ADDRESS && USDC_ADDRESS,
);

export default function Home() {
  const { address, isConnected } = useAccount();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const collateralRead = useReadContract({
    address: POOL_ADDRESS,
    abi: LENDING_POOL_ABI,
    functionName: "collateral",
    args: address ? [address] : undefined,
    query: { enabled: isDeployed && !!address },
  });

  const debtRead = useReadContract({
    address: POOL_ADDRESS,
    abi: LENDING_POOL_ABI,
    functionName: "debt",
    args: address ? [address] : undefined,
    query: { enabled: isDeployed && !!address },
  });

  const healthFactorRead = useReadContract({
    address: POOL_ADDRESS,
    abi: LENDING_POOL_ABI,
    functionName: "getHealthFactor",
    args: address ? [address] : undefined,
    query: { enabled: isDeployed && !!address },
  });

  const priceRead = useReadContract({
    address: PRICE_FEED_ADDRESS,
    abi: PRICE_FEED_ABI,
    functionName: "latestRoundData",
    query: { enabled: isDeployed },
  });

  const wethBalanceRead = useReadContract({
    address: WETH_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: isDeployed && !!address },
  });

  const usdcBalanceRead = useReadContract({
    address: USDC_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: isDeployed && !!address },
  });

  const isLoading =
    isDeployed &&
    !!address &&
    (collateralRead.isLoading || debtRead.isLoading || healthFactorRead.isLoading);

  const collateral = collateralRead.data
    ? parseFloat(formatUnits(collateralRead.data, 18))
    : 0;
  const debt = debtRead.data ? parseFloat(formatUnits(debtRead.data, 6)) : 0;
  const healthFactor =
    debtRead.data === 0n
      ? Number.POSITIVE_INFINITY
      : healthFactorRead.data
        ? parseFloat(formatUnits(healthFactorRead.data, 18))
        : 0;
  const price = priceRead.data
    ? Number(
        (priceRead.data as readonly [bigint, bigint, bigint, bigint, bigint])[1],
      ) / 1e8
    : 0;
  const wethBalance = wethBalanceRead.data
    ? parseFloat(formatUnits(wethBalanceRead.data, 18))
    : 0;
  const usdcBalance = usdcBalanceRead.data
    ? parseFloat(formatUnits(usdcBalanceRead.data, 6))
    : 0;

  const collateralUSD = collateral * price;
  const utilizationRatio =
    collateral > 0 ? Math.round((debt / (collateral * price * 0.75)) * 100) : 0;
  const availableToBorrow = collateral * price * 0.75 - debt;

  function refetchAll() {
    collateralRead.refetch();
    debtRead.refetch();
    healthFactorRead.refetch();
    wethBalanceRead.refetch();
    usdcBalanceRead.refetch();
  }

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400/20 to-violet-400/20 ring-1 ring-sky-400/30">
              <Zap className="h-5 w-5 text-sky-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-50">
                Apex Lending
              </p>
              <p className="text-xs text-slate-400">
                Overcollateralized Protocol
              </p>
            </div>
          </div>
          <ConnectButton showBalance={false} accountStatus="address" />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-16 pt-8 lg:px-8">
        {!isDeployed ? (
          <NotDeployedBanner />
        ) : !isConnected ? (
          <DisconnectedState />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Collateral"
                value={collateral}
                format={(v) => `${v.toFixed(3)} WETH`}
                subtext={`$${collateralUSD.toFixed(2)} USD`}
                loading={isLoading}
              />
              <MetricCard
                label="Debt"
                value={debt}
                format={(v) => `$${v.toFixed(2)}`}
                subtext="USDC"
                loading={isLoading}
              />
              <MetricCard
                label="Health Factor"
                value={Number.isFinite(healthFactor) ? healthFactor : 0}
                format={() =>
                  Number.isFinite(healthFactor) ? healthFactor.toFixed(2) : "∞"
                }
                subtext="Min safe: 1.00"
                highlight={healthFactor > 1.3}
                loading={isLoading}
              />
              <MetricCard
                label="ETH Price"
                value={price}
                format={(v) => `$${v.toFixed(0)}`}
                subtext="from Chainlink"
                loading={priceRead.isLoading}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex flex-col items-center gap-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-50">
                        Account Health
                      </h3>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          healthFactor >= 1.3
                            ? "bg-emerald-500/20 text-emerald-400"
                            : healthFactor >= 1.0
                              ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {healthFactor >= 1.3
                          ? "Healthy"
                          : healthFactor >= 1.0
                            ? "Warning"
                            : "At Risk"}
                      </span>
                    </div>
                    <p className="mt-4 text-xs uppercase tracking-wider text-slate-400">
                      Buffer to liquidation
                    </p>
                    <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-50">
                      {Number.isFinite(healthFactor)
                        ? Math.max(0, (healthFactor - 1) * 100).toFixed(0)
                        : "100"}
                      %
                    </p>
                  </div>
                  <HealthGauge
                    healthFactor={Number.isFinite(healthFactor) ? healthFactor : 2}
                  />
                </motion.div>

                {healthFactor < 1.2 && healthFactor >= 1.0 && (
                  <RiskBanner
                    tone="warning"
                    title="Monitor your position"
                    message="Your health factor is approaching the liquidation threshold. Consider reducing debt or adding collateral."
                  />
                )}

                {healthFactor < 1.0 && (
                  <RiskBanner
                    tone="danger"
                    title="Position at risk"
                    message="Your position is at liquidation threshold. Add collateral immediately."
                  />
                )}

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
                >
                  <h3 className="text-sm font-semibold text-slate-50">
                    Protocol Parameters
                  </h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <ParamCard
                      label="Collateral Factor"
                      value="75%"
                      tone="text-sky-400"
                    />
                    <ParamCard
                      label="Liquidation Bonus"
                      value="10%"
                      tone="text-emerald-400"
                    />
                    <ParamCard
                      label="Close Factor"
                      value="50%"
                      tone="text-amber-400"
                    />
                  </div>
                </motion.div>
              </div>

              <PositionSummary
                collateral={collateral}
                debt={debt}
                utilizationRatio={utilizationRatio}
                availableToBorrow={availableToBorrow}
                poolAddress={POOL_ADDRESS as Address}
                wethAddress={WETH_ADDRESS as Address}
                usdcAddress={USDC_ADDRESS as Address}
                wethBalance={wethBalance}
                usdcBalance={usdcBalance}
                onActionSuccess={refetchAll}
              />
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

function DisconnectedState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center backdrop-blur-xl"
    >
      <Wallet className="mx-auto h-12 w-12 text-slate-600" />
      <h2 className="mt-6 text-2xl font-semibold text-slate-50">
        Connect Your Wallet
      </h2>
      <p className="mx-auto mt-2 max-w-md text-slate-400">
        Connect your wallet to view your positions, manage collateral, and
        monitor your lending account.
      </p>
      <div className="mt-6 flex justify-center">
        <ConnectButton.Custom>
          {({ openConnectModal }) => (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={openConnectModal}
              className="inline-flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-6 py-2 text-sm font-medium text-sky-400 transition hover:bg-sky-500/20"
            >
              <Wallet className="h-4 w-4" />
              Connect Wallet
            </motion.button>
          )}
        </ConnectButton.Custom>
      </div>
    </motion.div>
  );
}

function NotDeployedBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-4 rounded-2xl border border-amber-900/50 bg-amber-900/20 p-6 backdrop-blur-xl"
    >
      <ShieldAlert className="mt-0.5 h-6 w-6 flex-shrink-0 text-amber-500" />
      <div>
        <p className="text-sm font-semibold text-amber-200">
          Contract not yet deployed
        </p>
        <p className="mt-1 text-sm text-amber-400">
          Set NEXT_PUBLIC_LENDING_POOL_ADDRESS, NEXT_PUBLIC_PRICE_FEED_ADDRESS,
          NEXT_PUBLIC_WETH_ADDRESS, and NEXT_PUBLIC_USDC_ADDRESS to enable the
          dashboard.
        </p>
      </div>
    </motion.div>
  );
}

function RiskBanner({
  tone,
  title,
  message,
}: {
  tone: "warning" | "danger";
  title: string;
  message: string;
}) {
  const isDanger = tone === "danger";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-4 rounded-2xl border p-4 backdrop-blur-xl ${
        isDanger
          ? "border-red-900/50 bg-red-900/20"
          : "border-yellow-900/50 bg-yellow-900/20"
      }`}
    >
      <motion.div
        animate={isDanger ? { opacity: [1, 0.4, 1] } : {}}
        transition={isDanger ? { duration: 1.6, repeat: Infinity } : {}}
      >
        <AlertCircle
          className={`mt-0.5 h-5 w-5 flex-shrink-0 ${
            isDanger ? "text-red-500" : "text-yellow-500"
          }`}
        />
      </motion.div>
      <div>
        <p
          className={`text-sm font-semibold ${
            isDanger ? "text-red-200" : "text-yellow-200"
          }`}
        >
          {title}
        </p>
        <p className={`mt-1 text-sm ${isDanger ? "text-red-400" : "text-yellow-400"}`}>
          {message}
        </p>
      </div>
    </motion.div>
  );
}

function ParamCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-lg bg-slate-800/50 p-4">
      <p className="text-xs text-slate-400 uppercase tracking-wider">{label}</p>
      <p className={`mt-2 text-2xl font-semibold ${tone}`}>{value}</p>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `pnpm exec tsc --noEmit`
Expected: zero errors across the whole project — this is the first point where every file in the dependency graph has been updated.

- [ ] **Step 3: Lint**

Run: `pnpm lint`
Expected: no errors (warnings for the two intentionally-suppressed `react-hooks/exhaustive-deps` lines in `useAnimatedNumber.ts` / `ActionDialog.tsx` are expected and already annotated with disable comments).

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx
git commit -m "feat: rewrite dashboard with glass UI, health gauge, and wired action tabs"
```

---

### Task 13: Full build verification and manual smoke test

**Files:** none (verification only)

- [ ] **Step 1: Production build**

Run: `pnpm build`
Expected: `next build` completes successfully with no type or compile errors.

- [ ] **Step 2: Solidity full test suite (final confirmation)**

Run: `forge test`
Expected: all tests pass (includes the `InvalidAddress` fix from Task 1 and confirms nothing else in `src/`/`test/` regressed).

- [ ] **Step 3: Manual dev-server smoke test**

Run: `pnpm dev`, open `http://localhost:3000` in a browser with an injected wallet (e.g. MetaMask) set to Sepolia.

Verify, in order:
1. With env vars unset/blank: the amber "Contract not yet deployed" banner renders instead of a crash.
2. With `.env.local` populated (from a `forge script script/Deploy.s.sol --rpc-url <RPC_URL> --private-key <PRIVATE_KEY> --broadcast` run) and wallet disconnected: the glass "Connect Your Wallet" panel renders, clicking "Connect Wallet" opens RainbowKit's connect modal.
3. After connecting: the 4 metric cards show skeleton loaders briefly, then animated numbers tween in; the health gauge renders with the correct arc color for the current health factor.
4. Click "Deposit" in the segmented control — the dialog opens, entering an amount and clicking "Approve WETH" then "Confirm Deposit collateral" produces sonner toasts at each stage and the metrics refresh after confirmation without a page reload.
5. Repeat for Withdraw, Borrow, and Repay, confirming each updates the dashboard and that "Repay" correctly requires a USDC approval first.
6. Force an error (e.g. try to withdraw more than deposited) and confirm a human-readable error toast appears (via `getContractErrorMessage`) rather than a raw revert string.

- [ ] **Step 4: Commit (only if smoke testing surfaced fixes)**

If Step 3 uncovers a bug, fix it in the relevant file from Tasks 1-12, re-run the affected verification steps, and commit with a message describing the fix. If no issues are found, no commit is needed for this task.
