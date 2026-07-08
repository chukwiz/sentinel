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
