/**
 * Deterministic client-side cryptographic display generators for the
 * simulated "Hacker Hard Drive" vault cards in Act 3.
 * Uses Web Crypto SHA-256 when available with a pure-JS fallback so it
 * works consistently on every browser.
 */

export interface CapturedSecret {
  id: string;
  plaintext: string;
  capturedAt: string;
  rsaCipherHex: string;
  rsaKeyFingerprint: string;
  mlKemCipherLattice: string;
  mlKemSharedDigest: string;
}

function fnvMix(input: string, seed: number): string {
  let h = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export async function sha256Hex(message: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic 64-hex string
  return [
    fnvMix(message, 0x811c9dc5),
    fnvMix(message, 0x1b873593),
    fnvMix(message, 0xcc9e2d51),
    fnvMix(message, 0x85ebca6b),
    fnvMix(message, 0xc2b2ae35),
    fnvMix(message, 0x27d4eb2f),
    fnvMix(message, 0x165667b1),
    fnvMix(message, 0x9e3779b9),
  ].join('');
}

export async function buildCapturedSecret(plaintext: string): Promise<CapturedSecret> {
  const clean = plaintext.trim();
  const digestA = await sha256Hex(`RSA-2048::${clean}`);
  const digestB = await sha256Hex(`X25519::${clean}`);
  const digestC = await sha256Hex(`ML-KEM-768::${clean}`);
  const digestD = await sha256Hex(`LATTICE-FIPS203::${clean}`);

  const fullRsa = (digestA + digestB + digestA.slice(0, 32)).toUpperCase();
  const rsaCipherHex = fullRsa.match(/.{1,4}/g)?.join(' ') ?? fullRsa;
  const rsaKeyFingerprint = `${digestA.slice(0, 4)}:${digestB.slice(4, 8)}:${digestA.slice(12, 16)}:${digestB.slice(20, 24)}`.toUpperCase();

  // Generate realistic-looking Module-LWE polynomial vector representation (mod q = 3329)
  const coeffs: number[] = [];
  for (let i = 0; i < 24; i++) {
    const chunk = parseInt(digestC.slice((i * 2) % 60, ((i * 2) % 60) + 4), 16);
    coeffs.push(chunk % 3329);
  }
  const mlKemCipherLattice =
    `u₁=[${coeffs.slice(0, 6).join(', ')}, …] mod 3329\n` +
    `u₂=[${coeffs.slice(6, 12).join(', ')}, …] mod 3329\n` +
    `v =[${coeffs.slice(12, 18).join(', ')}, …] + e₂\n` +
    `ct=0x${digestD.slice(0, 24).toUpperCase()}… (1,088 bytes)`;

  const now = new Date();
  const capturedAt = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return {
    id: `${Date.now()}-${digestA.slice(0, 6)}`,
    plaintext: clean,
    capturedAt,
    rsaCipherHex,
    rsaKeyFingerprint,
    mlKemCipherLattice,
    mlKemSharedDigest: digestD.slice(0, 32).toUpperCase(),
  };
}

/**
 * Generates subtly shimmering hex noise for pre-Q-Day ciphertext animation.
 */
export function scrambleHexLine(baseHex: string, tick: number): string {
  const chars = '0123456789ABCDEF';
  const tokens = baseHex.split(' ');
  return tokens
    .map((tok, i) => {
      if ((i + tick) % 7 === 0) {
        const idx = (i * 13 + tick * 5) % 16;
        return tok.slice(0, 3) + chars[idx];
      }
      return tok;
    })
    .join(' ');
}

/**
 * Subtle procedural Web Audio cues for Q-Day shatter and encryption capture.
 * Fails silently if audio context is blocked.
 */
export function playSynthCue(type: 'capture' | 'shatter' | 'safe'): void {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (type === 'capture') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.14);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'shatter') {
      // Dramatic low impact + crystalline break burst
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.42);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);

      const bufferSize = Math.floor(ctx.sampleRate * 0.25);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.08, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    } else if (type === 'safe') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.16);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 650);
  } catch {
    // Ignore audio restrictions silently
  }
}
