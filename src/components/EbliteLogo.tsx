export function EbliteLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dim =
    size === 'sm'
      ? 'w-7 h-7 rounded-md'
      : size === 'lg'
      ? 'w-14 h-14 rounded-lg'
      : 'w-10 h-10 rounded-lg';
  const svgSize = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-11 h-11' : 'w-8 h-8';

  return (
    <div
      className={`${dim} bg-inverse-surface flex items-center justify-center shrink-0 shadow-sm border border-white/10`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className={svgSize} fill="none" xmlns="http://www.w3.org/2000/svg">
        {size === 'lg' && (
          <rect
            x="4"
            y="4"
            width="40"
            height="40"
            rx="10"
            stroke="#FACC15"
            strokeWidth="1.75"
            strokeOpacity="0.35"
          />
        )}
        <path
          d="M25 8L17 22H24L21 34L31 19H24L25 8Z"
          fill="#FACC15"
          fillOpacity="0.25"
          stroke="#FACC15"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          className="ecg-trace"
          d="M6 28H14L17 21L21 35L25 18L29 30L32 26H42"
          stroke="#DDD6FE"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle className="circuit-node" cx="10" cy="12" r="2.2" fill="#FACC15" />
        <circle
          className="circuit-node"
          cx="38"
          cy="36"
          r="2.2"
          fill="#FDBA74"
          style={{ animationDelay: '0.9s' }}
        />
      </svg>
    </div>
  );
}
