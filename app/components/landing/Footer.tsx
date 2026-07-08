import { Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 py-10 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-sky-400" />
          <span className="text-sm font-semibold text-slate-50">Sentinel</span>
        </div>
        <p className="text-xs text-slate-500">
          Deployed on Sepolia testnet. Not audited, not for use with real
          funds.
        </p>
      </div>
    </footer>
  );
}
