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
