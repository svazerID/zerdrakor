import React from 'react';

// Primitif bersama untuk halaman dalam: judul serif besar di atas garis
// tipis, tab teks bergaris bawah (bukan pill), dan empty state polos.

export function PageHeader({
  title,
  description,
  meta,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="pt-8 sm:pt-12 pb-6 border-b border-line-strong mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="min-w-0">
        {meta && <p className="text-sm text-mute mb-2">{meta}</p>}
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-ink leading-[0.98] [text-wrap:balance]">
          {title}
        </h1>
        {description && <p className="text-[15px] text-sub mt-3 max-w-2xl leading-relaxed">{description}</p>}
      </div>
      {actions && <div className="shrink-0 flex items-center gap-2">{actions}</div>}
    </header>
  );
}

export function TextTabs<T extends string>({
  label,
  options,
  value,
  onChange,
  className = '',
}: {
  label: string;
  options: ReadonlyArray<{ value: T; label: React.ReactNode }>;
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={`flex items-center gap-5 overflow-x-auto no-scrollbar ${className}`}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`relative min-h-11 shrink-0 whitespace-nowrap text-sm transition-colors ${
              active ? 'text-ink font-medium' : 'text-mute hover:text-ink'
            }`}
          >
            {o.label}
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 bottom-1.5 h-px transition-colors ${active ? 'bg-accent' : 'bg-transparent'}`}
            />
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: React.ReactNode;
  body?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-16 sm:py-24 max-w-md">
      <h2 className="font-display text-3xl text-ink">{title}</h2>
      {body && <p className="text-sm text-mute mt-2 leading-relaxed">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

// Baris metadata "a / b / c" yang melewati bagian kosong, jadi pemisah
// tidak pernah muncul di awal atau berulang.
export function MetaLine({ parts, className = '' }: { parts: React.ReactNode[]; className?: string }) {
  const items = parts.filter((p) => p !== null && p !== undefined && p !== false && p !== '');
  return (
    <p className={`flex flex-wrap items-center gap-x-1.5 tabular-nums ${className}`}>
      {items.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <span className="text-faint" aria-hidden="true">
              /
            </span>
          )}
          <span className="inline-flex items-center gap-0.5">{p}</span>
        </React.Fragment>
      ))}
    </p>
  );
}

// Judul episode dari sumber biasanya "<Judul Drama> Eps 01 (End)"; sisakan
// bagian yang informatif saja.
export function episodeLabel(dramaTitle: string, ep: { episodeNumber: number; title?: string }) {
  const rest = (ep.title || '')
    .replace(new RegExp(dramaTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '')
    .replace(/^\s*(?:episode|eps?)\.?\s*\d+\s*/i, '')
    .replace(/^[\s\-–:·]+/, '')
    .trim();
  return `Episode ${ep.episodeNumber}${rest ? ` ${rest}` : ''}`;
}

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-accent hover:bg-accent-strong text-on-accent font-semibold text-sm transition-colors';
export const btnGhost =
  'inline-flex items-center justify-center gap-2 h-11 px-4 rounded-md border border-line-strong hover:border-ink/60 hover:bg-white/5 text-ink text-sm transition-colors';
