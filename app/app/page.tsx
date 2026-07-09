"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAccount, useReadContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { motion } from "framer-motion";
import { AlertCircle, ShieldAlert } from "lucide-react";
import { formatUnits, type Address } from "viem";
import { ERC20_ABI, LENDING_POOL_ABI, PRICE_FEED_ABI } from "@/lib/abis";
import { BrandMark } from "@/app/components/BrandMark";
import { HealthGauge } from "@/app/components/HealthGauge";
import { Skeleton } from "@/components/ui/skeleton";
import { ActionDialog, type ActionType } from "@/app/components/ActionDialog";
import { useAnimatedNumber } from "@/lib/hooks/useAnimatedNumber";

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
  const [openAction, setOpenAction] = useState<ActionType | null>(null);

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

  const animatedCollateral = useAnimatedNumber(collateral);
  const animatedDebt = useAnimatedNumber(debt);
  const animatedHealthFactor = useAnimatedNumber(
    Number.isFinite(healthFactor) ? healthFactor : 0,
  );
  const animatedPrice = useAnimatedNumber(price);

  const maxAmountByAction: Record<ActionType, number> = {
    deposit: wethBalance,
    withdraw: collateral,
    borrow: Math.max(0, availableToBorrow),
    repay: Math.min(usdcBalance, debt),
  };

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
          <Link href="/" className="flex items-center gap-3">
            <BrandMark />
            <div>
              <p className="text-sm font-semibold text-slate-50">
                Sentinel
              </p>
              <p className="text-xs text-slate-400">
                Overcollateralized Protocol
              </p>
            </div>
          </Link>
          <ConnectButton.Custom>
            {({
              account,
              chain,
              openAccountModal,
              openChainModal,
              openConnectModal,
              mounted: rainbowMounted,
            }) => {
              const connected = rainbowMounted && account && chain;
              return (
                <div>
                  {!connected ? (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={openConnectModal}
                      className="inline-flex items-center rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:opacity-90"
                    >
                      Connect Wallet
                    </motion.button>
                  ) : chain.unsupported ? (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={openChainModal}
                      className="inline-flex items-center rounded-lg bg-red-500/20 px-5 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/30"
                    >
                      Wrong network
                    </motion.button>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={openAccountModal}
                      className="inline-flex items-center rounded-lg bg-gradient-to-r from-sky-400 to-violet-400 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:opacity-90"
                    >
                      {account.displayName}
                    </motion.button>
                  )}
                </div>
              );
            }}
          </ConnectButton.Custom>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 pb-16 pt-8 lg:px-8">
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
      className="rounded-2xl border border-white/10 bg-white/3 p-12 text-center backdrop-blur-xl"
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
              className="inline-flex items-center rounded-lg bg-linear-to-r from-sky-400 to-violet-400 px-6 py-2 text-sm font-semibold text-slate-950 transition hover:opacity-90"
            >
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
