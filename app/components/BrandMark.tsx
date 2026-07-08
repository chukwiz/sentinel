interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 28, className }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient
          id="sentinel-mark-gradient"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
        >
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <path
        d="M5 9 H27 M5 16 H19 M13 23 H27"
        stroke="url(#sentinel-mark-gradient)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
