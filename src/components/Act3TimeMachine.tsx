import { useEffect, useMemo, useRef, useState } from 'react';
import {
  HardDrive,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Unlock,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  type AudienceMode,
  Q_DAY_YEAR,
  SECRET_PRESETS,
  SLIDER_MAX_YEAR,
  SLIDER_MIN_YEAR,
} from '../data/pqcData';
import {
  buildCapturedSecret,
  type CapturedSecret,
  playSynthCue,
  scrambleHexLine,
} from '../utils/cryptoHelpers';
import { AudienceToggle } from './AudienceToggle';

interface Act3TimeMachineProps {
  audienceMode: AudienceMode;
  onChangeAudienceMode: (mode: AudienceMode) => void;
  onReplay3D: () => void;
}

const SHARD_PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const dist = 70 + (i % 3) * 42;
  return {
    tx: `${Math.round(Math.cos(angle) * dist)}px`,
    ty: `${Math.round(Math.sin(angle) * dist)}px`,
    rot: `${(i % 2 === 0 ? 1 : -1) * (40 + i * 17)}deg`,
  };
});

export function Act3TimeMachine({
  audienceMode,
  onChangeAudienceMode,
  onReplay3D,
}: Act3TimeMachineProps) {
  const [inputText, setInputText] = useState(SECRET_PRESETS[0].value);
  const [capturedList, setCapturedList] = useState<CapturedSecret[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [year, setYear] = useState(2026);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hexTick, setHexTick] = useState(0);
  const [shatterBurstKey, setShatterBurstKey] = useState(0);
  const [justCaptured, setJustCaptured] = useState(false);

  const prevCrackedRef = useRef(false);
  const isSimple = audienceMode === 'simple';

  // Seed initial demo secret so the vault cards are immediately vivid on load
  useEffect(() => {
    let cancelled = false;
    buildCapturedSecret(SECRET_PRESETS[0].value).then((initial) => {
      if (!cancelled) {
        setCapturedList([initial]);
        setActiveId(initial.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeSecret = useMemo(
    () => capturedList.find((item) => item.id === activeId) ?? capturedList[0] ?? null,
    [capturedList, activeId]
  );

  const isCracked = year >= Q_DAY_YEAR;
  const isTransition = year >= 2031 && year < Q_DAY_YEAR;

  // Live hex shimmer animation for classical RSA ciphertext before Q-Day
  useEffect(() => {
    const interval = window.setInterval(() => {
      setHexTick((t) => (t + 1) % 999);
    }, 180);
    return () => window.clearInterval(interval);
  }, []);

  // Trigger shatter/shake/glitch & optional audio cue the instant slider hits 2036+
  useEffect(() => {
    if (isCracked && !prevCrackedRef.current) {
      setShatterBurstKey((k) => k + 1);
      if (soundEnabled) playSynthCue('shatter');
    } else if (!isCracked && prevCrackedRef.current) {
      if (soundEnabled) playSynthCue('safe');
    }
    prevCrackedRef.current = isCracked;
  }, [isCracked, soundEnabled]);

  // Hands-free presenter time-lapse playback (2026 -> 2045)
  useEffect(() => {
    if (!isAutoPlaying) return;
    if (year >= SLIDER_MAX_YEAR) {
      setIsAutoPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setYear((y) => Math.min(SLIDER_MAX_YEAR, y + 1));
    }, 420);
    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, year]);

  const handleCapture = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = inputText.trim();
    if (!cleaned) return;
    const entry = await buildCapturedSecret(cleaned);
    setCapturedList((prev) => [entry, ...prev].slice(0, 5));
    setActiveId(entry.id);
    setYear(2026);
    setIsAutoPlaying(false);
    setJustCaptured(true);
    if (soundEnabled) playSynthCue('capture');
    window.setTimeout(() => setJustCaptured(false), 1200);
  };

  const handleToggleTimeLapse = () => {
    if (year >= SLIDER_MAX_YEAR) {
      setYear(SLIDER_MIN_YEAR);
      setIsAutoPlaying(true);
    } else {
      setIsAutoPlaying((p) => !p);
    }
  };

  const sliderPct = ((year - SLIDER_MIN_YEAR) / (SLIDER_MAX_YEAR - SLIDER_MIN_YEAR)) * 100;
  const qDayPct = ((Q_DAY_YEAR - SLIDER_MIN_YEAR) / (SLIDER_MAX_YEAR - SLIDER_MIN_YEAR)) * 100;

  const animatedRsaHex = activeSecret
    ? scrambleHexLine(activeSecret.rsaCipherHex, hexTick)
    : '';

  const eraInfo = isCracked
    ? {
        label: isSimple
          ? 'Quantum Era · Old Locks Broken!'
          : "Q-Day Era · Shor's Algorithm Active",
        desc: isSimple
          ? 'Future quantum computers can now unlock old prime-number padlocks in moments.'
          : 'Fault-tolerant quantum computers now factor RSA-2048 and break elliptic curves.',
        color: 'text-rose-300',
        border: 'border-rose-500/45 bg-rose-500/12',
      }
    : isTransition
      ? {
          label: isSimple
            ? 'Warning Years · Hackers Are Saving Secrets'
            : 'Transition Zone · High Harvest Risk',
          desc: isSimple
            ? 'Locked messages copied right now are sitting on hacker drives waiting for 2036.'
            : 'Encrypted traffic captured today is actively archived by adversaries awaiting 2036.',
          color: 'text-amber-300',
          border: 'border-amber-400/40 bg-amber-500/10',
        }
      : {
          label: isSimple
            ? 'Today · Both Vaults Look Safe'
            : 'Classical Era · Temporarily Safe',
          desc: isSimple
            ? 'Nobody can read either box today—slide forward to 2036 to see which one survives.'
            : 'Both vaults appear secure right now—but adversaries can still record ciphertext.',
          color: 'text-sky-300',
          border: 'border-sky-400/35 bg-sky-500/10',
        };

  return (
    <section
      className="cyber-grid-bg min-h-[calc(100dvh-64px)] w-full px-4 py-8 sm:px-8 sm:py-12"
      aria-label="Act 3: Live Quantum Time-Machine"
    >
      <div className="mx-auto max-w-7xl animate-spring-in">
        {/* Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-xs font-medium tracking-wider text-violet-300">
                {isSimple
                  ? 'Act 3 · Try Cracking a Secret in the Future'
                  : 'Act 3 · Harvest-Now, Decrypt-Later Live Vault'}
              </p>
              <AudienceToggle mode={audienceMode} onChange={onChangeAudienceMode} compact />
            </div>
            <h1 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-5xl">
              The Quantum Time-Machine
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {isSimple ? (
                <>
                  Type a fake secret, lock it in both vaults, then slide time forward past{' '}
                  <span className="font-mono font-bold text-rose-300">2036</span> to see which
                  lock breaks!
                </>
              ) : (
                <>
                  Type any secret, lock it inside both vaults on our simulated Hacker Hard Drive,
                  then slide time forward past{' '}
                  <span className="font-mono font-bold text-rose-300">2036</span>.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  <span>Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Muted</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReplay3D}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Replay 3D Intro</span>
            </button>
          </div>
        </div>

        {/* Secret Input & Simulated Hacker Hard Drive Panel */}
        <form
          onSubmit={handleCapture}
          className="mt-8 rounded-2xl border border-white/10 bg-slate-950/78 p-5 backdrop-blur-xl sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="secret-input"
                  className="font-display text-sm font-semibold text-white"
                >
                  {isSimple
                    ? 'Type a Fake Secret to Lock (Never type a real password!)'
                    : 'Secret Message to Encrypt & Capture'}
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs text-slate-500">Presets:</span>
                  {SECRET_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setInputText(preset.value)}
                      className="cursor-pointer rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-sky-400/40 hover:bg-sky-500/10 hover:text-sky-200 whitespace-nowrap shrink-0"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <input
                id="secret-input"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                maxLength={140}
                placeholder="Type a fake password, note, or cookie..."
                className="mt-2.5 w-full rounded-xl border border-white/15 bg-[#04070d] px-4 py-3.5 font-mono text-sm text-white placeholder-slate-500 transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
              />
            </div>

            <button
              type="submit"
              disabled={!inputText.trim()}
              className="flex cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-violet-500 px-6 py-3.5 font-display text-sm font-bold text-white shadow-[0_0_28px_rgba(167,139,250,0.35)] transition hover:scale-[1.02] hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
            >
              <HardDrive className="h-4 w-4" aria-hidden="true" />
              <span>{justCaptured ? 'Captured!' : 'Encrypt & Capture'}</span>
            </button>
          </div>

          {/* Captured Hacker Hard Drive History */}
          {capturedList.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5">
              <span className="font-mono text-xs text-slate-400">
                Hacker Hard Drive ({capturedList.length}):
              </span>
              {capturedList.map((entry, idx) => {
                const isActive = activeSecret?.id === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setActiveId(entry.id)}
                    className={`max-w-[240px] cursor-pointer truncate rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                      isActive
                        ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/25 hover:text-slate-200'
                    }`}
                    title={entry.plaintext}
                  >
                    #{idx + 1} · {entry.capturedAt}
                  </button>
                );
              })}
            </div>
          )}
        </form>

        {/* Oversized Dramatic Year Slider (2026 -> 2045) */}
        <div
          className={`mt-7 rounded-2xl border p-6 backdrop-blur-xl transition-colors duration-300 sm:p-8 ${eraInfo.border}`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className={`font-mono text-xs font-bold tracking-wide ${eraInfo.color}`}>
                {eraInfo.label}
              </div>
              <p className="mt-1 text-sm text-slate-300">{eraInfo.desc}</p>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleToggleTimeLapse}
                className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isAutoPlaying
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    : 'border border-white/20 bg-white/10 text-white hover:bg-white/15'
                }`}
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause Time</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{year >= SLIDER_MAX_YEAR ? 'Replay 2026→2045' : 'Play Time-Lapse'}</span>
                  </>
                )}
              </button>

              <div
                className={`font-display text-4xl font-bold tracking-tight tabular-nums sm:text-6xl ${
                  isCracked ? 'text-rose-400' : isTransition ? 'text-amber-300' : 'text-sky-300'
                }`}
              >
                {year}
              </div>
            </div>
          </div>

          {/* Slider Track with Glowing Q-Day Marker at 2036 */}
          <div className="relative mt-8 pb-6">
            <div
              className="pointer-events-none absolute -top-6 z-10 -translate-x-1/2 text-center"
              style={{ left: `${qDayPct}%` }}
            >
              <div className="flex items-center gap-1 whitespace-nowrap font-mono text-xs font-bold text-rose-400">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Q-Day · 2036</span>
              </div>
            </div>
            <div
              className="pointer-events-none absolute top-[-3px] z-10 h-[18px] w-1 -translate-x-1/2 rounded-full bg-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.95)]"
              style={{ left: `${qDayPct}%` }}
            />

            <input
              type="range"
              aria-label="Simulation Year Slider from 2026 to 2045"
              min={SLIDER_MIN_YEAR}
              max={SLIDER_MAX_YEAR}
              step={1}
              value={year}
              onChange={(e) => {
                setIsAutoPlaying(false);
                setYear(Number(e.target.value));
              }}
              className="quantum-slider relative z-20"
              style={
                {
                  background: isCracked
                    ? `linear-gradient(to right, #38bdf8 0%, #f59e0b ${qDayPct}%, #f43f5e ${sliderPct}%, #1e293b ${sliderPct}%)`
                    : `linear-gradient(to right, #38bdf8 0%, ${isTransition ? '#f59e0b' : '#38bdf8'} ${sliderPct}%, #1e293b ${sliderPct}%)`,
                  '--thumb-bg': isCracked ? '#f43f5e' : isTransition ? '#f59e0b' : '#38bdf8',
                  '--thumb-ring': isCracked
                    ? 'rgba(244,63,94,0.5)'
                    : isTransition
                      ? 'rgba(245,158,11,0.45)'
                      : 'rgba(56,189,248,0.45)',
                  '--thumb-glow': isCracked
                    ? 'rgba(244,63,94,0.85)'
                    : isTransition
                      ? 'rgba(245,158,11,0.7)'
                      : 'rgba(56,189,248,0.7)',
                } as React.CSSProperties
              }
            />

            <div className="mt-3 flex items-center justify-between font-mono text-xs tabular-nums text-slate-400">
              <span>2026 (Captured)</span>
              <span className="hidden sm:inline">2031 (Transition)</span>
              <span className="font-semibold text-rose-300">
                {isSimple ? '2036 (Old Lock Breaks)' : "2036 (Shor's Breaks RSA)"}
              </span>
              <span>2045</span>
            </div>
          </div>
        </div>

        {/* Side-by-Side Live Vault Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* LEFT: Classical RSA-2048 / X25519 */}
          <div
            key={isCracked ? `cracked-${shatterBurstKey}` : 'locked-rsa'}
            className={`relative overflow-hidden rounded-2xl border p-6 backdrop-blur-xl transition-colors duration-300 sm:p-7 ${
              isCracked
                ? 'animate-shatter-shake border-rose-500/75 bg-rose-950/35 shadow-[0_0_50px_rgba(244,63,94,0.28)]'
                : 'border-sky-400/30 bg-slate-950/80 shadow-[0_0_30px_rgba(56,189,248,0.08)]'
            }`}
          >
            {isCracked && shatterBurstKey > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
              >
                {SHARD_PARTICLES.map((p, i) => (
                  <span
                    key={i}
                    className="animate-shard-burst absolute h-3 w-3 rounded-xs bg-rose-400/90"
                    style={
                      {
                        '--tx': p.tx,
                        '--ty': p.ty,
                        '--rot': p.rot,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            {isCracked && (
              <div
                aria-hidden="true"
                className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-rose-500/25 to-transparent"
              />
            )}

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <div
                  className={`flex items-center gap-1.5 font-mono text-xs font-bold ${
                    isCracked ? 'text-rose-300' : 'text-sky-300'
                  }`}
                >
                  {isCracked ? (
                    <>
                      <Unlock className="h-4 w-4" aria-hidden="true" />
                      <span>{isSimple ? `CRACKED OPEN IN ${year}!` : `COMPROMISED IN ${year}`}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>LOCKED (FOR NOW)</span>
                    </>
                  )}
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-white">
                  {isSimple ? 'Old-Style Lock (RSA)' : 'RSA-2048 / X25519'}
                </h2>
                <p className="text-xs text-slate-400">
                  {isSimple
                    ? 'A classic padlock built from multiplying giant prime numbers'
                    : "Classical public-key cryptography (vulnerable to Shor's Algorithm)"}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                  isCracked
                    ? 'border-rose-400/60 bg-rose-500/20 text-rose-300'
                    : 'border-sky-400/35 bg-sky-500/15 text-sky-300'
                }`}
              >
                {isCracked ? (
                  <Unlock className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <Lock className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
            </div>

            {/* Vault Payload Display */}
            <div className="relative z-10 mt-6 rounded-xl border border-white/10 bg-[#04070d]/90 p-5">
              <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                <span>
                  {isCracked
                    ? 'EXPOSED SECRET'
                    : isSimple
                      ? 'SCRAMBLED COPY ON HACKER DRIVE'
                      : 'INTERCEPTED CIPHERTEXT (HEX)'}
                </span>
                {!isSimple && (
                  <span className="tabular-nums">
                    {activeSecret ? `FP ${activeSecret.rsaKeyFingerprint}` : '—'}
                  </span>
                )}
              </div>

              {isCracked ? (
                <div className="mt-3">
                  <p className="animate-glitch-reveal break-words font-mono text-lg font-bold text-rose-200 sm:text-xl">
                    {activeSecret?.plaintext ?? 'No secret captured'}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-rose-300/90">
                    {isSimple
                      ? 'A quantum computer acts like a master key for old prime-number locks—exposing the exact secret saved back in 2026!'
                      : "Shor's Algorithm recovers the private prime factors from the public key. Every byte saved to the attacker's drive in 2026 is now wide open."}
                  </p>
                </div>
              ) : (
                <div className="mt-3">
                  <p className="break-all font-mono text-xs leading-relaxed tracking-wide text-sky-200/85 sm:text-[13px]">
                    {animatedRsaHex || 'Waiting for capture…'}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">
                    {isSimple ? (
                      <>
                        Looks safe today—drag the slider to{' '}
                        <span className="font-mono font-semibold text-rose-300">2036</span> to see
                        what happens when future quantum computers arrive.
                      </>
                    ) : (
                      <>
                        Unreadable today—drag the slider to{' '}
                        <span className="font-mono font-semibold text-rose-300">2036</span> to see
                        what happens to this archived copy once Q-Day arrives.
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>

            <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
              <span>
                {isSimple ? 'Based on: Prime-number padlock' : 'Math problem: Integer factoring / ECDLP'}
              </span>
              <span className={isCracked ? 'font-bold text-rose-300' : 'text-amber-300'}>
                {isCracked ? (isSimple ? 'Broken!' : '0-bit security') : 'Expires at Q-Day'}
              </span>
            </div>
          </div>

          {/* RIGHT: Post-Quantum ML-KEM-768 Hybrid (FIPS 203) */}
          <div className="relative overflow-hidden rounded-2xl border border-emerald-400/45 bg-slate-950/80 p-6 shadow-[0_0_38px_rgba(52,211,153,0.14)] backdrop-blur-xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-300">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{isSimple ? `STILL SAFE IN ${year}!` : `QUANTUM-SAFE IN ${year}`}</span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-white">
                  {isSimple ? 'Quantum-Safe Shield (ML-KEM)' : 'ML-KEM-768 Hybrid'}
                </h2>
                <p className="text-xs text-slate-400">
                  {isSimple
                    ? 'A giant 1,000-dimension math maze even quantum computers get lost in'
                    : 'NIST FIPS 203 Module-Lattice Key Encapsulation Mechanism'}
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.25)]">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
            </div>

            {/* Lattice Ciphertext Display */}
            <div className="mt-6 rounded-xl border border-emerald-400/25 bg-[#04070d]/90 p-5">
              <div className="flex items-center justify-between font-mono text-[11px] text-emerald-300/80">
                <span>
                  {isSimple ? 'LOCKED INSIDE MATH MAZE' : 'SEALED LATTICE CIPHERTEXT (MOD 3329)'}
                </span>
                {!isSimple && <span>FIPS 203</span>}
              </div>

              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-all font-mono text-xs leading-relaxed text-emerald-200/90 sm:text-[13px]">
                {activeSecret?.mlKemCipherLattice ?? 'Waiting for capture…'}
              </pre>

              <p className="mt-3 text-xs leading-relaxed text-emerald-200/80">
                {isCracked
                  ? isSimple
                    ? `Even in ${year}, future quantum computers cannot find their way out of this noisy math maze—your secret stays locked!`
                    : `Even in ${year} with full Shor’s Algorithm compute running, noisy high-dimensional lattice vectors stay completely unreadable.`
                  : isSimple
                    ? 'Instead of simple prime numbers, it hides secrets inside a noisy geometric maze that stumps quantum computers too.'
                    : 'Secured by a high-dimensional Module-LWE lattice problem that offers no exponential shortcut for quantum computers.'}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
              <span>
                {isSimple ? 'Based on: 1,000-dimension math maze' : 'Math problem: Module-LWE (noisy lattice)'}
              </span>
              <span className="font-bold text-emerald-300">
                {isSimple ? 'Safe through 2045+' : 'NIST Level 3 · Resilient'}
              </span>
            </div>
          </div>
        </div>

        {/* Exhibition Booth Takeaway Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur-xl sm:grid-cols-3 sm:p-6">
          <div>
            <div className="font-mono text-xs font-semibold text-sky-300">
              01. Why Act Before 2036?
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {isSimple
                ? 'Hackers can steal locked messages today and save them on hard drives until quantum computers can open them.'
                : 'Long-lived secrets stolen today can sit on cheap hard drives until quantum machines break classical RSA locks.'}
            </p>
          </div>
          <div>
            <div className="font-mono text-xs font-semibold text-violet-300">
              02. {isSimple ? 'Two Locks Together' : 'Hybrid Deployment'}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {isSimple
                ? 'Modern apps wear both an old lock and a new quantum-safe shield together for double safety.'
                : 'Real browsers combine X25519 + ML-KEM-768 together so data stays safe against both classical and quantum attackers.'}
            </p>
          </div>
          <div>
            <div className="font-mono text-xs font-semibold text-emerald-300">
              03. {isSimple ? 'The New Lock Standards' : 'NIST Trio'}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {isSimple
                ? 'Scientists worldwide already agreed on 3 new quantum-safe locks—websites and apps are switching over now.'
                : 'FIPS 203 (key exchange), FIPS 204 (fast signatures), and FIPS 205 (hash-based backup) replace RSA and ECC globally.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
