export default function Brand({ compact = false, className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-raised">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
          <path
            d="M7 17V7h5.5a3.5 3.5 0 0 1 0 7H9.5"
            stroke="#10B981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="17.5" cy="8" r="1.6" fill="#10B981" />
        </svg>
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold tracking-tight text-fg">RaesyaCode</span>
          <span className="block truncate text-2xs text-subtle">Bot Control Panel</span>
        </span>
      )}
    </div>
  );
}
