import { BrandMark } from "@/app/components/BrandMark";

const PRODUCT_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#risk", label: "Risk" },
  { href: "#stats", label: "Stats" },
  { href: "#developers", label: "For developers" },
];

export function Footer() {
  return (
    <footer className="bg-slate-900 px-6 py-16 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <BrandMark size={20} />
            <span className="text-sm font-semibold text-slate-50">
              Sentinel
            </span>
          </div>
          <p className="mt-3 max-w-xs text-xs text-slate-500">
            Overcollateralized lending, engineered for solvency.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Product
          </p>
          <ul className="mt-4 space-y-2">
            {PRODUCT_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm text-slate-400 transition hover:text-slate-50"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Protocol
          </p>
          <p className="mt-4 text-sm text-slate-400">Sepolia Testnet</p>
          <p className="mt-2 text-xs text-slate-500">
            Deployed on Sepolia testnet. Not audited, not for use with real
            funds.
          </p>
        </div>
      </div>
    </footer>
  );
}
