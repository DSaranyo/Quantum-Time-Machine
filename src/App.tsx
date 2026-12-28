/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Act1Simulation } from './components/Act1Simulation';
import { Act2PriorityRanker } from './components/Act2PriorityRanker';
import { Act3TimeMachine } from './components/Act3TimeMachine';
import {
  type ActId,
  type AudienceMode,
  IDLE_ATTRACT_MS,
} from './data/pqcData';

const NAV_ITEMS: { id: ActId; label: string }[] = [
  { id: 'act1', label: '3D Simulation' },
  { id: 'act2', label: 'Priority Ranker' },
  { id: 'act3', label: 'Time-Machine' },
];

export default function App() {
  const [activeAct, setActiveAct] = useState<ActId>('act1');
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('simple');
  const [attractModeEnabled, setAttractModeEnabled] = useState(true);
  const [isAttractActive, setIsAttractActive] = useState(false);
  const [attractTrigger, setAttractTrigger] = useState(0);

  const idleTimerRef = useRef<number | null>(null);
  const attractEnabledRef = useRef(true);
  const activeActRef = useRef<ActId>('act1');

  attractEnabledRef.current = attractModeEnabled;
  activeActRef.current = activeAct;

  // Global 45-second idle Attract Mode loop for exhibition booth projectors
  useEffect(() => {
    const clearTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };

    const scheduleIdle = () => {
      clearTimer();
      if (!attractEnabledRef.current) return;
      idleTimerRef.current = window.setTimeout(() => {
        if (!attractEnabledRef.current) return;
        setIsAttractActive(true);
        if (activeActRef.current !== 'act1') {
          setActiveAct('act1');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        setAttractTrigger((n) => n + 1);
      }, IDLE_ATTRACT_MS);
    };

    const handleUserActivity = (e: Event) => {
      // Ignore tiny incidental pointer moves unless user clicks/drags/keys
      if (e.type !== 'pointermove') {
        setIsAttractActive(false);
      }
      scheduleIdle();
    };

    scheduleIdle();

    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'pointermove',
      'keydown',
      'wheel',
      'touchstart',
    ];
    events.forEach((evt) => window.addEventListener(evt, handleUserActivity, { passive: true }));

    return () => {
      clearTimer();
      events.forEach((evt) => window.removeEventListener(evt, handleUserActivity));
    };
  }, [attractModeEnabled]);

  const navigate = (act: ActId) => {
    setIsAttractActive(false);
    setActiveAct(act);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleAttractMode = () => {
    setAttractModeEnabled((prev) => {
      const next = !prev;
      if (!next) setIsAttractActive(false);
      return next;
    });
  };

  const primaryAction =
    activeAct === 'act1'
      ? { label: 'Enter Lab', target: 'act2' as ActId }
      : activeAct === 'act2'
        ? { label: 'Time-Machine', target: 'act3' as ActId }
        : { label: 'Replay 3D', target: 'act1' as ActId };

  return (
    <div className="min-h-dvh bg-[#04070d] text-slate-100">
      {/* Strict 1-row, 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#04070d]/95">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => navigate('act1')}
            className="cursor-pointer font-display text-lg font-bold tracking-tight text-white transition hover:text-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
          >
            Nightshade Labs
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Exhibition Acts"
            className="flex items-center gap-4 overflow-x-auto text-xs font-medium sm:gap-7 sm:text-sm"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeAct === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`cursor-pointer border-b-2 py-1 transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 ${
                    isActive
                      ? 'border-sky-400 font-semibold text-white'
                      : 'border-transparent text-slate-400 hover:border-white/30 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="hidden shrink-0 sm:flex">
            <button
              type="button"
              onClick={() => navigate(primaryAction.target)}
              className="cursor-pointer rounded-lg bg-sky-400 px-4 py-2 font-display text-xs font-bold tracking-wide text-slate-950 transition hover:bg-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              {primaryAction.label}
            </button>
          </div>
        </div>
      </header>

      {/* Main Seamless 3-Act Stage */}
      <main>
        {activeAct === 'act1' && (
          <Act1Simulation
            audienceMode={audienceMode}
            onChangeAudienceMode={setAudienceMode}
            attractModeEnabled={attractModeEnabled}
            onToggleAttractMode={handleToggleAttractMode}
            isAttractActive={isAttractActive}
            attractTrigger={attractTrigger}
            onEnterLab={() => navigate('act2')}
          />
        )}
        {activeAct === 'act2' && (
          <Act2PriorityRanker
            audienceMode={audienceMode}
            onChangeAudienceMode={setAudienceMode}
            onNextAct={() => navigate('act3')}
          />
        )}
        {activeAct === 'act3' && (
          <Act3TimeMachine
            audienceMode={audienceMode}
            onChangeAudienceMode={setAudienceMode}
            onReplay3D={() => navigate('act1')}
          />
        )}
      </main>
    </div>
  );
}
