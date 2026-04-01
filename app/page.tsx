'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Gem, Lock, Shield, Sparkles, Triangle, RotateCcw } from 'lucide-react';

type CharacterId = 'birb' | 'pip' | 'toobins' | 'zen';
type Step = 1 | 2 | 3 | 4;

const CHARACTERS: {
  id: CharacterId;
  name: string;
  image: string;
  faceGradient: string;
  choiceGradient: string;
  glow: string;
}[] = [
  {
    id: 'birb',
    name: 'Birb',
    image: '/bird.png',
    faceGradient: 'linear-gradient(135deg, rgba(56,189,248,0.26), rgba(99,102,241,0.16))',
    choiceGradient: 'linear-gradient(135deg, rgba(56,189,248,0.24), rgba(99,102,241,0.12))',
    glow: '0 0 70px rgba(56,189,248,0.18)',
  },
  {
    id: 'pip',
    name: 'Pip',
    image: '/pip.png',
    faceGradient: 'linear-gradient(135deg, rgba(244,114,182,0.26), rgba(217,70,239,0.16))',
    choiceGradient: 'linear-gradient(135deg, rgba(244,114,182,0.24), rgba(217,70,239,0.12))',
    glow: '0 0 70px rgba(244,114,182,0.18)',
  },
  {
    id: 'toobins',
    name: 'Toobins',
    image: '/toobins.png',
    faceGradient: 'linear-gradient(135deg, rgba(196,181,253,0.24), rgba(129,140,248,0.14))',
    choiceGradient: 'linear-gradient(135deg, rgba(196,181,253,0.22), rgba(129,140,248,0.11))',
    glow: '0 0 70px rgba(196,181,253,0.18)',
  },
  {
    id: 'zen',
    name: 'Zen',
    image: '/zen.png',
    faceGradient: 'linear-gradient(135deg, rgba(248,113,113,0.26), rgba(249,115,22,0.16))',
    choiceGradient: 'linear-gradient(135deg, rgba(248,113,113,0.24), rgba(249,115,22,0.12))',
    glow: '0 0 70px rgba(248,113,113,0.18)',
  },
];

const TIER_CONFIG: Record<1 | 2 | 3, { hitChance: number; goldRate: number; label: string; rwaEligible: boolean }> = {
  1: { hitChance: 25, goldRate: 4.4, label: 'High Risk', rwaEligible: true },
  2: { hitChance: 50, goldRate: 2.05, label: 'Balanced', rwaEligible: false },
  3: { hitChance: 75, goldRate: 1.2, label: 'Safer', rwaEligible: false },
};

function getTimeMultiplier(day = 7, totalDays = 30) {
  const progress = Math.min(Math.max((day - 1) / (totalDays - 1), 0), 1);
  return 1.15 - 0.25 * progress;
}

function format(num: number, digits = 2) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(num);
}

function clamp(num: number, min: number, max: number) {
  return Math.min(Math.max(num, min), max);
}

function CharacterArt({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(e) => {
        const target = e.currentTarget;
        target.onerror = null;
        target.src = `https://placehold.co/320x320/111111/eeeeee?text=${encodeURIComponent(alt)}`;
      }}
    />
  );
}

function HoloPrism({
  selected,
  spinning,
  landed,
}: {
  selected: CharacterId[];
  spinning: boolean;
  landed: CharacterId | null;
}) {
  const landedFace = landed ? CHARACTERS.find((c) => c.id === landed) : null;
  const landedIndex = landed ? CHARACTERS.findIndex((c) => c.id === landed) : 0;
  const finalRotation = -landedIndex * 90;

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <motion.div
        className="stageGlow1"
        animate={spinning ? { scale: [1, 1.1, 1.02], opacity: [0.6, 0.95, 0.75] } : { scale: 1, opacity: 0.6 }}
        transition={spinning ? { duration: 2.05, ease: 'easeOut' } : { duration: 0.4 }}
      />
      <motion.div
        className="stageGlow2"
        animate={spinning ? { scale: [1, 1.18, 1], opacity: [0.45, 0.8, 0.5] } : { scale: 1, opacity: 0.45 }}
        transition={spinning ? { duration: 2.05, ease: 'easeOut' } : { duration: 0.4 }}
      />
      <div className="stageOverlay" />

      <AnimatePresence>
        {spinning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.65, 0.18, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.15, times: [0, 0.14, 0.52, 1] }}
            style={{
              pointerEvents: 'none',
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at center, rgba(255,255,255,0.22), transparent 24%)',
              zIndex: 2,
            }}
          />
        )}
      </AnimatePresence>

      <div className="prismWrap">
        <motion.div
          className="prism"
          animate={
            spinning
              ? {
                  rotateY: [0, 210, 305, finalRotation],
                  scale: [1, 1.045, 1.018, 1],
                  rotateX: [0, -5, -2, 0],
                }
              : landed
              ? { rotateY: finalRotation, scale: 1, rotateX: 0 }
              : { rotateY: [0, 360] }
          }
          transition={
            spinning
              ? { duration: 2.05, times: [0, 0.22, 0.62, 1], ease: [0.12, 0.82, 0.18, 1] }
              : landed
              ? { duration: 0.25 }
              : { duration: 18, ease: 'linear', repeat: Infinity }
          }
        >
          {CHARACTERS.map((face, index) => {
            const angle = index * 90;
            const isSelected = selected.includes(face.id);
            const isLanded = landed === face.id;
            return (
              <div
                key={face.id}
                className="face"
                style={{ transform: `rotateY(${angle}deg) translateZ(120px)` }}
              >
                <motion.div
                  className={`faceCard ${isSelected ? 'faceSelected' : ''} ${isLanded ? 'faceLanded' : ''}`}
                  animate={
                    isLanded && !spinning
                      ? { y: [-2, -14, -6], scale: [1, 1.045, 1.015] }
                      : isSelected
                      ? { y: [0, -4, 0] }
                      : { y: 0, scale: 1 }
                  }
                  transition={
                    isLanded && !spinning
                      ? { duration: 0.9, times: [0, 0.48, 1] }
                      : isSelected
                      ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.2 }
                  }
                  style={{ boxShadow: `${isSelected ? face.glow + ', ' : ''}${isLanded ? '0 0 90px rgba(255,255,255,0.22), ' : ''}0 16px 60px rgba(0,0,0,0.35)` }}
                >
                  <div style={{ position: 'absolute', inset: 0, background: face.faceGradient, zIndex: 0 }} />
                  <motion.div
                    className="faceShine"
                    animate={spinning ? { x: [-10, 30, 95, 150], opacity: [0.18, 0.42, 0.28, 0.08] } : { x: 0, opacity: 0.18 }}
                    transition={spinning ? { duration: 1.1, ease: 'easeOut' } : { duration: 0.3 }}
                  />
                  <div className="faceInner">
                    <div className="faceArtWrap">
                      <CharacterArt src={face.image} alt={face.name} />
                    </div>
                    <div className="faceName">{face.name}</div>
                  </div>
                  {isSelected && <div className="faceTag">Selected</div>}
                  {isLanded && !spinning && <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.9] }} transition={{ duration: 0.55, times: [0, 0.55, 1] }} className="faceRing" />}
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>

      <motion.div
        className="floorShadow"
        animate={spinning ? { scaleX: [1, 1.08, 1], opacity: [0.45, 0.6, 0.5] } : { scaleX: 1, opacity: 0.45 }}
        transition={spinning ? { duration: 2.05, ease: 'easeOut' } : { duration: 0.4 }}
      />

      <AnimatePresence>
        {landedFace && !spinning && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="resultBadge">
            Landed on <strong>{landedFace.name}</strong>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="tile">
      <div className="tileLabel">{label}</div>
      <div className="tileValue small">{value}</div>
    </div>
  );
}

export default function Page() {
  const [step, setStep] = useState<Step>(1);
  const [deposit, setDeposit] = useState('1000');
  const [selected, setSelected] = useState<CharacterId[]>(['birb']);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState<CharacterId | null>(null);
  const [won, setWon] = useState<boolean | null>(null);
  const [goldEarned, setGoldEarned] = useState(0);
  const [dayOfMonth, setDayOfMonth] = useState(7);
  const [monthDeposited, setMonthDeposited] = useState(18450);
  const [monthGold, setMonthGold] = useState(22411);
  const [rwaEntries, setRwaEntries] = useState(3);

  const depositNum = clamp(Number(deposit) || 0, 0, 1_000_000);
  const tier = TIER_CONFIG[selected.length as 1 | 2 | 3];
  const timeMultiplier = getTimeMultiplier(dayOfMonth, 30);
  const goldIfCorrect = depositNum * tier.goldRate * timeMultiplier;
  const progressPercent = ((step - 1) / 3) * 100;

  useEffect(() => {
    if (!spinning || !landed) return;
    const timer = setTimeout(() => {
      setSpinning(false);
      setStep(4);
      setMonthDeposited((prev) => prev + depositNum);
      setMonthGold((prev) => prev + goldEarned);
      if (won && selected.length === 1) setRwaEntries((prev) => prev + 1);
    }, 2100);
    return () => clearTimeout(timer);
  }, [spinning, landed, depositNum, goldEarned, won, selected.length]);

  const selectedNames = useMemo(() => selected.map((s) => CHARACTERS.find((c) => c.id === s)?.name).join(' + '), [selected]);

  function toggleCharacter(id: CharacterId) {
    setLanded(null);
    setWon(null);
    setGoldEarned(0);
    setSelected((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }

  function startPlay() {
    const landedId = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)].id;
    const hit = selected.includes(landedId);
    const earned = hit ? goldIfCorrect : 0;
    setLanded(landedId);
    setWon(hit);
    setGoldEarned(earned);
    setSpinning(true);
  }

  function resetRound() {
    setStep(1);
    setSpinning(false);
    setLanded(null);
    setWon(null);
    setGoldEarned(0);
  }

  return (
    <main className="page">
      <div className="grid">
        <header className="header">
          <div className="logoWrap">
            <div className="logoBox">
              <CharacterArt src="/logo.png" alt="birb" className="logo" />
            </div>
            <div className="badge">Cube Concept</div>
          </div>
          <div className="walletRow">
            <div className="pill">SOL: F8ow...Pepn</div>
            <button className="cta" style={{ width: 'auto', padding: '12px 16px' }}>Disconnect</button>
          </div>
        </header>

        <section className="layout">
          <div>
            <div className="eyebrow"><Sparkles size={14} /> Lossless Gold Prediction</div>
            <h1 className="headline">Predict the landing.<span>Keep your BIRB.</span></h1>
            <div className="copy">
              Deposit, pick 1–3 faces, and spin the holo prism. If the landing face matches one of your picks, you earn Gold. Your deposited BIRB is returned at month end.
            </div>
            <div className="note">
              Your images are wired to <strong>/public/bird.png</strong>, <strong>/public/pip.png</strong>, <strong>/public/toobins.png</strong>, <strong>/public/zen.png</strong>, and <strong>/public/logo.png</strong>.
            </div>

            <div className="stage">
              <HoloPrism selected={selected} spinning={spinning} landed={landed} />
            </div>

            <div className="stats">
              {[
                { label: 'Month Deposited', value: `${format(monthDeposited)} BIRB`, icon: Lock },
                { label: 'Month Gold', value: `${format(monthGold)} Gold`, icon: Gem },
                { label: 'Time Multiplier', value: `${timeMultiplier.toFixed(2)}x`, icon: Triangle },
                { label: 'RWA Entries', value: `${rwaEntries}`, icon: Shield },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="stat">
                    <Icon size={18} style={{ opacity: 0.8 }} />
                    <div className="statLabel" style={{ marginTop: 10 }}>{item.label}</div>
                    <div className="statValue">{item.value}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <div className="panelInner">
              <div className="panelHeader">
                <div>
                  <div className="panelKicker">Entry Flow</div>
                  <div className="panelTitle">Simple. Guided. Fast.</div>
                </div>
                <div style={{ color: 'rgba(255,255,255,0.5)' }}>Step {step} / 4</div>
              </div>

              <div className="progressTrack"><div className="progressFill" style={{ width: `${progressPercent}%` }} /></div>

              {step === 1 && (
                <div>
                  <div className="card">
                    <div className="sectionTitle">1. Deposit BIRB</div>
                    <div className="sectionCopy">Your BIRB is not at risk in this concept. Deposit determines how much Gold you can earn if your pick hits.</div>
                    <div className="inputWrap">
                      <input
                        className="input"
                        value={deposit}
                        onChange={(e) => setDeposit(e.target.value.replace(/[^\d]/g, ''))}
                        placeholder="1000"
                      />
                      <div className="inputUnit">BIRB</div>
                    </div>
                    <div className="quickRow">
                      {[250, 500, 1000, 2500].map((amt) => (
                        <button key={amt} className="quickBtn" onClick={() => setDeposit(String(amt))}>{format(amt)}</button>
                      ))}
                    </div>
                  </div>
                  <div className="banner">Principal returned at month end. You are risking conversion efficiency, not your deposited BIRB.</div>
                  <div style={{ marginTop: 14 }}>
                    <button className="cta" disabled={depositNum <= 0} onClick={() => setStep(2)}>
                      Continue to Picks <ChevronRight size={16} style={{ verticalAlign: 'middle', marginLeft: 8 }} />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <div className="card">
                    <div className="sectionTitle">2. Choose 1–3 Characters</div>
                    <div className="sectionCopy">Fewer picks means lower odds but stronger Gold conversion. Only single-pick wins can qualify for the rare RWA bonus.</div>
                  </div>
                  <div className="choices">
                    {CHARACTERS.map((character) => {
                      const active = selected.includes(character.id);
                      return (
                        <button
                          key={character.id}
                          className="choice"
                          onClick={() => toggleCharacter(character.id)}
                          style={{ background: active ? character.choiceGradient : 'rgba(255,255,255,0.05)', borderColor: active ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.12)' }}
                        >
                          <div className="choiceTopGlow" />
                          <div className="choiceInner">
                            <div className="choiceArt"><CharacterArt src={character.image} alt={character.name} /></div>
                            <div>
                              <div className="choiceName">{character.name}</div>
                              <div className="choiceMeta">{active ? 'Selected' : 'Tap to select'}</div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="metrics" style={{ marginTop: 14 }}>
                    <MetricTile label="Hit Chance" value={`${tier.hitChance}%`} />
                    <MetricTile label="Gold Rate" value={`${tier.goldRate.toFixed(2)}x`} />
                    <MetricTile label="RWA Bonus" value={tier.rwaEligible ? 'Yes' : 'No'} />
                  </div>
                  <div className="btnRow" style={{ marginTop: 14 }}>
                    <button className="secondary" onClick={() => setStep(1)}>Back</button>
                    <button className="cta" onClick={() => setStep(3)}>Review Entry</button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="card">
                    <div className="sectionTitle">3. Review</div>
                    <div className="sectionCopy">Earlier entries get a stronger multiplier, but late-month plays still remain viable.</div>
                    <div className="reviewGrid" style={{ marginTop: 14 }}>
                      <MetricTile label="Deposit" value={`${format(depositNum)} BIRB`} />
                      <MetricTile label="Selected Faces" value={selectedNames} />
                      <MetricTile label="Risk Profile" value={tier.label} />
                      <MetricTile label="Gold if Correct" value={`${format(goldIfCorrect)} Gold`} />
                    </div>
                    <div className="metrics" style={{ marginTop: 14 }}>
                      <MetricTile label="Hit Chance" value={`${tier.hitChance}%`} />
                      <MetricTile label="Time Multiplier" value={`${timeMultiplier.toFixed(2)}x`} />
                      <MetricTile label="Month Day" value={`Day ${dayOfMonth}`} />
                    </div>
                  </div>
                  <div className="card">
                    <div className="rangeRow"><span>Time-weighted bonus preview</span><span>Day {dayOfMonth}</span></div>
                    <input className="range" type="range" min={1} max={30} value={dayOfMonth} onChange={(e) => setDayOfMonth(Number(e.target.value))} />
                  </div>
                  <div className="btnRow">
                    <button className="secondary" onClick={() => setStep(2)}>Back</button>
                    <button className="cta" onClick={startPlay}>Spin the Prism</button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <div className={`card ${won ? 'outcomeWin' : ''}`}>
                    <div className="sectionTitle">4. Result</div>
                    <div className="sectionCopy">This is a front-end concept state only. There is no backend, wallet, or claim logic wired yet.</div>
                    <div style={{ fontSize: 36, fontWeight: 900, letterSpacing: '-0.04em', marginTop: 12 }}>
                      {won ? 'Hit. Gold earned.' : 'Miss. No Gold this round.'}
                    </div>
                    <div className="sectionCopy">
                      {won
                        ? `The prism landed on ${CHARACTERS.find((c) => c.id === landed)?.name}. Your pick matched, so this entry earns Gold.`
                        : `The prism landed on ${CHARACTERS.find((c) => c.id === landed)?.name}. Your deposited BIRB is still returned at month end.`}
                    </div>
                    <div className="resultGrid" style={{ marginTop: 14 }}>
                      <MetricTile label="Gold Earned" value={format(goldEarned)} />
                      <MetricTile label="Selected" value={`${selected.length} Face${selected.length > 1 ? 's' : ''}`} />
                      <MetricTile label="RWA Eligible" value={selected.length === 1 && won ? 'Yes' : 'No'} />
                    </div>
                  </div>
                  <div className="btnRow">
                    <button className="secondary" onClick={resetRound}><RotateCcw size={16} style={{ verticalAlign: 'middle', marginRight: 8 }} />New Entry</button>
                    <button className="cta" onClick={() => setStep(1)}>Play Again</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
