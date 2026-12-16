interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const dims =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <div
      className={`${dims} shrink-0 transition-transform duration-300 hover:scale-105`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className="h-full w-full drop-shadow-sm"
        aria-label="Dr. GForm Logo"
      >
        <defs>
          <linearGradient
            id="brand-bg"
            x1="8"
            y1="6"
            x2="56"
            y2="58"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#brand-bg)" />
        <path
          d="M21 16C18.7909 16 17 17.7909 17 20V44C17 46.2091 18.7909 48 21 48H43C45.2091 48 47 46.2091 47 44V25L38 16H21Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        <path d="M38 16V22C38 23.6569 39.3431 25 41 25H47L38 16Z" fill="#A7F3D0" />
        <rect x="23" y="29" width="14" height="3" rx="1.5" fill="#0F766E" />
        <rect
          x="23"
          y="35"
          width="10"
          height="3"
          rx="1.5"
          fill="#059669"
          fillOpacity="0.65"
        />
        <rect
          x="23"
          y="41"
          width="18"
          height="3"
          rx="1.5"
          fill="#059669"
          fillOpacity="0.35"
        />
        <circle
          cx="43"
          cy="36.5"
          r="5.5"
          fill="#10B981"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path
          d="M40.8 36.5L42.3 38L45.3 35"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
