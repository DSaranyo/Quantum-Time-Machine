export type ActId = 'act1' | 'act2' | 'act3';
export type AudienceMode = 'simple' | 'judge';
export type SimProtectionMode = 'rsa' | 'mlkem';

export type DataCategoryId =
  | 'defense'
  | 'medical'
  | 'banking'
  | 'school'
  | 'cookies'
  | 'otp';

export type UrgencyTier = 'P1' | 'P2' | 'P3';

export type NistStandard =
  | 'ML-KEM (FIPS 203)'
  | 'ML-DSA (FIPS 204)'
  | 'SLH-DSA (FIPS 205)'
  | 'AES-256 (Grover-safe)';

export interface StageCaption {
  index: number;
  start: number;
  end: number;
  label: string;
  title: string;
  caption: string;
  accent: 'cyan' | 'violet' | 'crimson' | 'emerald';
}

export interface DataAsset {
  id: DataCategoryId;
  title: string;
  shortLabel: string;
  shelfLifeLabel: string;
  shelfLifeYears: number; // Numeric years for Mosca's Rule calculation
  summary: string;
  simpleSummary: string;
  whyTemplate: (urgency: UrgencyTier, sum: number, z: number) => string;
  simpleWhyTemplate: (urgency: UrgencyTier) => string;
  nistPrimary: NistStandard;
  nistSecondary?: NistStandard;
  nistSimpleLabel: string;
  nistRole: string;
  simpleRole: string;
  threatVector: string;
  accentHex: string;
}

export interface RankedAsset extends DataAsset {
  rank: number;
  urgency: UrgencyTier;
  urgencyLabel: 'P1 MIGRATE NOW' | 'P2 PLAN SOON' | 'P3 SAFE FOR NOW';
  simpleUrgencyLabel: 'Urgent · Upgrade Now' | 'Plan Upgrade Soon' | 'Safe For Now';
  moscaSum: number; // X + Y
  margin: number; // (X + Y) - Z
}

export const ACT1_RSA_STAGES_JUDGE: StageCaption[] = [
  {
    index: 0,
    start: 0,
    end: 4,
    label: 'Stage 1 of 4',
    title: 'Encrypted Session Cookie Transfer',
    caption:
      'Your laptop sends a TLS 1.3 session cookie wrapped in classical RSA-2048 / X25519 key exchange. Today, it looks completely secure.',
    accent: 'cyan',
  },
  {
    index: 1,
    start: 4,
    end: 8,
    label: 'Stage 2 of 4',
    title: 'Harvest-Now, Decrypt-Later',
    caption:
      'An adversary intercepts the wire and siphons a silent copy into cold storage. They do not need to break it today—they only need to wait.',
    accent: 'violet',
  },
  {
    index: 2,
    start: 8,
    end: 12,
    label: 'Stage 3 of 4',
    title: 'Q-Day Attack · Shor’s Algorithm',
    caption:
      'When a cryptographically relevant quantum computer arrives, Shor’s Algorithm factors RSA keys and solves ECDLP—shattering the classical lock ring.',
    accent: 'crimson',
  },
  {
    index: 3,
    start: 12,
    end: 16,
    label: 'Stage 4 of 4',
    title: 'Cookie Exposed · Past Traffic Compromised',
    caption:
      'Every secret captured years earlier becomes readable plaintext. That is why Post-Quantum Cryptography must be deployed before Q-Day arrives.',
    accent: 'crimson',
  },
];

export const ACT1_RSA_STAGES_SIMPLE: StageCaption[] = [
  {
    index: 0,
    start: 0,
    end: 4,
    label: 'Step 1 of 4',
    title: 'Your Secret Travels Locked',
    caption:
      'Your laptop locks your login card with an old-style math padlock and sends it to the website. Today, nobody can peek inside.',
    accent: 'cyan',
  },
  {
    index: 1,
    start: 4,
    end: 8,
    label: 'Step 2 of 4',
    title: 'A Hacker Quietly Saves a Copy',
    caption:
      'A hacker copies the locked message and stores it in a vault. They cannot open it today—they are waiting for future computers.',
    accent: 'violet',
  },
  {
    index: 2,
    start: 8,
    end: 12,
    label: 'Step 3 of 4',
    title: 'Future Quantum Computer Breaks the Lock',
    caption:
      'A powerful quantum computer acts like a master key for old math padlocks—sending a shockwave that shatters the lock open.',
    accent: 'crimson',
  },
  {
    index: 3,
    start: 12,
    end: 16,
    label: 'Step 4 of 4',
    title: 'Old Secret Exposed!',
    caption:
      'Messages stolen years ago are suddenly readable. Now replay this simulation with our new Quantum-Safe Shield to see how we stop it.',
    accent: 'crimson',
  },
];

export const ACT1_MLKEM_STAGES_JUDGE: StageCaption[] = [
  {
    index: 0,
    start: 0,
    end: 4,
    label: 'Stage 1 of 4 · Protected',
    title: 'ML-KEM-768 Hybrid Key Exchange',
    caption:
      'The session cookie is encapsulated with NIST FIPS 203 (Module-LWE lattice math) paired with X25519 inside an emerald quantum-safe shield.',
    accent: 'emerald',
  },
  {
    index: 1,
    start: 4,
    end: 8,
    label: 'Stage 2 of 4 · Protected',
    title: 'Adversary Still Records Ciphertext',
    caption:
      'Harvesting cannot be stopped on public networks—the attacker still siphons a copy into cold storage, hoping Q-Day will unlock it.',
    accent: 'violet',
  },
  {
    index: 2,
    start: 8,
    end: 12,
    label: 'Stage 3 of 4 · Deflected',
    title: 'Shor’s Algorithm Fails Against Lattices',
    caption:
      'Shor’s wave strikes the shield and deflects harmlessly. No known quantum algorithm provides an exponential speedup on noisy Module-LWE lattices.',
    accent: 'emerald',
  },
  {
    index: 3,
    start: 12,
    end: 16,
    label: 'Stage 4 of 4 · Safe',
    title: 'Protected · Past Traffic Stays Unreadable',
    caption:
      'Even decades after Q-Day, the recorded copy remains mathematically sealed. Upgrading early defeats Harvest-Now, Decrypt-Later attacks.',
    accent: 'emerald',
  },
];

export const ACT1_MLKEM_STAGES_SIMPLE: StageCaption[] = [
  {
    index: 0,
    start: 0,
    end: 4,
    label: 'Step 1 of 4 · Protected',
    title: 'Locked Inside a Quantum-Safe Shield',
    caption:
      'Instead of an old padlock, your laptop wraps the login card in a new green math maze built to resist future quantum computers.',
    accent: 'emerald',
  },
  {
    index: 1,
    start: 4,
    end: 8,
    label: 'Step 2 of 4 · Protected',
    title: 'The Hacker Still Saves a Copy',
    caption:
      'Attackers can still record internet traffic—so a copy drops into their vault anyway. Watch what happens when they try to crack it.',
    accent: 'violet',
  },
  {
    index: 2,
    start: 8,
    end: 12,
    label: 'Step 3 of 4 · Blocked!',
    title: 'The Quantum Master Key Bounces Off',
    caption:
      'When the quantum attack wave hits the green shield, it deflects away in sparks! Even a super-fast quantum computer gets lost in this maze.',
    accent: 'emerald',
  },
  {
    index: 3,
    start: 12,
    end: 16,
    label: 'Step 4 of 4 · Safe Forever',
    title: 'Your Secret Stays Safe!',
    caption:
      'Even after future quantum computers arrive, the stolen copy stays locked tight. That is the power of Post-Quantum Cryptography.',
    accent: 'emerald',
  },
];

export function getAct1Stages(
  protectionMode: SimProtectionMode,
  audienceMode: AudienceMode
): StageCaption[] {
  if (protectionMode === 'mlkem') {
    return audienceMode === 'simple' ? ACT1_MLKEM_STAGES_SIMPLE : ACT1_MLKEM_STAGES_JUDGE;
  }
  return audienceMode === 'simple' ? ACT1_RSA_STAGES_SIMPLE : ACT1_RSA_STAGES_JUDGE;
}

export const ACT1_STAGES = ACT1_RSA_STAGES_JUDGE;

export const DATA_ASSETS: DataAsset[] = [
  {
    id: 'defense',
    title: 'Defense / State Secrets',
    shortLabel: 'Defense',
    shelfLifeLabel: '40+ yrs',
    shelfLifeYears: 40,
    summary: 'Classified treaties, satellite keys, and national infrastructure blueprints.',
    simpleSummary: 'Top-secret national plans that must stay hidden for decades.',
    whyTemplate: (urgency, sum, z) =>
      urgency === 'P1'
        ? `Must stay confidential for 40+ years—${sum - z} years past the Q-Day horizon. Adversaries are almost certainly harvesting encrypted defense traffic right now to decrypt later.`
        : `Even under an optimistic Q-Day timeline, 40-year secrecy demands stateless hash-based signatures and quantum-safe key exchange immediately.`,
    simpleWhyTemplate: () =>
      `These secrets must stay locked for 40+ years. Hackers can save them now and wait for future quantum computers—so they need new locks first!`,
    nistPrimary: 'SLH-DSA (FIPS 205)',
    nistSecondary: 'ML-KEM (FIPS 203)',
    nistSimpleLabel: 'Heavy-Duty Backup Stamp + Quantum-Safe Lock',
    nistRole: 'Ultra-conservative hash-based signatures for long-term firmware & root trust.',
    simpleRole: 'Ultra-safe digital signature for protecting critical systems for decades.',
    threatVector: 'Harvest-Now, Decrypt-Later (nation-state)',
    accentHex: '#f43f5e',
  },
  {
    id: 'medical',
    title: 'Medical & DNA Records',
    shortLabel: 'Medical & DNA',
    shelfLifeLabel: '25+ yrs',
    shelfLifeYears: 25,
    summary: 'Patient diagnoses, genomic sequencing, and lifelong biometric identities.',
    simpleSummary: 'Your health history and DNA—things you can never change like a password.',
    whyTemplate: () =>
      `You can reset a password, never your DNA. Because health and genomic records stay sensitive for decades, stolen RSA-encrypted backups remain valuable targets after Q-Day.`,
    simpleWhyTemplate: () =>
      `You can change a password, never your DNA! Because medical records matter your whole life, hackers stealing them today is a huge future risk.`,
    nistPrimary: 'ML-KEM (FIPS 203)',
    nistSecondary: 'ML-DSA (FIPS 204)',
    nistSimpleLabel: 'Quantum-Safe Lock + Verified Stamp',
    nistRole: 'Fast lattice-based key encapsulation to protect medical archives and transit.',
    simpleRole: 'Fast new math-maze lock to keep hospital files safe for life.',
    threatVector: 'Long-term archive harvesting',
    accentHex: '#a78bfa',
  },
  {
    id: 'banking',
    title: 'Banking & Financial Logs',
    shortLabel: 'Banking',
    shelfLifeLabel: '15+ yrs',
    shelfLifeYears: 15,
    summary: 'Wire authorizations, ledger backups, tax filings, and institutional contracts.',
    simpleSummary: 'Long-term money transfers, tax records, and signed bank agreements.',
    whyTemplate: (urgency, sum, z) =>
      urgency === 'P1'
        ? `Combined shelf-life and upgrade time (${sum} yrs) exceeds the ${z}-year horizon. Signed contracts and encrypted financial logs could be exposed or forged post-Q-Day.`
        : `Financial systems take years to re-certify across partner banks, so starting ML-DSA migration early prevents a last-minute rush.`,
    simpleWhyTemplate: (urgency) =>
      urgency === 'P1'
        ? `Banks need years to upgrade worldwide, and money records stay private for 15+ years. Starting the upgrade now prevents future fraud.`
        : `Financial networks take a long time to upgrade safely, so starting early keeps your savings safe later.`,
    nistPrimary: 'ML-DSA (FIPS 204)',
    nistSecondary: 'ML-KEM (FIPS 203)',
    nistSimpleLabel: 'Tamper-Proof Quantum Stamp',
    nistRole: 'Lattice-based digital signatures to keep wire authorizations tamper-proof.',
    simpleRole: 'New quantum-safe signature so nobody can forge a bank transfer.',
    threatVector: 'Harvesting + signature forgery',
    accentHex: '#38bdf8',
  },
  {
    id: 'school',
    title: 'School Portal & Grades',
    shortLabel: 'School Portal',
    shelfLifeLabel: '7 yrs',
    shelfLifeYears: 7,
    summary: 'Student transcripts, counselor notes, and campus login directories.',
    simpleSummary: 'Report cards, teacher notes, and student school accounts.',
    whyTemplate: (urgency, sum, z) =>
      urgency === 'P1'
        ? `With a slower migration window, ${sum} yrs exceeds the ${z}-year Q-Day horizon—putting transcripts stored today at risk before students finish college.`
        : urgency === 'P2'
          ? `Seven-year transcripts plus upgrade time (${sum} yrs) sit right on the edge of the ${z}-year horizon. Plan hybrid ML-KEM rollouts during the next scheduled server refresh.`
          : `Short enough to ride out an immediate crisis, yet worth scheduling into standard TLS library upgrades over the next cycle.`,
    simpleWhyTemplate: (urgency) =>
      urgency === 'P1'
        ? `If a school takes many years to upgrade, today's grades could be exposed before students finish college.`
        : urgency === 'P2'
          ? `Right on the edge! Schools should plan to turn on new quantum-safe locks during their next routine computer update.`
          : `Not the top emergency today, though easy to upgrade whenever websites update automatically.`,
    nistPrimary: 'ML-KEM (FIPS 203)',
    nistSimpleLabel: 'Quantum-Safe Website Lock',
    nistRole: 'Drop-in hybrid key exchange (X25519 + ML-KEM-768) for HTTPS student portals.',
    simpleRole: 'Simple browser upgrade that protects school websites automatically.',
    threatVector: 'Moderate-term TLS interception',
    accentHex: '#f59e0b',
  },
  {
    id: 'cookies',
    title: 'Session Cookies / Auth Tokens',
    shortLabel: 'Session Cookies',
    shelfLifeLabel: '~30 days',
    shelfLifeYears: 0.08,
    summary: 'Temporary browser login tokens and API bearer sessions.',
    simpleSummary: 'Temporary digital passes that keep you logged into websites.',
    whyTemplate: (urgency, sum, z) =>
      urgency === 'P1'
        ? `Although cookies expire quickly, a ${sum}-year system migration window extends past the ${z}-year horizon—meaning live forgery risks arise once Q-Day hits.`
        : `A stolen 30-day cookie expires long before a quantum computer can break it in 2036. Still, migrating TLS handshakes protects live login tokens when Q-Day eventually arrives.`,
    simpleWhyTemplate: (urgency) =>
      urgency === 'P1'
        ? `Even though a login pass expires in 30 days, upgrading a whole company takes many years—so do not wait until the last minute.`
        : `A 30-day login pass will already be expired years before quantum computers arrive, so it is lower urgency today.`,
    nistPrimary: 'ML-DSA (FIPS 204)',
    nistSecondary: 'ML-KEM (FIPS 203)',
    nistSimpleLabel: 'Quantum-Safe Login Stamp',
    nistRole: 'Quantum-safe JWT/token signing so attackers cannot forge active sessions post-Q-Day.',
    simpleRole: 'Stops hackers from making fake login passes in the future.',
    threatVector: 'Live session hijacking (post-Q-Day only)',
    accentHex: '#34d399',
  },
  {
    id: 'otp',
    title: 'Bank OTP / 2FA Codes',
    shortLabel: 'OTP / 2FA',
    shelfLifeLabel: '~5 min',
    shelfLifeYears: 0.00001,
    summary: 'Ephemeral 6-digit login codes generated for immediate verification.',
    simpleSummary: 'One-time 6-digit text codes that expire in 5 minutes.',
    whyTemplate: () =>
      `A 5-minute code is completely worthless hours later—let alone a decade from now. Symmetric AES-256 already resists Grover’s quantum speedup with 128-bit effective security.`,
    simpleWhyTemplate: () =>
      `A 5-minute code is totally useless by tomorrow—let alone 10 years from now! Its strong scrambling (AES-256) is already safe against quantum computers.`,
    nistPrimary: 'AES-256 (Grover-safe)',
    nistSimpleLabel: 'Already Quantum-Safe (Strong Scrambler)',
    nistRole: 'Doubling symmetric key length to 256 bits neutralizes Grover’s quadratic speedup.',
    simpleRole: 'Already tough enough to outlast future quantum computers.',
    threatVector: 'Negligible HNDL risk (expires in minutes)',
    accentHex: '#34d399',
  },
];

/**
 * Dynamically ranks selected assets using Mosca's Rule: X + Y > Z
 * - X: Data shelf-life (years secrecy is required)
 * - Y: Migration time (years to upgrade infrastructure)
 * - Z: Collapse time (years until Q-Day)
 */
export function rankAssetsByMosca(
  selectedIds: DataCategoryId[],
  migrationYears: number,
  collapseYears: number
): RankedAsset[] {
  const selected = DATA_ASSETS.filter((asset) => selectedIds.includes(asset.id));

  const scored = selected.map((asset) => {
    const moscaSum = Number((asset.shelfLifeYears + migrationYears).toFixed(2));
    const margin = Number((moscaSum - collapseYears).toFixed(2));

    let urgency: UrgencyTier;
    let urgencyLabel: RankedAsset['urgencyLabel'];
    let simpleUrgencyLabel: RankedAsset['simpleUrgencyLabel'];

    if (margin > 0) {
      urgency = 'P1';
      urgencyLabel = 'P1 MIGRATE NOW';
      simpleUrgencyLabel = 'Urgent · Upgrade Now';
    } else if (margin >= -3 && asset.shelfLifeYears >= 1) {
      urgency = 'P2';
      urgencyLabel = 'P2 PLAN SOON';
      simpleUrgencyLabel = 'Plan Upgrade Soon';
    } else {
      urgency = 'P3';
      urgencyLabel = 'P3 SAFE FOR NOW';
      simpleUrgencyLabel = 'Safe For Now';
    }

    return {
      ...asset,
      rank: 0,
      urgency,
      urgencyLabel,
      simpleUrgencyLabel,
      moscaSum,
      margin,
    };
  });

  scored.sort((a, b) => {
    if (b.margin !== a.margin) return b.margin - a.margin;
    return b.shelfLifeYears - a.shelfLifeYears;
  });

  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

export interface SecretPreset {
  id: string;
  label: string;
  value: string;
}

export const SECRET_PRESETS: SecretPreset[] = [
  {
    id: 'cookie',
    label: 'Session Cookie',
    value: 'session_id=ns_live_89f4a21c; role=admin; user=maya.chen',
  },
  {
    id: 'dna',
    label: 'DNA Report',
    value: 'PATIENT #4082 · BRCA1 negative · Blood type O- · Genome hash 7E19',
  },
  {
    id: 'wire',
    label: 'Bank Wire',
    value: 'TRANSFER $125,000 -> Vault #8841 · Auth: SKYLINE-9921',
  },
];

export const Q_DAY_YEAR = 2036;
export const SLIDER_MIN_YEAR = 2026;
export const SLIDER_MAX_YEAR = 2045;
export const IDLE_ATTRACT_MS = 45000;
