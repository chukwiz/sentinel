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
