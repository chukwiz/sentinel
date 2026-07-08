"use client";

import { useAccount, useConnect, useDisconnect, usePublicClient, useReadContract } from "wagmi";
import { metaMask } from "wagmi/connectors";
import { motion } from "framer-motion";
import { Wallet, Zap, AlertCircle, TrendingUp, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { formatEther, parseEther } from "viem";
import { LENDING_POOL_ABI, PRICE_FEED_ABI } from "@/lib/abis";

const POOL_ADDRESS = (process.env.NEXT_PUBLIC_LENDING_POOL_ADDRESS as `0x${string}`) || "0x";
const PRICE_FEED_ADDRESS = (process.env.NEXT_PUBLIC_PRICE_FEED_ADDRESS as `0x${string}`) || "0x";

export default function Home() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch collateral
  const { data: collateralRaw } = useReadContract({
    address: POOL_ADDRESS,
    abi: LENDING_POOL_ABI,
    functionName: "collateral",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  // Fetch debt
  const { data: debtRaw } = useReadContract({
    address: POOL_ADDRESS,
    abi: LENDING_POOL_ABI,
    functionName: "debt",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  // Fetch health factor
  const { data: healthFactorRaw } = useReadContract({
    address: POOL_ADDRESS,
    abi: LENDING_POOL_ABI,
    functionName: "getHealthFactor",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  // Fetch price feed
  const { data: priceDataRaw } = useReadContract({
    address: PRICE_FEED_ADDRESS,
    abi: PRICE_FEED_ABI,
    functionName: "latestRoundData",
  });

  const collateral = collateralRaw ? parseFloat(formatEther(collateralRaw)) : 0;
  const debt = debtRaw ? parseFloat((debtRaw.toString()).slice(0, -6)) : 0;
  const healthFactor = healthFactorRaw ? parseFloat(formatEther(healthFactorRaw)) : 0;
  const price = priceDataRaw ? parseInt((priceDataRaw as any)[1].toString()) / 1e8 : 0;

  const collateralUSD = collateral * price;
  const utilizationRatio = collateral > 0 ? Math.round((debt / (collateral * price * 0.75)) * 100) : 0;

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950">
        <div className="mx-auto max-w-7xl px-6 py-4 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/20 ring-1 ring-sky-500/30">
                <Zap className="h-5 w-5 text-sky-400" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-50">Apex Lending</h1>
                <p className="text-xs text-slate-400">Overcollateralized Protocol</p>
              </div>
            </div>

            {isConnected && address ? (
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-slate-900 px-4 py-2">
                  <p className="text-sm font-mono text-slate-300">
                    {address.slice(0, 6)}...{address.slice(-4)}
                  </p>
                </div>
                <button
                  onClick={() => disconnect()}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
                >
                  <Wallet className="h-4 w-4" />
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={() => connect({ connector: metaMask() })}
                className="inline-flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-4 py-2 text-sm font-medium text-sky-400 transition hover:bg-sky-500/20"
              >
                <Wallet className="h-4 w-4" />
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-16 pt-8 lg:px-8">
        {!isConnected ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border border-slate-800 bg-slate-900/50 p-12 text-center"
          >
            <Wallet className="mx-auto h-12 w-12 text-slate-600" />
            <h2 className="mt-6 text-2xl font-semibold text-slate-50">Connect Your Wallet</h2>
            <p className="mt-2 text-slate-400">
              Connect your wallet to view your positions, manage collateral, and monitor your lending account.
            </p>
            <button
              onClick={() => connect({ connector: metaMask() })}
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-6 py-2 text-sm font-medium text-sky-400 transition hover:bg-sky-500/20"
            >
              <Wallet className="h-4 w-4" />
              Connect Wallet
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Metric Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Collateral"
                value={`${collateral.toFixed(3)} WETH`}
                subtext={`$${collateralUSD.toFixed(2)} USD`}
              />
              <MetricCard
                label="Debt"
                value={`$${debt.toFixed(2)}`}
                subtext="USDC"
              />
              <MetricCard
                label="Health Factor"
                value={healthFactor.toFixed(2)}
                subtext="Min safe: 1.00"
                highlight={healthFactor > 1.3}
              />
              <MetricCard
                label="ETH Price"
                value={`$${price.toFixed(0)}`}
                subtext="from Chainlink"
              />
            </div>

            {/* Main Content */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Left Section */}
              <div className="space-y-6 lg:col-span-2">
                {/* Health Status */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="rounded-lg border border-slate-800 bg-slate-900/50 p-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-50">Account Health</h3>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                      healthFactor >= 1.3 
                        ? "bg-emerald-500/20 text-emerald-400" 
                        : healthFactor >= 1.0
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-red-500/20 text-red-400"
                    }`}>
                      {healthFactor >= 1.3 ? "Healthy" : healthFactor >= 1.0 ? "Warning" : "At Risk"}
                    </span>
                  </div>
                  <div className="mt-6">
                    <div className="flex items-end gap-4">
                      <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider">Health Factor</p>
                        <p className="mt-2 text-4xl font-semibold text-slate-50">
                          {healthFactor.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-400 uppercase tracking-wider">Buffer to liquidation</p>
                        <p className="mt-2 text-3xl font-semibold text-slate-50">
                          {Math.max(0, (healthFactor - 1) * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>
                    <div className="mt-6">
                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <motion.div
                          className={`h-full rounded-full ${
                            healthFactor >= 1.3 ? "bg-emerald-500" : healthFactor >= 1.0 ? "bg-yellow-500" : "bg-red-500"
                          }`}
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (healthFactor / 2) * 100)}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Risk Warning */}
                {healthFactor < 1.2 && healthFactor >= 1.0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-4 rounded-lg border border-yellow-900/50 bg-yellow-900/20 p-4"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-500" />
                    <div>
                      <p className="text-sm font-semibold text-yellow-200">Monitor your position</p>
                      <p className="mt-1 text-sm text-yellow-400">
                        Your health factor is approaching the liquidation threshold. Consider reducing debt or adding collateral.
                      </p>
                    </div>
                  </motion.div>
                )}

                {healthFactor < 1.0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-4 rounded-lg border border-red-900/50 bg-red-900/20 p-4"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" />
                    <div>
                      <p className="text-sm font-semibold text-red-200">Position at risk</p>
                      <p className="mt-1 text-sm text-red-400">
                        Your position is at liquidation threshold. Add collateral immediately.
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Protocol Params */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="rounded-lg border border-slate-800 bg-slate-900/50 p-6"
                >
                  <h3 className="text-sm font-semibold text-slate-50">Protocol Parameters</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-slate-800/50 p-4">
                      <p className="text-xs text-slate-400 uppercase tracking-wider">Collateral Factor</p>
                      <p className="mt-2 text-2xl font-semibold text-sky-400">75%</p>
                    </div>
                    <div className="rounded-lg bg-slate-800/50 p-4">
                      <p className="text-xs text-slate-400 uppercase tracking-wider">Liquidation Bonus</p>
                      <p className="mt-2 text-2xl font-semibold text-emerald-400">10%</p>
                    </div>
                    <div className="rounded-lg bg-slate-800/50 p-4">
                      <p className="text-xs text-slate-400 uppercase tracking-wider">Close Factor</p>
                      <p className="mt-2 text-2xl font-semibold text-amber-400">50%</p>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Right Section - Position Summary */}
              <motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="rounded-lg border border-slate-800 bg-slate-900/50 p-6"
              >
                <h3 className="text-sm font-semibold text-slate-50">Position Summary</h3>
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <p className="text-slate-400">Collateral</p>
                    <p className="font-semibold text-emerald-400">{collateral.toFixed(3)} WETH</p>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <p className="text-slate-400">Debt</p>
                    <p className="font-semibold text-red-400">${debt.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <p className="text-slate-400">Utilization</p>
                    <p className="font-semibold text-sky-400">{utilizationRatio}%</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-slate-400">Available to Borrow</p>
                    <p className="font-semibold text-slate-300">
                      ${((collateral * price * 0.75) - debt).toFixed(2)}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

function MetricCard({
  label,
  value,
  subtext,
  highlight,
}: {
  label: string;
  value: string;
  subtext: string;
  highlight?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-lg border p-4 ${
        highlight
          ? "border-emerald-500/30 bg-emerald-500/10"
          : "border-slate-800 bg-slate-900/50"
      }`}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className={`mt-3 text-2xl font-semibold ${
        highlight ? "text-emerald-400" : "text-slate-50"
      }`}>
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        {subtext}
      </p>
    </motion.div>
  );
}
