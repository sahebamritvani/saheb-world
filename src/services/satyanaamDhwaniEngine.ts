/**
 * Saheb World — Pure "Satyanaam" Dhwani Synthesizer Engine (100% Offline Web Audio API)
 *
 * Strictly pure Sant Mat resonance:
 *  1. Warm Tanpura Drone (Sa–Pa–Sa) tuned to 432 Hz / 528 Hz (zero low-frequency Om rumble)
 *  2. Soft Bansuri (Bamboo Flute) Alaap with gentle sine-triangle melodic swells
 *  3. "सत्यनाम" (Satyanaam) Harmonic Resonance: 4-syllable vocal-formant swell (स-त्य-ना-म)
 *     synchronized with a 4-4-6-2 meditative breathing rhythm
 *  4. Optional Soft Meditative Voice Guide ("सत्यनाम... सत्यनाम...", rate: 0.68, pitch: 0.88)
 *  5. Pure 528 Hz Cycle Bell Chime upon completing 108 Sumiran beads
 */

import { Language } from '../types';

export type DhwaniTuningHz = 432 | 528;

export interface DhwaniMixerLevels {
  resonance: number; // सत्यनाम गूंज (0..100)
  tanpura: number;   // दिव्य तानपुरा (0..100)
  bansuri: number;   // शांत बांसुरी (0..100)
}

export const DEFAULT_DHWANI_MIX: DhwaniMixerLevels = {
  resonance: 82,
  tanpura: 76,
  bansuri: 64,
};

export const DHWANI_STATE_EVENT = 'sahebworld:dhwani-state-changed';

export type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'rest';

export interface BreathCycleSnapshot {
  phase: BreathPhase;
  phaseProgress: number; // 0..1
  cycleProgress: number; // 0..1
  secondInCycle: number; // 0..16
  scale: number;         // visual aura scale
}

const CYCLE_TOTAL_SEC = 16; // 4s Inhale + 4s Hold + 6s Exhale + 2s Rest

export function computeBreathCycle(elapsedSeconds: number): BreathCycleSnapshot {
  const s = ((elapsedSeconds % CYCLE_TOTAL_SEC) + CYCLE_TOTAL_SEC) % CYCLE_TOTAL_SEC;
  if (s < 4) {
    const p = s / 4;
    return {
      phase: 'inhale',
      phaseProgress: p,
      cycleProgress: s / CYCLE_TOTAL_SEC,
      secondInCycle: s,
      scale: 0.92 + 0.24 * Math.sin((p * Math.PI) / 2),
    };
  }
  if (s < 8) {
    const p = (s - 4) / 4;
    return {
      phase: 'hold',
      phaseProgress: p,
      cycleProgress: s / CYCLE_TOTAL_SEC,
      secondInCycle: s,
      scale: 1.16 + 0.025 * Math.sin(p * Math.PI * 2),
    };
  }
  if (s < 14) {
    const p = (s - 8) / 6;
    return {
      phase: 'exhale',
      phaseProgress: p,
      cycleProgress: s / CYCLE_TOTAL_SEC,
      secondInCycle: s,
      scale: 1.16 - 0.24 * (0.5 - 0.5 * Math.cos(p * Math.PI)),
    };
  }
  const p = (s - 14) / 2;
  return {
    phase: 'rest',
    phaseProgress: p,
    cycleProgress: s / CYCLE_TOTAL_SEC,
    secondInCycle: s,
    scale: 0.92,
  };
}

class SatyanaamDhwaniEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private masterGain: GainNode | null = null;
  private masterVolume = 0.65;
  private tuningHz: DhwaniTuningHz = 528;
  private language: Language = 'hi';
  private voiceGuideEnabled = false;
  private mixer: DhwaniMixerLevels = { ...DEFAULT_DHWANI_MIX };
  private isMuted = false;

  // Channel gain nodes
  private resonanceBus: GainNode | null = null;
  private tanpuraBus: GainNode | null = null;
  private bansuriBus: GainNode | null = null;

  // Timers & active continuous nodes
  private tanpuraInterval: number | null = null;
  private bansuriInterval: number | null = null;
  private resonanceInterval: number | null = null;
  private voiceTimer: number | null = null;
  private fadeTimer: number | null = null;
  private voiceToken = 0;
  private persistentNodes: { stop: () => void; disconnect: () => void }[] = [];

  private externalStopPeer?: () => void;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedTuning = localStorage.getItem('saheb_dhwani_tuning');
        if (savedTuning === '432' || savedTuning === '528') {
          this.tuningHz = parseInt(savedTuning, 10) as DhwaniTuningHz;
        }
        const savedMix = localStorage.getItem('saheb_dhwani_mixer');
        if (savedMix) {
          this.mixer = { ...DEFAULT_DHWANI_MIX, ...JSON.parse(savedMix) };
        }
        const savedVoice = localStorage.getItem('saheb_dhwani_voice_guide');
        if (savedVoice !== null) {
          this.voiceGuideEnabled = savedVoice === 'true';
        }
        const savedVol = localStorage.getItem('saheb_dhwani_volume');
        if (savedVol) {
          const parsed = parseFloat(savedVol);
          if (!Number.isNaN(parsed)) {
            this.masterVolume = Math.max(0.05, Math.min(1, parsed));
          }
        }
        this.isMuted = localStorage.getItem('sahebworld_is_muted') === 'true';
      } catch {}
      window.addEventListener('sahebworld_mute_changed', (e: Event) => {
        const detail = (e as CustomEvent<boolean>).detail;
        this.isMuted = Boolean(detail);
        this.applyMasterGain();
      });
    }
  }

  public registerPeerStop(stopFn: () => void) {
    this.externalStopPeer = stopFn;
  }

  private emitState() {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(
      new CustomEvent(DHWANI_STATE_EVENT, {
        detail: {
          isPlaying: this.isPlaying,
          tuningHz: this.tuningHz,
          voiceGuideEnabled: this.voiceGuideEnabled,
          mixer: { ...this.mixer },
          volume: this.masterVolume,
        },
      })
    );
    window.dispatchEvent(
      new CustomEvent('sahebworld:dhun-state-changed', {
        detail: {
          isPlaying: this.isPlaying,
          dhwaniActive: this.isPlaying,
          tuningFreq: this.tuningHz,
        },
      })
    );
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private applyMasterGain() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.isMuted ? 0 : this.masterVolume;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  private applyMixerGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.resonanceBus) {
      this.resonanceBus.gain.setTargetAtTime(this.mixer.resonance / 100, now, 0.06);
    }
    if (this.tanpuraBus) {
      this.tanpuraBus.gain.setTargetAtTime(this.mixer.tanpura / 100, now, 0.06);
    }
    if (this.bansuriBus) {
      this.bansuriBus.gain.setTargetAtTime(this.mixer.bansuri / 100, now, 0.06);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getTuningHz(): DhwaniTuningHz {
    return this.tuningHz;
  }

  public setTuningHz(hz: DhwaniTuningHz) {
    if (this.tuningHz === hz) return;
    this.tuningHz = hz;
    try {
      localStorage.setItem('saheb_dhwani_tuning', String(hz));
    } catch {}
    if (this.isPlaying) {
      this.stop(true);
      window.setTimeout(() => this.start(), 90);
    } else {
      this.emitState();
    }
  }

  public getMixerLevels(): DhwaniMixerLevels {
    return { ...this.mixer };
  }

  public setChannelLevel(channel: keyof DhwaniMixerLevels, value: number) {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    this.mixer = { ...this.mixer, [channel]: clamped };
    try {
      localStorage.setItem('saheb_dhwani_mixer', JSON.stringify(this.mixer));
    } catch {}
    this.applyMixerGains();
    this.emitState();
  }

  public getVolume(): number {
    return this.masterVolume;
  }

  public setVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    try {
      localStorage.setItem('saheb_dhwani_volume', String(this.masterVolume));
    } catch {}
    this.applyMasterGain();
    this.emitState();
  }

  public setLanguage(lang: Language) {
    this.language = lang;
  }

  public getVoiceGuideEnabled(): boolean {
    return this.voiceGuideEnabled;
  }

  public setVoiceGuideEnabled(enabled: boolean) {
    this.voiceGuideEnabled = enabled;
    try {
      localStorage.setItem('saheb_dhwani_voice_guide', String(enabled));
    } catch {}
    if (!enabled) {
      this.voiceToken++;
      if (this.voiceTimer !== null) {
        clearTimeout(this.voiceTimer);
        this.voiceTimer = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
    } else if (this.isPlaying) {
      this.scheduleVoiceGuideLoop();
    }
    this.emitState();
  }

  public start(lang?: Language) {
    if (lang) this.language = lang;
    // Pause peer player so two soundscapes never overlap
    try {
      this.externalStopPeer?.();
    } catch {}

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.isPlaying) return;

    if (this.fadeTimer !== null) {
      clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.clearTimers();
    this.cleanupPersistentNodes();

    this.isPlaying = true;
    const now = ctx.currentTime;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(
      this.isMuted ? 0 : this.masterVolume,
      now + 1.4
    );
    this.masterGain.connect(ctx.destination);

    // Highpass safety at 195Hz: preserves warm 216/264Hz lower Sa overtones while removing any low Om rumble
    const purityFilter = ctx.createBiquadFilter();
    purityFilter.type = 'highpass';
    purityFilter.frequency.setValueAtTime(195, now);
    purityFilter.connect(this.masterGain);

    this.resonanceBus = ctx.createGain();
    this.resonanceBus.gain.setValueAtTime(this.mixer.resonance / 100, now);
    this.resonanceBus.connect(purityFilter);

    this.tanpuraBus = ctx.createGain();
    this.tanpuraBus.gain.setValueAtTime(this.mixer.tanpura / 100, now);
    this.tanpuraBus.connect(purityFilter);

    this.bansuriBus = ctx.createGain();
    this.bansuriBus.gain.setValueAtTime(this.mixer.bansuri / 100, now);
    this.bansuriBus.connect(purityFilter);

    // 1. Warm Tanpura Drone (Sa–Pa–Sa sustained bed + gentle pluck cycle)
    this.startTanpuraDrone(ctx, this.tanpuraBus);

    // 2. Soft Bansuri (Bamboo Flute) Alaap
    this.startBansuriAlaap(ctx, this.bansuriBus);

    // 3. "स-त्य-ना-म" 4-Syllable Harmonic Resonance synchronized with 16s breath rhythm
    this.startSatyanaamFormantResonance(ctx, this.resonanceBus);

    // 4. Optional Soft Meditative Voice Guide (rate: 0.68, pitch: 0.88)
    if (this.voiceGuideEnabled) {
      this.scheduleVoiceGuideLoop();
    }

    this.emitState();
  }

  public stop(silent = false) {
    this.voiceToken++;
    this.clearTimers();

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }

    if (!this.isPlaying) {
      if (!silent) this.emitState();
      return;
    }

    this.isPlaying = false;
    const fadingMaster = this.masterGain;
    this.masterGain = null;
    this.resonanceBus = null;
    this.tanpuraBus = null;
    this.bansuriBus = null;

    if (fadingMaster && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        fadingMaster.gain.cancelScheduledValues(now);
        fadingMaster.gain.setValueAtTime(Math.max(0.0001, fadingMaster.gain.value), now);
        fadingMaster.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      } catch {}
    }

    const toStop = [...this.persistentNodes];
    this.persistentNodes = [];

    this.fadeTimer = window.setTimeout(() => {
      this.fadeTimer = null;
      toStop.forEach((n) => {
        try { n.stop(); } catch {}
        try { n.disconnect(); } catch {}
      });
      try {
        fadingMaster?.disconnect();
      } catch {}
    }, 500);

    if (!silent) this.emitState();
  }

  public toggle(lang?: Language): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start(lang);
    return true;
  }

  /**
   * 528 Hz Soft Chime when completing a 108-bead Mala cycle or meditation bell
   */
  public playMalaCycleChime528() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const tones = [
      { freq: 528, delay: 0, gain: 0.2, dur: 3.4 },
      { freq: 792, delay: 0.14, gain: 0.11, dur: 2.8 },
      { freq: 1056, delay: 0.26, gain: 0.08, dur: 2.4 },
    ];

    tones.forEach(({ freq, delay, gain, dur }) => {
      const startAt = now + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);

      g.gain.setValueAtTime(0.0001, startAt);
      g.gain.linearRampToValueAtTime(gain * Math.max(0.35, this.masterVolume), startAt + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + dur + 0.05);
      osc.onended = () => {
        try {
          osc.disconnect();
          g.disconnect();
        } catch {}
      };
    });
  }

  private startTanpuraDrone(ctx: AudioContext, output: AudioNode) {
    const now = ctx.currentTime;
    const sa = this.tuningHz;       // 432 Hz or 528 Hz
    const pa = sa * 0.75;           // 324 Hz or 396 Hz
    const lowSa = sa * 0.5;         // 216 Hz or 264 Hz (above 195 Hz filter)

    // Sustained warm harmonic drone cushion (Sa - Pa - Sa)
    [
      { freq: lowSa, type: 'sine' as OscillatorType, level: 0.12 },
      { freq: pa, type: 'sine' as OscillatorType, level: 0.075 },
      { freq: sa, type: 'triangle' as OscillatorType, level: 0.05 },
    ].forEach(({ freq, type, level }) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(freq * 2.2, now);

      g.gain.setValueAtTime(level, now);
      osc.connect(lp);
      lp.connect(g);
      g.connect(output);
      osc.start(now);

      this.persistentNodes.push({
        stop: () => osc.stop(),
        disconnect: () => {
          osc.disconnect();
          lp.disconnect();
          g.disconnect();
        },
      });
    });

    // Authentic cyclical Pa -> Sa' -> Sa' -> Sa tanpura jawari pluck
    const strings = [pa, sa, sa, lowSa];
    let idx = 0;

    const pluck = () => {
      if (!this.ctx || !this.isPlaying || !this.tanpuraBus) return;
      const t = this.ctx.currentTime;
      const freq = strings[idx % strings.length];
      idx += 1;

      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, t);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq * 2.3, t);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 2.5);
      filter.Q.setValueAtTime(2.4, t);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.1);

      osc.connect(filter);
      overtone.connect(filter);
      filter.connect(g);
      g.connect(output);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + 3.2);
      overtone.stop(t + 3.2);
      osc.onended = () => {
        try {
          osc.disconnect();
          overtone.disconnect();
          filter.disconnect();
          g.disconnect();
        } catch {}
      };
    };

    pluck();
    this.tanpuraInterval = window.setInterval(pluck, 1050);
  }

  private startBansuriAlaap(ctx: AudioContext, output: AudioNode) {
    const ratio = this.tuningHz / 440;
    // Calm Yaman / Bilawal spiritual alaap intervals in soft octave
    const alaapPhrase = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 440.0, 329.63].map(
      (n) => n * ratio
    );
    let step = 0;

    const swellFluteNote = () => {
      if (!this.ctx || !this.isPlaying || !this.bansuriBus) return;
      const t = this.ctx.currentTime;
      const baseFreq = alaapPhrase[step % alaapPhrase.length];
      step += 1;

      const sineOsc = this.ctx.createOscillator();
      const triOsc = this.ctx.createOscillator();
      const vibrato = this.ctx.createOscillator();
      const vibratoDepth = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      sineOsc.type = 'sine';
      sineOsc.frequency.setValueAtTime(baseFreq * 0.985, t);
      sineOsc.frequency.linearRampToValueAtTime(baseFreq, t + 0.45);

      triOsc.type = 'triangle';
      triOsc.frequency.setValueAtTime(baseFreq * 0.985, t);
      triOsc.frequency.linearRampToValueAtTime(baseFreq, t + 0.45);

      vibrato.frequency.setValueAtTime(4.2, t);
      vibratoDepth.gain.setValueAtTime(2.6, t);
      vibrato.connect(vibratoDepth);
      vibratoDepth.connect(sineOsc.frequency);
      vibratoDepth.connect(triOsc.frequency);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(baseFreq * 2.1, t);

      const triMix = this.ctx.createGain();
      triMix.gain.setValueAtTime(0.28, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.16, t + 1.15);
      env.gain.linearRampToValueAtTime(0.11, t + 2.8);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 4.9);

      sineOsc.connect(lp);
      triOsc.connect(triMix);
      triMix.connect(lp);
      lp.connect(env);
      env.connect(output);

      vibrato.start(t);
      sineOsc.start(t);
      triOsc.start(t);
      vibrato.stop(t + 5.0);
      sineOsc.stop(t + 5.0);
      triOsc.stop(t + 5.0);

      sineOsc.onended = () => {
        try {
          vibrato.disconnect();
          vibratoDepth.disconnect();
          sineOsc.disconnect();
          triOsc.disconnect();
          triMix.disconnect();
          lp.disconnect();
          env.disconnect();
        } catch {}
      };
    };

    swellFluteNote();
    this.bansuriInterval = window.setInterval(swellFluteNote, 4200);
  }

  /**
   * Dual-formant vocal harmonic swell shaped around "स-त्य-ना-म" (Sa-tya-naa-m)
   * Synced cleanly to an 8-second gentle meditative wave inside each 16s breath cycle.
   */
  private startSatyanaamFormantResonance(ctx: AudioContext, output: AudioNode) {
    const triggerSyllableWave = () => {
      if (!this.ctx || !this.isPlaying || !this.resonanceBus) return;
      const t = this.ctx.currentTime;
      const sa = this.tuningHz;

      // Fundamental warm choral chord (Sa + Fifth)
      const fund = this.ctx.createOscillator();
      const fifth = this.ctx.createOscillator();
      const f1 = this.ctx.createBiquadFilter();
      const f2 = this.ctx.createBiquadFilter();
      const merge = this.ctx.createGain();

      fund.type = 'sawtooth';
      fund.frequency.setValueAtTime(sa * 0.5, t); // 216Hz / 264Hz (safe above 195Hz)
      fifth.type = 'triangle';
      fifth.frequency.setValueAtTime(sa * 0.75, t);

      // Formant 1 & 2 gliding through "Sa - tya - naa - m"
      f1.type = 'bandpass';
      f1.Q.setValueAtTime(4.2, t);
      f1.frequency.setValueAtTime(620, t);         // "स" (Sa)
      f1.frequency.linearRampToValueAtTime(520, t + 1.2); // "त्य" (tya)
      f1.frequency.linearRampToValueAtTime(760, t + 2.8); // "ना" (naa open resonance)
      f1.frequency.linearRampToValueAtTime(340, t + 5.6); // "म" (gentle closed hum)

      f2.type = 'bandpass';
      f2.Q.setValueAtTime(5.0, t);
      f2.frequency.setValueAtTime(1150, t);
      f2.frequency.linearRampToValueAtTime(1420, t + 1.2);
      f2.frequency.linearRampToValueAtTime(1180, t + 2.8);
      f2.frequency.linearRampToValueAtTime(860, t + 5.6);

      merge.gain.setValueAtTime(0.0001, t);
      merge.gain.linearRampToValueAtTime(0.18, t + 1.1);
      merge.gain.linearRampToValueAtTime(0.22, t + 3.0); // Peak on "ना"
      merge.gain.exponentialRampToValueAtTime(0.0001, t + 6.4);

      const fifthGain = this.ctx.createGain();
      fifthGain.gain.setValueAtTime(0.45, t);

      fund.connect(f1);
      fund.connect(f2);
      fifth.connect(fifthGain);
      fifthGain.connect(f1);

      f1.connect(merge);
      f2.connect(merge);
      merge.connect(output);

      fund.start(t);
      fifth.start(t);
      fund.stop(t + 6.6);
      fifth.stop(t + 6.6);

      fund.onended = () => {
        try {
          fund.disconnect();
          fifth.disconnect();
          fifthGain.disconnect();
          f1.disconnect();
          f2.disconnect();
          merge.disconnect();
        } catch {}
      };
    };

    triggerSyllableWave();
    this.resonanceInterval = window.setInterval(triggerSyllableWave, 8000);
  }

  private scheduleVoiceGuideLoop() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const token = ++this.voiceToken;
    if (this.voiceTimer !== null) {
      clearTimeout(this.voiceTimer);
      this.voiceTimer = null;
    }

    const speakNext = () => {
      if (token !== this.voiceToken || !this.isPlaying || !this.voiceGuideEnabled) return;

      const phrase =
        this.language === 'pb'
          ? 'ਸਤਯਨਾਮ... ਸਤਯਨਾਮ...'
          : this.language === 'en'
          ? 'Satyanaam... Satyanaam...'
          : 'सत्यनाम... सत्यनाम...';

      const langCode =
        this.language === 'pb' ? 'pa-IN' : this.language === 'en' ? 'en-IN' : 'hi-IN';

      try {
        const u = new SpeechSynthesisUtterance(phrase);
        u.lang = langCode;
        u.rate = 0.68; // Exact requested meditative pace
        u.pitch = 0.88; // Exact requested gentle warm pitch
        u.volume = this.isMuted ? 0 : Math.min(0.45, Math.max(0.18, this.masterVolume * 0.55));

        const voices = window.speechSynthesis.getVoices();
        const match = voices.find((v) =>
          v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase())
        );
        if (match) u.voice = match;

        u.onend = () => {
          if (token === this.voiceToken && this.isPlaying && this.voiceGuideEnabled) {
            this.voiceTimer = window.setTimeout(speakNext, 5500);
          }
        };
        u.onerror = () => {
          if (token === this.voiceToken && this.isPlaying && this.voiceGuideEnabled) {
            this.voiceTimer = window.setTimeout(speakNext, 6500);
          }
        };

        window.speechSynthesis.speak(u);
      } catch {
        this.voiceTimer = window.setTimeout(speakNext, 6500);
      }
    };

    this.voiceTimer = window.setTimeout(speakNext, 1200);
  }

  private clearTimers() {
    if (this.tanpuraInterval !== null) {
      clearInterval(this.tanpuraInterval);
      this.tanpuraInterval = null;
    }
    if (this.bansuriInterval !== null) {
      clearInterval(this.bansuriInterval);
      this.bansuriInterval = null;
    }
    if (this.resonanceInterval !== null) {
      clearInterval(this.resonanceInterval);
      this.resonanceInterval = null;
    }
    if (this.voiceTimer !== null) {
      clearTimeout(this.voiceTimer);
      this.voiceTimer = null;
    }
  }

  private cleanupPersistentNodes() {
    this.persistentNodes.forEach((n) => {
      try { n.stop(); } catch {}
      try { n.disconnect(); } catch {}
    });
    this.persistentNodes = [];
  }
}

export const satyanaamDhwaniEngine = new SatyanaamDhwaniEngine();
