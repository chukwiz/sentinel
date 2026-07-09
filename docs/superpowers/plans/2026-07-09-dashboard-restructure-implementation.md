# Sentinel Dashboard Restructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure `/app`'s presentation per the approved spec: a Privy-style hero band (health gauge + collateral USD hero number), a ticker-strip metrics row, a combined position-details + action-bar panel, removal of the redundant Protocol Parameters card, and a restyled disconnected-wallet empty state.

**Architecture:** All changes live in `app/app/page.tsx` (the dashboard's single page component, which already contains its own local helper components — `DisconnectedState`, `NotDeployedBanner`, `RiskBanner`, `ParamCard` — rather than importing them). The `openAction` state and `maxAmountByAction` logic currently encapsulated in `app/components/PositionSummary.tsx` moves directly into `app/app/page.tsx`, and `PositionSummary.tsx` is deleted once nothing imports it. `ActionDialog.tsx`, `MetricCard.tsx`, and `HealthGauge.tsx` are not modified — `ActionDialog` is now imported directly by `app/app/page.tsx` instead of via `PositionSummary`, `HealthGauge` is reused as-is, and `MetricCard` becomes unused by this page (left in place, not deleted, per the approved spec's non-goals).

The original layout wrapped the "Account Health" card and "Protocol Parameters" card in a `grid gap-6 lg:grid-cols-3` / `lg:col-span-2` pair whose other column held `PositionSummary`. Since the position panel becomes a full-width sibling (not a grid column) and Protocol Parameters is removed entirely, that grid/col-span wrapper is flattened to a plain `space-y-6` div around just the risk banners — this is handled as one consolidated JSX replacement (Task 2) rather than several incremental edits, to avoid a leftover empty grid column.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS v4, framer-motion, wagmi, `useAnimatedNumber` (existing hook, already used by `MetricCard` and the landing page's `StatsBar`).

## Global Constraints

- No changes to any contract read/write logic, hook usage, ABI calls, or `ActionDialog`'s approval/transaction flow.
- No changes to `MetricCard.tsx`, `HealthGauge.tsx`, or `ActionDialog.tsx` as files.
- No changes to the landing page (`/`).
- No new dependencies.
- No new test suite (matches project convention). Verification is `tsc --noEmit` + `pnpm lint` + `pnpm build` + manual browser check.
- `PositionSummary.tsx` is deleted once `app/app/page.tsx` no longer imports it (Task 3) — not left as dead code.

---

### Task 1: New imports, hooks, state, and helper components

**Files:**
- Modify: `app/app/page.tsx`

This task is purely additive — it adds new imports, hook calls, state, and helper function components that Task 2's JSX swap will consume, without touching any existing JSX yet. The old `MetricCard`/`PositionSummary` imports and usages stay in place until Task 2 (removing them now would break the still-present old JSX).

- [ ] **Step 1: Add new imports**

Add these two import lines (keep all existing imports, including `MetricCard` and `PositionSummary`, untouched for now):

```tsx
import { ActionDialog, type ActionType } from "@/app/components/ActionDialog";
```

```tsx
import { useAnimatedNumber } from "@/lib/hooks/useAnimatedNumber";
```

- [ ] **Step 2: Add `openAction` state**

Immediately after the existing `const [mounted, setMounted] = useState(false);` line, add:

```tsx
  const [openAction, setOpenAction] = useState<ActionType | null>(null);
```

- [ ] **Step 3: Add animated-number hooks and `maxAmountByAction`**

Immediately after the existing `usdcBalance` calculation (right before `const collateralUSD = ...`), add:

```tsx
  const animatedCollateral = useAnimatedNumber(collateral);
  const animatedDebt = useAnimatedNumber(debt);
  const animatedHealthFactor = useAnimatedNumber(
    Number.isFinite(healthFactor) ? healthFactor : 0,
  );
  const animatedPrice = useAnimatedNumber(price);
```

Immediately after the existing `availableToBorrow` calculation (right before `function refetchAll() {`), add:

```tsx
  const maxAmountByAction: Record<ActionType, number> = {
    deposit: wethBalance,
    withdraw: collateral,
    borrow: Math.max(0, availableToBorrow),
    repay: Math.min(usdcBalance, debt),
  };
```

- [ ] **Step 4: Add the `TickerStat`, `SummaryRow`, and `ActionButton` helper components**

Add these three local components at the end of the file, alongside the existing `RiskBanner`/`ParamCard` helpers:

```tsx
function TickerStat({
  label,
  value,
  sub,
  loading,
  highlight,
  divider,
}: {
  label: string;
  value: string;
  sub: string;
  loading?: boolean;
  highlight?: boolean;
  divider?: boolean;
}) {
  return (
    <div
      className={`flex flex-1 flex-col items-center px-6 py-4 text-center ${
        divider ? "sm:border-l sm:border-white/10" : ""
      }`}
    >
      {loading ? (
        <Skeleton className="h-8 w-24" />
      ) : (
        <p
          className={`font-mono text-2xl font-semibold tabular-nums sm:text-3xl ${
            highlight ? "text-emerald-400" : "text-slate-50"
          }`}
        >
          {value}
        </p>
      )}
      <p className="mt-2 text-xs uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-xs text-slate-500">{sub}</p>
    </div>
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

function ActionButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className="rounded-xl border border-white/10 bg-slate-900/60 px-4 py-4 text-sm font-semibold text-slate-50 transition hover:border-sky-400/30 hover:bg-sky-400/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {label}
    </motion.button>
  );
}
```

- [ ] **Step 5: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors (the new hooks/state/helpers are additive and unused-but-valid at this point — `noUnusedLocals` is not enabled in this project's `tsconfig.json`, so unused consts/functions don't fail the type-check).

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 6: Commit**

```bash
git add app/app/page.tsx
git commit -m "feat: add dashboard restructure imports, hooks, state, and helpers"
```

---

### Task 2: Replace the metric grid, account-health card, and position summary with the new structure

**Files:**
- Modify: `app/app/page.tsx`

**Interfaces:**
- Consumes: `TickerStat`, `SummaryRow`, `ActionButton`, `openAction`/`setOpenAction`, `maxAmountByAction`, `animatedCollateral`/`animatedDebt`/`animatedHealthFactor`/`animatedPrice`, and `ActionDialog` — all added in Task 1.

- [ ] **Step 1: Remove the now-unused `MetricCard` and `PositionSummary` imports**

Delete these two lines:

```tsx
import { MetricCard } from "@/app/components/MetricCard";
```

```tsx
import { PositionSummary } from "@/app/components/PositionSummary";
```

- [ ] **Step 2: Replace the entire metric-grid-through-position-summary block**

Replace this whole block (starting at the 4-card grid, ending at the `PositionSummary` call and its closing `</div>`):

```tsx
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
                      {isLoading ? (
                        <Skeleton className="h-6 w-16 rounded-full" />
                      ) : (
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
                      )}
                    </div>
                    <p className="mt-4 text-xs uppercase tracking-wider text-slate-400">
                      Buffer to liquidation
                    </p>
                    {isLoading ? (
                      <Skeleton className="mt-2 h-9 w-20" />
                    ) : (
                      <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-50">
                        {Number.isFinite(healthFactor)
                          ? Math.max(0, (healthFactor - 1) * 100).toFixed(0)
                          : "100"}
                        %
                      </p>
                    )}
                  </div>
                  <HealthGauge
                    healthFactor={
                      isLoading
                        ? 2
                        : Number.isFinite(healthFactor)
                          ? healthFactor
                          : 2
                    }
                  />
                </motion.div>

                {!isLoading && healthFactor < 1.2 && healthFactor >= 1.0 && (
                  <RiskBanner
                    tone="warning"
                    title="Monitor your position"
                    message="Your health factor is approaching the liquidation threshold. Consider reducing debt or adding collateral."
                  />
                )}

                {!isLoading && healthFactor < 1.0 && (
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
                disabled={isLoading}
              />
            </div>
```

with:

```tsx
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center gap-8 rounded-2xl border border-white/10 bg-white/[0.03] p-8 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="text-center sm:text-left">
                <div className="flex items-center justify-center gap-3 sm:justify-start">
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Collateral Value
                  </p>
                  {isLoading ? (
                    <Skeleton className="h-5 w-16 rounded-full" />
                  ) : (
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
                  )}
                </div>
                {isLoading ? (
                  <Skeleton className="mt-2 h-14 w-48" />
                ) : (
                  <p className="font-display mt-2 text-5xl font-semibold tabular-nums text-slate-50 sm:text-6xl">
                    ${collateralUSD.toFixed(2)}
                  </p>
                )}
                <p className="mt-3 text-sm text-slate-400">
                  Buffer to liquidation:{" "}
                  <span className="font-semibold tabular-nums text-slate-200">
                    {Number.isFinite(healthFactor)
                      ? Math.max(0, (healthFactor - 1) * 100).toFixed(0)
                      : "100"}
                    %
                  </span>
                </p>
              </div>
              <HealthGauge
                healthFactor={
                  isLoading
                    ? 2
                    : Number.isFinite(healthFactor)
                      ? healthFactor
                      : 2
                }
              />
            </motion.div>

            <div className="flex flex-col divide-y divide-white/10 sm:flex-row sm:divide-y-0">
              <TickerStat
                label="Collateral"
                value={`${animatedCollateral.toFixed(3)} WETH`}
                sub={`$${collateralUSD.toFixed(2)} USD`}
                loading={isLoading}
              />
              <TickerStat
                label="Debt"
                value={`$${animatedDebt.toFixed(2)}`}
                sub="USDC"
                loading={isLoading}
                divider
              />
              <TickerStat
                label="Health Factor"
                value={
                  Number.isFinite(healthFactor)
                    ? animatedHealthFactor.toFixed(2)
                    : "∞"
                }
                sub="Min safe: 1.00"
                loading={isLoading}
                highlight={healthFactor > 1.3}
                divider
              />
              <TickerStat
                label="ETH Price"
                value={`$${animatedPrice.toFixed(0)}`}
                sub="from Chainlink"
                loading={priceRead.isLoading}
                divider
              />
            </div>

            <div className="space-y-6">
              {!isLoading && healthFactor < 1.2 && healthFactor >= 1.0 && (
                <RiskBanner
                  tone="warning"
                  title="Monitor your position"
                  message="Your health factor is approaching the liquidation threshold. Consider reducing debt or adding collateral."
                />
              )}

              {!isLoading && healthFactor < 1.0 && (
                <RiskBanner
                  tone="danger"
                  title="Position at risk"
                  message="Your position is at liquidation threshold. Add collateral immediately."
                />
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="grid gap-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl sm:grid-cols-2"
            >
              <div>
                <h3 className="text-sm font-semibold text-slate-50">
                  Position Details
                </h3>
                <div className="mt-6 space-y-4">
                  <SummaryRow
                    label="Collateral"
                    value={`${collateral.toFixed(3)} WETH`}
                    tone="emerald"
                  />
                  <SummaryRow
                    label="Debt"
                    value={`$${debt.toFixed(2)}`}
                    tone="red"
                  />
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
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-50">
                  Actions
                </h3>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <ActionButton
                    label="Deposit"
                    onClick={() => setOpenAction("deposit")}
                    disabled={isLoading}
                  />
                  <ActionButton
                    label="Withdraw"
                    onClick={() => setOpenAction("withdraw")}
                    disabled={isLoading}
                  />
                  <ActionButton
                    label="Borrow"
                    onClick={() => setOpenAction("borrow")}
                    disabled={isLoading}
                  />
                  <ActionButton
                    label="Repay"
                    onClick={() => setOpenAction("repay")}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <ActionDialog
                action={openAction}
                onOpenChange={(isOpen) =>
                  setOpenAction(isOpen ? openAction : null)
                }
                poolAddress={POOL_ADDRESS as Address}
                wethAddress={WETH_ADDRESS as Address}
                usdcAddress={USDC_ADDRESS as Address}
                maxAmount={openAction ? maxAmountByAction[openAction] : 0}
                onSuccess={refetchAll}
              />
            </motion.div>
```

This single replacement: introduces the hero band, introduces the ticker strip, flattens the old 3-column grid wrapper down to a plain `space-y-6` div around just the risk banners (Protocol Parameters is dropped entirely, not migrated), and replaces `PositionSummary` with the combined details+actions panel as a full-width sibling.

- [ ] **Step 3: Remove the now-unused `ParamCard` component**

Delete this function from the end of the file (it has no remaining references after Step 2):

```tsx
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

- [ ] **Step 4: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors (confirms `MetricCard`, `PositionSummary`, and `ParamCard` have no remaining references, and all new JSX type-checks against `TickerStat`/`SummaryRow`/`ActionButton`/`ActionDialog`'s prop types).

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 5: Commit**

```bash
git add app/app/page.tsx
git commit -m "feat: restructure dashboard with hero band, ticker strip, and combined position panel"
```

---

### Task 3: Delete unused `PositionSummary.tsx`

**Files:**
- Delete: `app/components/PositionSummary.tsx`

- [ ] **Step 1: Confirm nothing still imports it**

Run:
```bash
grep -rn "PositionSummary" --include="*.tsx" --include="*.ts" app/
```
Expected: no matches (Task 2 already removed the only import in `app/app/page.tsx`).

- [ ] **Step 2: Delete the file**

```bash
git rm app/components/PositionSummary.tsx
```

- [ ] **Step 3: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
git commit -m "refactor: delete PositionSummary, superseded by inline dashboard panel"
```

---

### Task 4: Restyle disconnected-wallet empty state

**Files:**
- Modify: `app/app/page.tsx`

- [ ] **Step 1: Update the lucide import**

Remove `Wallet` from the import (it's no longer used anywhere in this file after this task):

```tsx
import { AlertCircle, ShieldAlert } from "lucide-react";
```

- [ ] **Step 2: Rewrite `DisconnectedState`**

Replace the entire function:

```tsx
function DisconnectedState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center backdrop-blur-xl"
    >
      <div className="mx-auto flex items-center justify-center">
        <BrandMark size={48} />
      </div>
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
              className="inline-flex items-center rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-6 py-2 text-sm font-semibold text-slate-950 transition hover:opacity-90"
            >
              Connect Wallet
            </motion.button>
          )}
        </ConnectButton.Custom>
      </div>
    </motion.div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm build`
Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
git add app/app/page.tsx
git commit -m "feat: restyle disconnected-wallet state with brand mark and gradient CTA"
```

---

### Task 5: Whole-page verification

**Files:** none (verification only)

- [ ] **Step 1: Type-check and lint**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

Run: `pnpm lint`
Expected: zero errors (warnings acceptable per existing project convention — pre-existing `ActionDialog.tsx` warnings unrelated to this work).

- [ ] **Step 2: Production build**

Run: `pnpm build`
Expected: build succeeds; route list includes both `/` and `/app`.

- [ ] **Step 3: Manual browser check**

Run `pnpm start` in the background, then check `/app`:
- Disconnected state shows the `BrandMark` (not a `Wallet` icon) and a text-only gradient "Connect Wallet" button.
- The "not deployed" banner (if env vars are unset) still renders correctly with its `ShieldAlert` icon.
- If a wallet is connectable in this environment, connect it and confirm: the hero band shows the health gauge and a large collateral-USD number with the status badge; the ticker strip shows four divided stats (Collateral/Debt/Health Factor/ETH Price) with no card boxes; the position panel shows detail rows on the left and four action buttons on the right; clicking any action button opens the same `ActionDialog` modal as before; no "Protocol Parameters" section remains.
- `/` (landing page) is unaffected.

- [ ] **Step 4: Stop the server**

```bash
pkill -f "next start"
```
