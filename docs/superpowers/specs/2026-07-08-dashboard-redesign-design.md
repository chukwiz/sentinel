# Apex Lending — Bug Fixes + Dashboard Redesign

Date: 2026-07-08
Status: Approved

## Context

`governance` is a Next.js 16 / React 19 frontend for `OvercollateralizedLendingPool.sol`, a Foundry-based ETH-collateralized/USDC-borrow lending protocol. The current frontend (`app/page.tsx`, `app/layout.tsx`, `lib/wagmi.ts`, `app/components/WalletConnectButton.tsx`) is broken and read-only:

- `lib/wagmi.ts` and `app/layout.tsx` use wagmi v1 APIs (`createClient`, `configureChains`, `WagmiConfig`) while wagmi v2.19.5 and RainbowKit v2.2.11 are the installed versions — this does not compile/run.
- `app/components/WalletConnectButton.tsx` imports connectors from `wagmi/connectors/injected` / `wagmi/connectors/walletConnect`, paths that don't exist in wagmi v2.
- `src/OvercollateralizedLendingPool.sol` reverts with `InvalidAddress()` in its constructor but never declares that error — this fails to compile.
- `app/page.tsx` has a "Connect Wallet" button calling `setShowConnectModal(true)`, referencing state that was never defined (dead code left over from before `WalletConnectButton` was extracted).
- The dashboard is purely a read-only position viewer: no deposit/withdraw/borrow/repay actions, no loading states, and default addresses silently fall back to `"0x"` when unset.

This spec covers fixing all of the above and redesigning the dashboard to an Awwwards-caliber interactive product.

## Goals

1. App builds and runs cleanly on the installed wagmi v2 / RainbowKit v2 stack.
2. Solidity contract compiles cleanly (`forge build` succeeds).
3. Dashboard becomes a fully interactive lending UI: users can deposit, withdraw, borrow, and repay from the browser, not just view state.
4. Visual/interaction quality target: dark, glassy fintech aesthetic with framer-motion-driven microinteractions — polished enough to read as a premium DeFi product, not a template.
5. No functional regressions to existing read-only metrics (collateral, debt, health factor, price feed).

## Non-goals

- No new routes/pages — everything stays on the single dashboard route (`app/page.tsx` and its subcomponents).
- No light theme / theme toggle — dark only, matching the current app.
- No changes to the protocol's economic parameters (collateral factor, close factor, liquidation bonus) or its liquidation logic — only the missing error declaration is added.
- No deployment of the contract as part of this work — `NEXT_PUBLIC_LENDING_POOL_ADDRESS` / `NEXT_PUBLIC_PRICE_FEED_ADDRESS` remain env-driven; the UI must simply degrade gracefully (banner, disabled actions) when they're unset instead of silently defaulting to `"0x"`.

## Part 1 — Bug fixes

### 1.1 Solidity: missing `InvalidAddress` error

Add `error InvalidAddress();` to the error declarations block in `src/OvercollateralizedLendingPool.sol` (alongside `InvalidAmount`, `HealthFactorTooLow`, etc.). No other contract logic changes.

Verification: `forge build` succeeds; existing suite in `test/OvercollateralizedLendingPool.t.sol` still passes via `forge test`.

### 1.2 wagmi v1 → v2 / RainbowKit v2 migration

- `lib/wagmi.ts`: replace `createClient` + `configureChains` + `jsonRpcProvider`/`publicProvider` with RainbowKit v2's `getDefaultConfig` (which internally uses wagmi v2's `createConfig` + viem transports). Chain stays `sepolia`. RPC URL from `NEXT_PUBLIC_RPC_URL` is passed via the `transports` option (`http(rpcUrl)`), falling back to the chain's default public RPC when unset. WalletConnect project ID from `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` is passed to `getDefaultConfig` so RainbowKit's own connector list (MetaMask, WalletConnect, Coinbase, injected, etc.) is used instead of the hand-rolled connector picker.
- `app/layout.tsx`: replace `WagmiConfig` with `WagmiProvider`, drop the `chains` prop from `RainbowKitProvider` (v2 derives chains from the wagmi config), keep `QueryClientProvider` wrapping order as `WagmiProvider > QueryClientProvider > RainbowKitProvider` (wagmi v2 requires `QueryClientProvider` to be a child of `WagmiProvider` since wagmi v2 hooks use react-query internally).
- `app/components/WalletConnectButton.tsx`: since RainbowKit v2's own `ConnectButton` (already rendered in the header per `page.tsx`) fully covers wallet selection/connection/disconnection with its own polished modal, this hand-rolled component is redundant now that `getDefaultConfig` supplies real connectors. It is deleted; the header keeps only RainbowKit's `ConnectButton`, restyled to match the new theme (see Part 2).

Verification: `pnpm build` / `next build` completes without type errors; manual wallet connect/disconnect works via the browser (RainbowKit modal).

### 1.3 Dead button in `page.tsx`

Removed as part of the Part 2 rewrite (the whole disconnected-state hero is redesigned; see below). No standalone fix needed since the file is rewritten wholesale.

## Part 2 — Dashboard redesign

### Visual direction

Dark, glassy fintech: near-black (`slate-950`) base, translucent/blurred glass cards (`bg-white/[0.03]` + `backdrop-blur-xl` + `ring-1 ring-white/10`), a single accent gradient (electric blue → violet, `from-sky-400 to-violet-400`) used sparingly for primary actions/highlights, tabular numerals for all monetary figures, generous whitespace, soft glow shadows on interactive elements on hover.

### Component/library additions

- **shadcn/ui**: initialize via `shadcn` CLI, add `Dialog`, `Tabs`, `Slider` (optional, for a "% of max" quick-select in forms), `Skeleton`, `Tooltip`, `Button`, `Card`, `Input`, `Label`. These become `components/ui/*`, styled to the dark glass theme via Tailwind CSS variables.
- **sonner**: toast notifications for transaction lifecycle (submitted → confirming → confirmed/failed), rendered via a `<Toaster />` mounted once in `app/layout.tsx`.
- **framer-motion** (already installed): page/element entrance stagger, hover/tap microinteractions, animated health-factor gauge, animated number counters.
- No new charting/gauge library — the radial health-factor gauge is hand-built with SVG + framer-motion (`motion.circle` with animated `strokeDashoffset`), avoiding a heavy dependency for one visual.

### Layout

1. **Header** (sticky, `backdrop-blur-xl` translucent bar): logo mark (Zap icon in gradient badge) + "Apex Lending" wordmark, right-aligned RainbowKit `ConnectButton` restyled with theme tokens (`darkTheme` customized with the accent colors).
2. **Disconnected state**: centered glass panel, animated in with framer-motion, wallet icon, headline, one-line description, single `ConnectButton`-triggered CTA (no custom modal/dead state).
3. **Connected state**:
   - **Metrics row**: 4 `MetricCard`s (Collateral, Debt, Health Factor, ETH Price) — each with an animated counter (numbers tween on value change via a small `useAnimatedNumber` hook built on framer-motion's `animate()`), entrance stagger, hover lift + glow ring.
   - **Left column (2/3 width)**:
     - **Health panel**: radial gauge (0 → 2.0 health factor range, color-graded green/amber/red) replacing the flat bar, plus the existing status pill and buffer-to-liquidation stat.
     - **Risk banners**: unchanged thresholds (< 1.2 warning, < 1.0 danger), restyled as glass banners with icon microanimation (subtle pulse for the danger state).
     - **Protocol Parameters panel**: unchanged content (75% / 10% / 50%), restyled as glass sub-cards.
   - **Right column (1/3 width)**: **Position Summary + Actions** card:
     - Existing summary rows (Collateral, Debt, Utilization, Available to Borrow).
     - A segmented control (shadcn `Tabs`, 4 segments: Deposit / Withdraw / Borrow / Repay) that opens a shadcn `Dialog` per action.
4. **Not-deployed state**: if `NEXT_PUBLIC_LENDING_POOL_ADDRESS` or `NEXT_PUBLIC_PRICE_FEED_ADDRESS` is unset/`"0x"`, render an inline glass banner ("Contract not yet deployed — set NEXT_PUBLIC_LENDING_POOL_ADDRESS / NEXT_PUBLIC_PRICE_FEED_ADDRESS") in place of the connected dashboard, and disable all action triggers. This replaces the current silent fallback to `"0x"`.
5. **Loading states**: shadcn `Skeleton` placeholders for the 4 metric cards and Position Summary while `useReadContract` calls are pending (currently there is no loading UI at all — cards would show `0`/`$0.00` on first paint).

### Action flow (Deposit / Withdraw / Borrow / Repay)

Each of the 4 actions follows the same pattern, implemented once as a reusable `ActionDialog` component parameterized by action type:

- Opens a shadcn `Dialog` with: numeric `Input` (token amount), a "Max" button (fills from the user's wallet balance for deposit/repay, or from computed borrowable/withdrawable capacity for borrow/withdraw), and a live preview line showing the resulting health factor if the transaction succeeds (computed client-side using the same formula as the contract: collateral factor 75%, `HEALTH_FACTOR_PRECISION` 1e18).
- Deposit/Repay require an ERC-20 `approve` first if allowance is insufficient — the dialog handles this as a two-step flow (Approve → then the action button becomes enabled), each step using `useWriteContract` + `useWaitForTransactionReceipt`.
- Submit button shows a spinner (framer-motion rotate) while pending, disables inputs, and the dialog auto-closes on confirmation.
- sonner toast fires at each lifecycle stage: "Transaction submitted" (with explorer link derived from `sepolia.blockExplorers.default.url` + tx hash) → "Confirming…" → "Deposit confirmed" / "Transaction failed: <reason>".
- On confirmation, the relevant `useReadContract` queries (`collateral`, `debt`, `getHealthFactor`) are invalidated/refetched via react-query so the dashboard updates without a full reload.

### Error handling

- Contract read failures (e.g. RPC error) show a small inline error state on the affected `MetricCard` instead of crashing (`useReadContract`'s `error` field surfaces this).
- Write failures (user rejection, revert) are caught and surfaced via a failure toast with a short human-readable reason where derivable (e.g. mapping known custom errors like `HealthFactorTooLow`/`WithdrawalUnsafe`/`BorrowAmountExceedsLimit` to plain-English messages), falling back to a generic "Transaction failed" otherwise.
- Oracle staleness (`OracleStale`) and zero-price (`PriceIsZero`) reverts are mapped to a specific toast message ("Price feed unavailable — try again shortly") since these are protocol-level conditions, not user error.

### Testing

- No existing frontend test suite; this spec does not introduce one (out of scope — matches current project conventions, which have zero JS/TS tests). Manual verification via `pnpm dev` + browser wallet connection (injected/MetaMask) on Sepolia testnet, exercising all 4 actions against the deployed mock WETH/USDC + pool from `script/Deploy.s.sol`.
- Solidity: existing `forge test` suite continues to be the correctness check for contract behavior; no test changes needed since only the missing error declaration is added.

## File-level impact summary

- `src/OvercollateralizedLendingPool.sol` — add one error declaration.
- `lib/wagmi.ts` — rewritten for wagmi v2 / RainbowKit v2 `getDefaultConfig`.
- `app/layout.tsx` — `WagmiProvider`/provider order fix, mount `<Toaster />`, restyle `darkTheme()`.
- `app/components/WalletConnectButton.tsx` — deleted (superseded by RainbowKit's `ConnectButton`).
- `app/page.tsx` — rewritten: disconnected/connected/not-deployed states, metrics row, health gauge, protocol params, position summary + action triggers.
- New: `app/components/HealthGauge.tsx`, `app/components/MetricCard.tsx`, `app/components/ActionDialog.tsx`, `app/components/PositionSummary.tsx`, `lib/hooks/useAnimatedNumber.ts`, `lib/contract-errors.ts` (custom-error → message mapping).
- New: `components/ui/*` — shadcn-generated primitives (`dialog`, `tabs`, `skeleton`, `tooltip`, `button`, `card`, `input`, `label`, and optionally `slider`).
- `package.json` — add `shadcn`-generated deps (`@radix-ui/react-tabs`, `@radix-ui/react-tooltip`, etc. as needed by the CLI), `sonner`. (`@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge` are already present.)
