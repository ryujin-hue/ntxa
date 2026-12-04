import { forwardRef } from 'react';
import { Loader2, X } from 'lucide-react';

/* ---------------------------------- Button --------------------------------- */

const BUTTON_VARIANTS = {
  primary:
    'bg-accent text-accent-fg hover:bg-accent/90 border border-transparent disabled:hover:bg-accent',
  secondary:
    'bg-raised text-fg border border-line hover:border-line-strong hover:bg-line/60 disabled:hover:bg-raised',
  ghost: 'bg-transparent text-muted border border-transparent hover:bg-raised hover:text-fg',
  danger:
    'bg-transparent text-danger border border-danger/40 hover:bg-danger/10 hover:border-danger/70 disabled:hover:bg-transparent',
};

const BUTTON_SIZES = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-md',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-lg',
  lg: 'h-10 px-4 text-sm gap-2 rounded-lg',
};

export const Button = forwardRef(function Button(
  { variant = 'secondary', size = 'md', loading = false, icon: Icon, children, className = '', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      {...props}
      disabled={props.disabled || loading}
      className={`inline-flex select-none items-center justify-center font-medium transition-colors
        disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden />
      )}
      {children}
    </button>
  );
});

/* ----------------------------------- Card ---------------------------------- */

export function Card({ className = '', children, ...props }) {
  return (
    <section className={`rounded-card border border-line bg-surface ${className}`} {...props}>
      {children}
    </section>
  );
}

export function CardHeader({ title, description, icon: Icon, actions, className = '' }) {
  return (
    <header className={`flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5 ${className}`}>
      <div className="flex min-w-0 items-start gap-2.5">
        {Icon && (
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-raised">
            <Icon className="h-4 w-4 text-muted" aria-hidden />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold tracking-tight text-fg">{title}</h2>
          {description && <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}

/* ---------------------------------- Badge ---------------------------------- */

const BADGE_TONES = {
  neutral: 'border-line bg-raised text-muted',
  accent: 'border-accent/30 bg-accent/10 text-accent',
  warn: 'border-amber-500/30 bg-amber-500/10 text-amber-500',
  danger: 'border-red-500/30 bg-red-500/10 text-red-500',
};

export function Badge({ tone = 'neutral', mono = false, className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-2xs font-medium ${BADGE_TONES[tone]}
        ${mono ? 'font-mono tracking-tight' : ''} ${className}`}
    >
      {children}
    </span>
  );
}

const STATUS_TONES = {
  connected: 'accent',
  connecting: 'warn',
  disconnected: 'danger',
  stopped: 'neutral',
  running: 'accent',
  unknown: 'neutral',
};

export function StatusDot({ status = 'unknown', label, className = '' }) {
  const tone = STATUS_TONES[status] || 'neutral';
  const color =
    tone === 'accent' ? 'bg-accent' : tone === 'warn' ? 'bg-amber-500' : tone === 'danger' ? 'bg-red-500' : 'bg-subtle';
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className={`relative flex h-1.5 w-1.5 ${color}`}>
        {status === 'connecting' && (
          <span className={`absolute inset-0 animate-ping rounded-full ${color} opacity-60`} aria-hidden />
        )}
      </span>
      {label && <span className="font-mono text-2xs uppercase tracking-wider text-muted">{label}</span>}
    </span>
  );
}

/* ---------------------------------- Inputs --------------------------------- */

export function Label({ children, htmlFor, hint }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between gap-3">
      <span className="label">{children}</span>
      {hint && <span className="text-2xs text-subtle">{hint}</span>}
    </label>
  );
}

export function Input({ className = '', ...props }) {
  return <input className={`field ${className}`} {...props} />;
}

export function Textarea({ className = '', rows = 4, ...props }) {
  return <textarea rows={rows} className={`field resize-y font-mono text-[13px] leading-relaxed ${className}`} {...props} />;
}

export function Select({ className = '', children, ...props }) {
  return (
    <select className={`field cursor-pointer appearance-none bg-raised pr-8 ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Field({ label, hint, children, htmlFor, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={htmlFor} hint={hint}>
          {label}
        </Label>
      )}
      {children}
    </div>
  );
}

/* ---------------------------------- Switch --------------------------------- */

export function Switch({ checked, onChange, label, description, disabled, id, hideLabel = false }) {
  return (
    <label
      htmlFor={id}
      className={`flex items-start justify-between gap-4 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
    >
      <span className={`min-w-0 ${hideLabel ? 'sr-only' : ''}`}>
        <span className="block text-[13px] font-medium text-fg">{label}</span>
        {description && <span className="mt-0.5 block text-xs leading-relaxed text-muted">{description}</span>}
      </span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={typeof label === 'string' ? label : undefined}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition-colors
          ${checked ? 'border-accent/60 bg-accent/25' : 'border-line bg-raised'}
          disabled:cursor-not-allowed`}
      >
        <span
          className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full transition-all
            ${checked ? 'left-[18px] bg-accent' : 'left-[3px] bg-subtle'}`}
          aria-hidden
        />
      </button>
    </label>
  );
}

/* ---------------------------------- Modal ---------------------------------- */

export function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  if (!open) return null;
  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-6">
      <div className="absolute inset-0" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 w-full ${widths[size]} animate-fade-up rounded-t-card border border-line bg-surface shadow-2xl shadow-black/40
          sm:rounded-card`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-fg">{title}</h2>
            {description && <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="-mr-1 rounded-md p-1 text-subtle transition-colors hover:bg-raised hover:text-fg"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3.5">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------------------------------- Tabs ----------------------------------- */

export function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div role="tablist" className={`flex gap-1 overflow-x-auto border-b border-line ${className}`}>
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`relative -mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[13px] font-medium transition-colors
              ${active ? 'border-accent text-fg' : 'border-transparent text-muted hover:text-fg'}`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1.5 rounded bg-raised px-1.5 py-0.5 font-mono text-2xs text-subtle">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------- Segmented -------------------------------- */

export function Segmented({ options, value, onChange, className = '' }) {
  return (
    <div className={`inline-flex rounded-lg border border-line bg-raised p-0.5 ${className}`}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-xs font-medium transition-colors
              ${active ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg'}`}
          >
            {opt.icon && <opt.icon className="h-3.5 w-3.5" aria-hidden />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* --------------------------------- Feedback -------------------------------- */

export function Notice({ tone = 'neutral', title, children, className = '' }) {
  const tones = {
    neutral: 'border-line bg-raised text-muted',
    accent: 'border-accent/30 bg-accent/5 text-accent',
    warn: 'border-amber-500/30 bg-amber-500/5 text-amber-500',
    danger: 'border-red-500/30 bg-red-500/5 text-red-500',
  };
  return (
    <div className={`rounded-lg border px-3 py-2.5 text-xs leading-relaxed ${tones[tone]} ${className}`}>
      {title && <p className="mb-0.5 font-medium">{title}</p>}
      {children}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      {Icon && (
        <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-raised">
          <Icon className="h-5 w-5 text-subtle" aria-hidden />
        </span>
      )}
      <p className="text-sm font-medium text-fg">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Spinner({ className = '' }) {
  return <Loader2 className={`h-4 w-4 animate-spin text-subtle ${className}`} aria-hidden />;
}

export function Divider({ label, className = '' }) {
  if (!label) return <hr className={`border-line ${className}`} />;
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <hr className="flex-1 border-line" />
      <span className="label">{label}</span>
      <hr className="flex-1 border-line" />
    </div>
  );
}
