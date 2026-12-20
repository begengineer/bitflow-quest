interface MechanicalCounterProps {
  value: number;
  digits?: number;
  size?: 'sm' | 'md';
}

/**
 * Hardware-inspired segmented mechanical tally counter matching the drafting-paper aesthetic.
 */
export function MechanicalCounter({
  value,
  digits = 5,
  size = 'md',
}: MechanicalCounterProps) {
  const padded = String(Math.max(0, Math.floor(value))).padStart(digits, '0');
  const chars = padded.split('');

  return (
    <span className="inline-flex items-center gap-0.5" aria-label={String(value)}>
      {chars.map((ch, idx) => {
        const isLeadingZero = idx < chars.length - String(Math.max(0, Math.floor(value))).length;
        return (
          <span
            key={idx}
            className={`relative inline-flex items-center justify-center rounded border font-mono font-extrabold ${
              size === 'sm' ? 'h-5 w-4 text-[11px]' : 'h-7 w-5 text-sm'
            } ${
              isLeadingZero
                ? 'border-[#DCD8CE] bg-[#FAF9F5] text-[#CBD5E1]'
                : 'border-[#181C24] bg-[#181C24] text-white shadow-[0_1px_0_#475569]'
            }`}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
}
