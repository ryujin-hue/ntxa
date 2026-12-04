export default function MetricCard({ label, value, hint, icon: Icon, trend, tone = 'neutral' }) {
  const tones = {
    neutral: 'text-fg',
    accent: 'text-accent',
    warn: 'text-amber-500',
    danger: 'text-red-500',
  };

  return (
    <div className="group rounded-card border border-line bg-surface p-4 transition-colors hover:border-line-strong">
      <div className="flex items-start justify-between gap-3">
        <p className="label">{label}</p>
        {Icon && (
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-line bg-raised">
            <Icon className="h-3.5 w-3.5 text-subtle transition-colors group-hover:text-muted" aria-hidden />
          </span>
        )}
      </div>
      <p className={`num mt-3 text-2xl font-semibold tracking-tight ${tones[tone]}`}>{value}</p>
      {(hint || trend) && (
        <p className="mt-1 truncate text-xs text-muted">
          {trend && <span className="font-mono text-accent">{trend} </span>}
          {hint}
        </p>
      )}
    </div>
  );
}
