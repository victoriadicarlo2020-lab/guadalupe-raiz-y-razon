import { useOpenStatus } from '../../lib/useOpenStatus';

type Props = { compact?: boolean; className?: string };

export function StatusBadge({ compact = false, className = '' }: Props) {
  const status = useOpenStatus();
  const open = status.open;
  const full = open ? 'ABERTA AGORA — Cola pra cá!' : `FECHADA NO MOMENTO — ${status.label}`;
  const short = open ? 'ABERTA AGORA' : status.opensAt ? `ABRIMOS ÀS ${status.opensAt.toUpperCase()}` : 'FECHADA';

  return (
    <span
      role="status"
      aria-live="polite"
      title={open ? `Aberta até ${status.closesAt}` : full}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold tracking-wide sm:text-sm ${
        open ? 'border-verde-claro/60 bg-verde/30 text-[#7BE3A8]' : 'border-vermelho/50 bg-vermelho/15 text-[#FF8C8C]'
      } ${className}`}
    >
      <span className="relative flex h-2.5 w-2.5">
        {open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34D27B] opacity-75" />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${open ? 'bg-[#34D27B]' : 'bg-vermelho'}`} />
      </span>
      {compact ? short : full}
    </span>
  );
}
