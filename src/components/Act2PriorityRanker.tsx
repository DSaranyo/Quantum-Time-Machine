import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckSquare,
  Clock,
  Cookie,
  Dna,
  GraduationCap,
  KeyRound,
  Landmark,
  Shield,
  ShieldCheck,
  ShieldOff,
  Square,
  Trash2,
} from 'lucide-react';
import {
  type AudienceMode,
  DATA_ASSETS,
  type DataCategoryId,
  rankAssetsByMosca,
  type UrgencyTier,
} from '../data/pqcData';
import { AudienceToggle } from './AudienceToggle';

interface Act2PriorityRankerProps {
  audienceMode: AudienceMode;
  onChangeAudienceMode: (mode: AudienceMode) => void;
  onNextAct: () => void;
}

const ASSET_ICONS: Record<DataCategoryId, typeof Shield> = {
  defense: ShieldOff,
  medical: Dna,
  banking: Landmark,
  school: GraduationCap,
  cookies: Cookie,
  otp: KeyRound,
};

const DEFAULT_SELECTED: DataCategoryId[] = ['medical', 'school', 'otp'];

function formatYears(years: number): string {
  if (years < 0.01) return '0.0001 yrs';
  if (years < 1) return `${Math.round(years * 365)}d`;
  return `${years % 1 === 0 ? years : years.toFixed(1)} yrs`;
}

export function Act2PriorityRanker({
  audienceMode,
  onChangeAudienceMode,
  onNextAct,
}: Act2PriorityRankerProps) {
  const [selectedIds, setSelectedIds] = useState<DataCategoryId[]>(DEFAULT_SELECTED);
  const [migrationYears, setMigrationYears] = useState(5);
  const [collapseYears, setCollapseYears] = useState(10);

  const isSimple = audienceMode === 'simple';

  const ranked = useMemo(
    () => rankAssetsByMosca(selectedIds, migrationYears, collapseYears),
    [selectedIds, migrationYears, collapseYears]
  );

  const toggleAsset = (id: DataCategoryId) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedIds(DATA_ASSETS.map((a) => a.id));
  };

  const clearAll = () => {
    setSelectedIds([]);
  };

  const urgencyStyles = (tier: UrgencyTier) => {
    if (tier === 'P1') {
      return {
        border: 'border-rose-500/45 shadow-[0_0_28px_rgba(244,63,94,0.12)]',
        rankBg: 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/50',
        label: 'text-rose-300',
        bar: 'bg-gradient-to-r from-rose-500 to-amber-400',
        icon: AlertTriangle,
      };
    }
    if (tier === 'P2') {
      return {
        border: 'border-amber-400/40 shadow-[0_0_24px_rgba(245,158,11,0.1)]',
        rankBg: 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50',
        label: 'text-amber-300',
        bar: 'bg-gradient-to-r from-amber-400 to-sky-400',
        icon: Clock,
      };
    }
    return {
      border: 'border-emerald-400/35 shadow-[0_0_22px_rgba(52,211,153,0.08)]',
      rankBg: 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/45',
      label: 'text-emerald-300',
      bar: 'bg-gradient-to-r from-emerald-400 to-sky-400',
      icon: ShieldCheck,
    };
  };

  const qDayTargetYear = 2026 + collapseYears;

  return (
    <section
      className="cyber-grid-bg min-h-[calc(100dvh-64px)] w-full px-4 py-8 sm:px-8 sm:py-12"
      aria-label="Act 2: Interactive Data Priority Ranker and NIST Framework Mapper"
    >
      <div className="mx-auto max-w-7xl animate-spring-in">
        {/* Hero Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-xs font-medium tracking-wider text-sky-300">
                {isSimple
                  ? 'Act 2 · What Should We Upgrade First?'
                  : "Act 2 · Mosca's Rule & NIST Framework Mapper"}
              </p>
              <AudienceToggle mode={audienceMode} onChange={onChangeAudienceMode} compact />
            </div>

            <h1 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-5xl">
              Which Data Must Migrate First?
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {isSimple ? (
                <>
                  Pick the secrets you care about. We check whether they need to stay hidden longer
                  than it takes future quantum computers to arrive—and show which new lock fits
                  best.
                </>
              ) : (
                <>
                  Select the data your organization protects. We rank each dataset live using{' '}
                  <span className="font-mono font-semibold text-violet-300">X + Y &gt; Z</span> and
                  map it directly to the finalized NIST Post-Quantum Cryptography standards.
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onNextAct}
            className="flex cursor-pointer items-center justify-center gap-2.5 self-start rounded-xl bg-sky-400 px-6 py-3.5 font-display text-sm font-bold text-slate-950 shadow-[0_0_28px_rgba(56,189,248,0.35)] transition hover:scale-[1.02] hover:bg-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 lg:self-auto"
          >
            <span>Open Quantum Time-Machine</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mosca Formula Interactive Calibration Bar */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-slate-950/75 p-5 backdrop-blur-xl sm:p-6">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Formula Display */}
            <div className="lg:col-span-4">
              <div className="font-mono text-xs text-slate-400">
                {isSimple ? 'The Simple Upgrade Test' : "Mosca's Inequality"}
              </div>
              {isSimple ? (
                <p className="mt-1.5 text-sm font-semibold leading-snug text-white">
                  <span className="text-sky-300">Years kept secret</span>
                  <span className="text-slate-500"> + </span>
                  <span className="text-violet-300">years to upgrade</span>
                  <span className="text-rose-400"> &gt; </span>
                  <span className="text-emerald-300">years until quantum arrives</span>
                </p>
              ) : (
                <div className="mt-1.5 flex items-baseline gap-2 font-display text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
                  <span className="text-sky-300">X</span>
                  <span className="text-slate-500">+</span>
                  <span className="text-violet-300">Y</span>
                  <span className="text-rose-400">&gt;</span>
                  <span className="text-emerald-300">Z</span>
                </div>
              )}
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {isSimple
                  ? 'When the left side is bigger than the right side, upgrade today!'
                  : 'If secrecy (X) plus upgrade time (Y) outlasts Q-Day (Z), you are already behind.'}
              </p>
            </div>

            {/* Y Slider */}
            <div className="lg:col-span-4">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="mosca-y" className="font-medium text-slate-200">
                  {isSimple ? 'Time to Upgrade Systems' : 'Y · System Migration Time'}
                </label>
                <span className="font-mono font-semibold tabular-nums text-violet-300">
                  {migrationYears} {migrationYears === 1 ? 'year' : 'years'}
                </span>
              </div>
              <input
                id="mosca-y"
                type="range"
                min={1}
                max={15}
                step={1}
                value={migrationYears}
                onChange={(e) => setMigrationYears(Number(e.target.value))}
                className="quantum-slider mt-3"
                style={
                  {
                    background: `linear-gradient(to right, #a78bfa ${((migrationYears - 1) / 14) * 100}%, #1e293b ${((migrationYears - 1) / 14) * 100}%)`,
                    '--thumb-bg': '#a78bfa',
                    '--thumb-ring': 'rgba(167,139,250,0.4)',
                    '--thumb-glow': 'rgba(167,139,250,0.6)',
                  } as React.CSSProperties
                }
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] tabular-nums text-slate-500">
                <span>1 yr (fast)</span>
                <span>15 yrs (slow)</span>
              </div>
            </div>

            {/* Z Slider */}
            <div className="lg:col-span-4">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="mosca-z" className="font-medium text-slate-200">
                  {isSimple ? 'Years Until Quantum Computers' : 'Z · Time Until Q-Day'}
                </label>
                <span className="font-mono font-semibold tabular-nums text-emerald-300">
                  {collapseYears} yrs ({qDayTargetYear})
                </span>
              </div>
              <input
                id="mosca-z"
                type="range"
                min={5}
                max={20}
                step={1}
                value={collapseYears}
                onChange={(e) => setCollapseYears(Number(e.target.value))}
                className="quantum-slider mt-3"
                style={
                  {
                    background: `linear-gradient(to right, #34d399 ${((collapseYears - 5) / 15) * 100}%, #1e293b ${((collapseYears - 5) / 15) * 100}%)`,
                    '--thumb-bg': '#34d399',
                    '--thumb-ring': 'rgba(52,211,153,0.4)',
                    '--thumb-glow': 'rgba(52,211,153,0.6)',
                  } as React.CSSProperties
                }
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] tabular-nums text-slate-500">
                <span>5 yrs (2031)</span>
                <span>20 yrs (2046)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Main Workspace */}
        <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* Left: Selectable Data Type Cards */}
          <div className="xl:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  1. Choose Data Types
                </h2>
                <p className="text-xs text-slate-400">
                  {selectedIds.length} of {DATA_ASSETS.length} selected
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectAll}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <CheckSquare className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  <span>Select All</span>
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-rose-500/15 hover:text-rose-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
              {DATA_ASSETS.map((asset) => {
                const isSelected = selectedIds.includes(asset.id);
                const Icon = ASSET_ICONS[asset.id];
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => toggleAsset(asset.id)}
                    aria-pressed={isSelected}
                    className={`group flex w-full cursor-pointer items-start gap-4 rounded-xl border p-4 text-left backdrop-blur-xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                      isSelected
                        ? 'border-sky-400/60 bg-sky-500/12 shadow-[0_0_24px_rgba(56,189,248,0.16)]'
                        : 'border-white/10 bg-slate-950/60 hover:border-white/25 hover:bg-slate-900/70'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                        isSelected
                          ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                          : 'border-white/10 bg-slate-900 text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-white">
                          {asset.title}
                        </h3>
                        <span className="mt-0.5 shrink-0 text-sky-300">
                          {isSelected ? (
                            <span className="flex h-5 w-5 items-center justify-center rounded bg-sky-400 text-slate-950">
                              <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                            </span>
                          ) : (
                            <Square className="h-5 w-5 text-slate-600" aria-hidden="true" />
                          )}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs tabular-nums text-slate-400">
                        <span className="font-semibold text-slate-200">
                          {isSimple ? `Stays private: ${asset.shelfLifeLabel}` : `Shelf-life: ${asset.shelfLifeLabel}`}
                        </span>
                        {!isSimple && (
                          <>
                            <span aria-hidden="true" className="text-slate-600">·</span>
                            <span>{asset.nistPrimary}</span>
                          </>
                        )}
                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {isSimple ? asset.simpleSummary : asset.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Dynamically Ranked Priority Output */}
          <div className="xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-white">
                2. Ranked Migration Priority
              </h2>
              <span className="font-mono text-xs text-slate-400">
                {isSimple ? 'Most urgent at the top' : 'Sorted by urgency margin (X + Y − Z)'}
              </span>
            </div>

            {ranked.length === 0 ? (
              <div className="mt-4 flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-slate-950/55 p-8 text-center backdrop-blur-xl">
                <Shield className="h-10 w-10 text-slate-600" aria-hidden="true" />
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  No data types selected
                </h3>
                <p className="mt-1.5 max-w-sm text-sm text-slate-400">
                  Pick one or more cards on the left to see which secrets must be upgraded first.
                </p>
                <button
                  type="button"
                  onClick={selectAll}
                  className="mt-5 cursor-pointer rounded-lg bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-200 ring-1 ring-sky-400/40 transition hover:bg-sky-500/30"
                >
                  Select All 6 Data Types
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {ranked.map((item, idx) => {
                  const st = urgencyStyles(item.urgency);
                  const UrgencyIcon = st.icon;
                  const maxScale = Math.max(collapseYears + 12, item.moscaSum + 4, 24);
                  const sumWidth = Math.min(100, (item.moscaSum / maxScale) * 100);
                  const qMarkerPct = Math.min(98, (collapseYears / maxScale) * 100);

                  return (
                    <article
                      key={item.id}
                      className={`animate-card-pop rounded-2xl border bg-slate-950/78 p-5 backdrop-blur-xl transition-all duration-300 sm:p-6 ${st.border}`}
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-3.5">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold tabular-nums ${st.rankBg}`}
                          >
                            #{item.rank}
                          </div>
                          <div>
                            <div
                              className={`flex items-center gap-1.5 font-mono text-xs font-bold tracking-wide ${st.label}`}
                            >
                              <UrgencyIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isSimple ? item.simpleUrgencyLabel : item.urgencyLabel}</span>
                              <span aria-hidden="true" className="text-slate-600">·</span>
                              <span className="tabular-nums text-slate-300">
                                {item.shelfLifeLabel}
                              </span>
                            </div>
                            <h3 className="mt-1 font-display text-xl font-bold text-white">
                              {item.title}
                            </h3>
                          </div>
                        </div>

                        <div className="font-mono text-xs tabular-nums text-slate-400 sm:text-right">
                          <div className="text-slate-200">
                            {isSimple ? 'Needs protection for ' : 'X + Y = '}
                            <span className="font-bold text-white">{formatYears(item.moscaSum)}</span>
                          </div>
                          <div
                            className={item.margin > 0 ? 'text-rose-300' : 'text-emerald-300'}
                          >
                            {item.margin > 0
                              ? `${item.margin.toFixed(1)} yrs past ${qDayTargetYear}`
                              : `${Math.abs(item.margin).toFixed(1)} yrs safe buffer`}
                          </div>
                        </div>
                      </div>

                      {/* Mosca Timeline Comparison Bar */}
                      <div className="mt-4">
                        <div className="relative h-3 w-full rounded-full bg-slate-800/90">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${st.bar}`}
                            style={{ width: `${Math.max(3, sumWidth)}%` }}
                          />
                          <div
                            className="absolute top-[-4px] bottom-[-4px] w-0.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                            style={{ left: `${qMarkerPct}%` }}
                            title={`Q-Day Horizon Z = ${collapseYears} years (${qDayTargetYear})`}
                          />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-slate-500">
                          <span>
                            {isSimple
                              ? `2026 Today → ${formatYears(item.moscaSum)}`
                              : `2026 Today (X=${formatYears(item.shelfLifeYears)} + Y=${migrationYears} yrs)`}
                          </span>
                          <span className="text-slate-300">
                            {isSimple
                              ? `Quantum arrival (${qDayTargetYear})`
                              : `Q-Day Z=${collapseYears} yrs (${qDayTargetYear})`}
                          </span>
                        </div>
                      </div>

                      {/* Plain-English vs Technical Reasoning */}
                      <p className="mt-3.5 text-sm leading-relaxed text-slate-300">
                        {isSimple
                          ? item.simpleWhyTemplate(item.urgency)
                          : item.whyTemplate(item.urgency, item.moscaSum, collapseYears)}
                      </p>

                      {/* Lock Recommendation / NIST Standard Mapping */}
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-3.5 text-xs">
                        {isSimple ? (
                          <>
                            <span className="font-semibold text-emerald-300">
                              Recommended fix: {item.nistSimpleLabel}
                            </span>
                            <span className="hidden text-slate-600 sm:inline" aria-hidden="true">
                              |
                            </span>
                            <span className="text-slate-400">{item.simpleRole}</span>
                          </>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center gap-2 font-mono">
                              <span className="text-slate-400">NIST Standard:</span>
                              <span className="font-semibold text-sky-300">{item.nistPrimary}</span>
                              {item.nistSecondary && (
                                <>
                                  <span aria-hidden="true" className="text-slate-600">+</span>
                                  <span className="font-semibold text-violet-300">
                                    {item.nistSecondary}
                                  </span>
                                </>
                              )}
                            </div>
                            <span className="hidden text-slate-600 sm:inline" aria-hidden="true">
                              |
                            </span>
                            <span className="text-slate-400">{item.nistRole}</span>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Bottom Navigation Prompt */}
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-400/25 bg-emerald-500/8 p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  {isSimple
                    ? 'Want to try cracking a secret in the future?'
                    : 'Ready to see Harvest-Now, Decrypt-Later happen live?'}
                </h3>
                <p className="mt-0.5 text-xs text-slate-300">
                  Encrypt your own secret and drag the timeline straight past Q-Day (2036).
                </p>
              </div>
              <button
                type="button"
                onClick={onNextAct}
                className="flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 font-display text-sm font-bold text-slate-950 transition hover:bg-emerald-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-300"
              >
                <span>Go to Act 3</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
