/**
 * Dual-Contrast Procedural Web Audio Synthesizer
 * - Ethereal starry chimes (elegant mode)
 * - Hilarious record-scratch + boing plot twist
 * - Authentic hollow wooden fish "DONG!" knock
 * - Runaway red-packet cartoon boing & reveal fanfare
 * - 132 BPM cyber-disco frenzy beat loop
 */

export function createSoundEngine() {
  let ctx = null;
  let enabled = false;
  let frenzyTimer = null;
  let beatStep = 0;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  /**
   * Ethereal starry wind chime for elegant mode.
   */
  function playChime(freq = 880, delay = 0, vol = 0.08) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;

    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const osc2 = ac.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    const g2 = ac.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(vol * 0.2, now + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    osc.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(ac.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.95);
    osc2.stop(now + 0.4);
  }

  /**
   * Dramatic plot-twist SFX: quick vinyl pitch-drop + comic boing + bright synth power burst!
   */
  function playPlotTwist() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    // 1. Record scratch / pitch drop (0 -> 0.22s)
    const scratch = ac.createOscillator();
    scratch.type = 'sawtooth';
    scratch.frequency.setValueAtTime(740, now);
    scratch.frequency.exponentialRampToValueAtTime(110, now + 0.20);

    const sGain = ac.createGain();
    sGain.gain.setValueAtTime(0.14, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    const sFilter = ac.createBiquadFilter();
    sFilter.type = 'bandpass';
    sFilter.frequency.setValueAtTime(1100, now);
    scratch.connect(sFilter);
    sFilter.connect(sGain);
    sGain.connect(ac.destination);
    scratch.start(now);
    scratch.stop(now + 0.24);

    // 2. Comic spring boing (0.20 -> 0.55s)
    const boing = ac.createOscillator();
    boing.type = 'triangle';
    boing.frequency.setValueAtTime(175, now + 0.20);
    boing.frequency.exponentialRampToValueAtTime(620, now + 0.38);
    boing.frequency.exponentialRampToValueAtTime(360, now + 0.54);

    const bGain = ac.createGain();
    bGain.gain.setValueAtTime(0.001, now + 0.20);
    bGain.gain.linearRampToValueAtTime(0.18, now + 0.23);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    boing.connect(bGain);
    bGain.connect(ac.destination);
    boing.start(now + 0.20);
    boing.stop(now + 0.58);

    // 3. Celebratory neon synth triad pop
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playChime(f, 0.32 + idx * 0.055, 0.09);
    });
  }

  /**
   * Authentic hollow resonant Electronic Wooden Fish ("咚!")
   */
  function playWoodenFish(isBig = false) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    const baseFreq = isBig ? 340 : (415 + (Math.random() - 0.5) * 32);

    // Hollow wooden body tone with slight downward pitch bend
    const body = ac.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(baseFreq * 1.18, now);
    body.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.032);
    body.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.22);

    const bodyGain = ac.createGain();
    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime(isBig ? 0.26 : 0.20, now + 0.004);
    bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + (isBig ? 0.34 : 0.22));

    // Crisp wooden mallet click transient
    const click = ac.createOscillator();
    click.type = 'triangle';
    click.frequency.setValueAtTime(baseFreq * 3.1, now);
    click.frequency.exponentialRampToValueAtTime(baseFreq * 1.6, now + 0.025);

    const clickGain = ac.createGain();
    clickGain.gain.setValueAtTime(0.14, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(baseFreq * 1.6, now);
    filter.Q.setValueAtTime(2.6, now);

    body.connect(bodyGain);
    click.connect(clickGain);
    bodyGain.connect(filter);
    clickGain.connect(filter);
    filter.connect(ac.destination);
    // Dry body mix for rich low wood punch
    bodyGain.connect(ac.destination);

    body.start(now);
    click.start(now);
    body.stop(now + 0.38);
    click.stop(now + 0.045);

    // Big topper hit adds a holy golden bell shimmer!
    if (isBig) {
      playChime(1046.5, 0.02, 0.075);
      playChime(1318.5, 0.06, 0.065);
    }
  }

  /**
   * Cheeky cartoon spring sound when the fake ¥888 red packet dodges away!
   */
  function playDodgeBoing() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.24);

    const g = ac.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  /**
   * Playful comedy reveal jingle when the friend finally catches the fake red packet!
   */
  function playRedPacketReveal() {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 698.46, 587.33];
    notes.forEach((f, idx) => {
      playChime(f, idx * 0.09, 0.095);
    });
  }

  /**
   * 132 BPM Cyber-Disco Frenzy Beat Loop
   */
  function triggerFrenzyTick() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    const step = beatStep % 8;
    beatStep++;

    // Four-on-the-floor punchy kick on even steps
    if (step % 2 === 0) {
      const kick = ac.createOscillator();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(145, now);
      kick.frequency.exponentialRampToValueAtTime(42, now + 0.11);

      const kg = ac.createGain();
      kg.gain.setValueAtTime(0.22, now);
      kg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      kick.connect(kg);
      kg.connect(ac.destination);
      kick.start(now);
      kick.stop(now + 0.16);
    }

    // Funky offbeat cyber bassline
    const bassPattern = [110, 110, 146.83, 130.81, 164.81, 130.81, 196.0, 146.83];
    const bassFreq = bassPattern[step];
    const bass = ac.createOscillator();
    bass.type = 'sawtooth';
    bass.frequency.setValueAtTime(bassFreq, now);

    const bf = ac.createBiquadFilter();
    bf.type = 'lowpass';
    bf.frequency.setValueAtTime(step % 2 === 1 ? 1100 : 520, now);

    const bg = ac.createGain();
    bg.gain.setValueAtTime(0.065, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    bass.connect(bf);
    bf.connect(bg);
    bg.connect(ac.destination);
    bass.start(now);
    bass.stop(now + 0.18);

    // High synth sparkle arpeggio on offbeats
    if (step % 2 === 1) {
      const lead = [523.25, 659.25, 783.99, 1046.5][(step >> 1) % 4];
      playChime(lead, 0, 0.045);
    }
  }

  function startFrenzyBeat() {
    stopFrenzyBeat();
    beatStep = 0;
    if (enabled) triggerFrenzyTick();
    // 132 BPM eighth-note grid ≈ 227 ms
    frenzyTimer = setInterval(triggerFrenzyTick, 227);
  }

  function stopFrenzyBeat() {
    if (frenzyTimer) {
      clearInterval(frenzyTimer);
      frenzyTimer = null;
    }
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    if (enabled) {
      ensureContext();
    } else {
      stopFrenzyBeat();
    }
    return enabled;
  }

  function toggle() {
    const next = setEnabled(!enabled);
    if (next) {
      playChime(659.25, 0, 0.07);
      playChime(987.77, 0.06, 0.07);
    }
    return next;
  }

  /**
   * Shimmering ascending harp / celesta arpeggio for the elegant aurora wave tap.
   */
  function playAuroraHarp() {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((f, i) => {
      playChime(f, i * 0.065, 0.065);
    });
  }

  return {
    isEnabled: () => enabled,
    setEnabled,
    toggle,
    playChime,
    playAuroraHarp,
    playPlotTwist,
    playWoodenFish,
    playDodgeBoing,
    playRedPacketReveal,
    startFrenzyBeat,
    stopFrenzyBeat
  };
}
