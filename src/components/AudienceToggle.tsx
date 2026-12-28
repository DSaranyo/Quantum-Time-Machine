import { GraduationCap, Users } from 'lucide-react';
import type { AudienceMode } from '../data/pqcData';

interface AudienceToggleProps {
  mode: AudienceMode;
  onChange: (mode: AudienceMode) => void;
  compact?: boolean;
}

export function AudienceToggle({ mode, onChange, compact = false }: AudienceToggleProps) {
  return (
    <div
      role="group"
      aria-label="Explanation level"
      className="inline-flex items-center gap-0.5 rounded-lg border border-white/15 bg-[#050a14]/90 p-0.5"
    >
      <button
        type="button"
        onClick={() => onChange('simple')}
        aria-pressed={mode === 'simple'}
        className={`flex cursor-pointer items-center gap-1.5 rounded-md font-medium transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        } ${
          mode === 'simple'
            ? 'bg-sky-400 font-semibold text-slate-950'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <Users className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
        <span>Simple</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('judge')}
        aria-pressed={mode === 'judge'}
        className={`flex cursor-pointer items-center gap-1.5 rounded-md font-medium transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        } ${
          mode === 'judge'
            ? 'bg-violet-400 font-semibold text-slate-950'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <GraduationCap className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
        <span>Judge Specs</span>
      </button>
    </div>
  );
}
