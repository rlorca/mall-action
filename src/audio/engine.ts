/**
 * Web Audio back end: an NES-APU imitation (2 pulse, stepped triangle, LFSR noise) driven by a lookahead
 * scheduler. Importable in Node: nothing touches Web Audio until unlock() runs in a browser, and every
 * public method swallows errors so the game keeps running without sound.
 */

import { DRUMS, DUTIES, FRAME_HZ, envelopePoints, midiToHz, noiseRate, pulseCoefficients, renderLfsrNoise, triangleCoefficients } from './apu';
import type { JingleId, SfxId, TrackId } from './ids';
import type { DrumId } from './mml';
import { compileCached, Sequencer, type CompiledSong, type SeqEvent } from './sequencer';
import { SFX, voiceDuration, sfxDuration, type SfxVoice } from './sfx';
import { JINGLES, SONGS } from './songs';

/** seconds scheduled ahead of the audio clock while the tab is visible */
export const LOOKAHEAD = 0.18;
/** when the tab is hidden, timers are throttled to ~1 Hz, so schedule further ahead */
export const HIDDEN_LOOKAHEAD = 1.6;
const FALLBACK_TIMER_MS = 40;
const MASTER_LEVEL = 0.8;
/** per-channel peak gain at volume 15: pulse 1, pulse 2, triangle, noise */
const CH_LEVEL = [0.2, 0.2, 0.34, 0.3] as const;
const SFX_LEVEL = 0.55;
const RELEASE = 0.012;
const HUM_LEVEL = 0.1;
const MAX_SFX_PER_ID = 4;
const MAX_SFX_TOTAL = 14;

interface Session {
  gain: GainNode;
  level: number;
  sources: Set<AudioScheduledSourceNode>;
  dead: boolean;
}

interface Playing<Id> {
  id: Id;
  seq: Sequencer;
  session: Session;
}

interface Hum {
  out: GainNode;
  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
}

type AudioContextCtor = new (opts?: AudioContextOptions) => AudioContext;

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private disabled = false;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private duckBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private pulseWaves: PeriodicWave[] = [];
  private triWave: PeriodicWave | null = null;
  private noiseCache = new Map<string, AudioBuffer>();
  private timer: ReturnType<typeof setInterval> | null = null;

  private _muted = false;
  private duck = 1;
  private humOn = false;
  private hum: Hum | null = null;

  private desired: TrackId | null = null;
  private music: Playing<TrackId> | null = null;
  private jingle: Playing<JingleId> | null = null;
  private sfxLive = new Map<SfxId, Session[]>();
  private sfxCount = 0;

  // ------------------------------------------------------------------ public API

  /** True once the AudioContext exists and is running (i.e. sound can actually be heard). */
  get ready(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  get muted(): boolean {
    return this._muted;
  }

  set muted(m: boolean) {
    this.setMuted(m);
  }

  /** Call on the first user gesture (key/pad/click). Creates or resumes the AudioContext; safe to repeat. */
  unlock(): void {
    if (this.disabled) return;
    try {
      if (!this.ctx) {
        const g = globalThis as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
        const Ctor = g.AudioContext ?? g.webkitAudioContext;
        if (typeof Ctor !== 'function') {
          this.disabled = true;
          return;
        }
        const ctx = new Ctor({ latencyHint: 'interactive' });
        this.ctx = ctx;
        this.buildGraph(ctx);
        if (typeof setInterval === 'function') this.timer = setInterval(() => this.update(), FALLBACK_TIMER_MS);
        this.applyHum();
      }
      const ctx = this.ctx;
      if (ctx.state !== 'running') {
        const p = ctx.resume();
        if (p && typeof p.then === 'function') p.then(() => this.update(), () => undefined);
      }
    } catch {
      this.disable();
    }
  }

  setMuted(m: boolean): void {
    this._muted = !!m;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    try {
      const now = ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this._muted ? 0 : MASTER_LEVEL, now, 0.015);
    } catch {
      /* ignore */
    }
  }

  playSfx(id: SfxId): void {
    if (!this.ready || this._muted) return;
    try {
      this.startSfx(id);
    } catch {
      /* ignore */
    }
  }

  /** Loop a track. The same id again keeps playing; null fades to silence. Before unlock() the request is remembered. */
  playMusic(id: TrackId | null): void {
    this.desired = id && SONGS[id] ? id : null;
    if (this.ready && !this.jingle) this.update();
  }

  /** One-shot; current music stops and restarts (from the top) when the jingle ends. */
  playJingle(id: JingleId): void {
    if (!this.ready) return;
    const ctx = this.ctx as AudioContext;
    try {
      const def = JINGLES[id];
      if (!def) return;
      const now = ctx.currentTime;
      if (this.jingle) this.killSession(this.jingle.session, now);
      this.stopMusic(now);
      const song = compileCached(def);
      this.setBusVolume(song.def.volume, now);
      this.jingle = { id, seq: new Sequencer(song, now + 0.03), session: this.newSession(this.musicBus as GainNode, 1) };
      this.update();
    } catch {
      /* ignore */
    }
  }

  /** Scale the music (not SFX): 1 = normal, e.g. 0.3 while paused. Ramped smoothly. */
  setMusicDuck(scale: number): void {
    this.duck = Number.isFinite(scale) ? Math.max(0, Math.min(1, scale)) : 1;
    const ctx = this.ctx;
    if (!ctx || !this.duckBus) return;
    try {
      const now = ctx.currentTime;
      this.duckBus.gain.cancelScheduledValues(now);
      this.duckBus.gain.setTargetAtTime(this.duck, now, 0.08);
    } catch {
      /* ignore */
    }
  }

  /** Low elevator-motor hum while riding. */
  setHum(on: boolean): void {
    this.humOn = !!on;
    this.applyHum();
  }

  /** Call once per animation frame. Schedules music ~180 ms ahead on the audio clock. */
  update(): void {
    const ctx = this.ctx;
    if (!ctx || this.disabled) return;
    try {
      if (ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const hidden = typeof document !== 'undefined' && document.hidden === true;
      const horizon = now + (hidden ? HIDDEN_LOOKAHEAD : LOOKAHEAD);

      if (this.jingle) {
        const j = this.jingle;
        j.seq.pump(now, horizon, (e, t, song) => this.playNote(e, t, song, j.session));
        if (j.seq.done && now >= j.seq.endTime + 0.1) {
          this.releaseSession(j.session);
          this.jingle = null;
        }
      }
      if (!this.jingle) {
        if ((this.music ? this.music.id : null) !== this.desired) {
          this.stopMusic(now);
          if (this.desired) this.startMusic(this.desired, now);
        }
        const m = this.music;
        if (m) m.seq.pump(now, horizon, (e, t, song) => this.playNote(e, t, song, m.session));
      }
    } catch {
      /* ignore */
    }
  }

  /** Optional: release the AudioContext (e.g. on hot reload). */
  dispose(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    const ctx = this.ctx;
    this.ctx = null;
    this.music = null;
    this.jingle = null;
    this.hum = null;
    try {
      if (ctx) void ctx.close().catch(() => undefined);
    } catch {
      /* ignore */
    }
  }

  // ------------------------------------------------------------------ graph

  private disable(): void {
    this.disabled = true;
    this.dispose();
  }

  private buildGraph(ctx: AudioContext): void {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 8;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.2;
    comp.connect(ctx.destination);

    this.master = ctx.createGain();
    this.master.gain.value = this._muted ? 0 : MASTER_LEVEL;
    this.master.connect(comp);

    this.duckBus = ctx.createGain();
    this.duckBus.gain.value = this.duck;
    this.duckBus.connect(this.master);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.8;
    this.musicBus.connect(this.duckBus);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 1;
    this.sfxBus.connect(this.master);

    this.pulseWaves = DUTIES.map((d) => {
      const { real, imag } = pulseCoefficients(d);
      return ctx.createPeriodicWave(real, imag);
    });
    const tri = triangleCoefficients();
    this.triWave = ctx.createPeriodicWave(tri.real, tri.imag);
  }

  private noiseBuffer(short: boolean, index: number): AudioBuffer {
    const ctx = this.ctx as AudioContext;
    const idx = Math.max(0, Math.min(15, Math.round(index)));
    const key = `${short ? 's' : 'l'}${idx}`;
    let buf = this.noiseCache.get(key);
    if (!buf) {
      const sr = ctx.sampleRate;
      const len = Math.floor(sr * (short ? 0.25 : 1));
      buf = ctx.createBuffer(1, len, sr);
      buf.getChannelData(0).set(renderLfsrNoise(short, noiseRate(idx), sr, len));
      this.noiseCache.set(key, buf);
    }
    return buf;
  }

  private newSession(dest: AudioNode, level: number): Session {
    const ctx = this.ctx as AudioContext;
    const gain = ctx.createGain();
    gain.gain.value = level;
    gain.connect(dest);
    return { gain, level, sources: new Set(), dead: false };
  }

  /** Fast fade + stop of everything in a session, including notes scheduled in the future. */
  private killSession(s: Session, now: number, fade = 0.025): void {
    if (s.dead) return;
    s.dead = true;
    try {
      const g = s.gain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(s.level, now);
      g.linearRampToValueAtTime(0, now + fade);
    } catch {
      /* ignore */
    }
    for (const src of s.sources) {
      try {
        src.stop(now + fade + 0.01);
      } catch {
        /* already stopped */
      }
    }
    const gain = s.gain;
    setTimeout(() => {
      try {
        gain.disconnect();
      } catch {
        /* ignore */
      }
    }, (fade + 0.15) * 1000);
  }

  /** Disconnect a session whose notes have all finished naturally. */
  private releaseSession(s: Session): void {
    s.dead = true;
    const gain = s.gain;
    setTimeout(() => {
      try {
        gain.disconnect();
      } catch {
        /* ignore */
      }
    }, 300);
  }

  private track(s: Session, src: AudioScheduledSourceNode, extra: AudioNode[]): void {
    s.sources.add(src);
    src.onended = () => {
      s.sources.delete(src);
      try {
        src.disconnect();
        for (const n of extra) n.disconnect();
      } catch {
        /* ignore */
      }
    };
  }

  private setBusVolume(v: number, now: number): void {
    if (!this.musicBus) return;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(v, now, 0.01);
  }

  // ------------------------------------------------------------------ music

  private startMusic(id: TrackId, now: number): void {
    const song = compileCached(SONGS[id]);
    this.setBusVolume(song.def.volume, now);
    this.music = { id, seq: new Sequencer(song, now + 0.05), session: this.newSession(this.musicBus as GainNode, 1) };
  }

  private stopMusic(now: number): void {
    if (!this.music) return;
    this.killSession(this.music.session, now);
    this.music = null;
  }

  private playNote(e: SeqEvent, t: number, song: CompiledSong, s: Session): void {
    if (s.dead) return;
    const ctx = this.ctx as AudioContext;
    const n = e.note;
    if (n.vol <= 0) return;
    const spt = song.secPerTick;
    if (n.drum) {
      this.playDrum(n.drum, n.vol / 15, t, n.len * spt, s);
      return;
    }
    if (n.midi === null) return;
    const wave = e.ch === 2 ? this.triWave : this.pulseWaves[n.duty];
    if (!wave) return;
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(midiToHz(n.midi), t);
    const g = ctx.createGain();
    const dur = n.gate * spt;
    const decay = n.decay > 0 ? (n.vol * n.decay) / FRAME_HZ : 0;
    const pts = envelopePoints(CH_LEVEL[e.ch] * (n.vol / 15), n.attack / FRAME_HZ, decay, dur, RELEASE);
    g.gain.setValueAtTime(pts[0][1], t);
    for (let i = 1; i < pts.length; i++) g.gain.linearRampToValueAtTime(pts[i][1], t + pts[i][0]);
    osc.connect(g);
    g.connect(s.gain);
    const end = t + pts[pts.length - 1][0] + 0.01;
    const extra: AudioNode[] = [g];
    if (n.vib > 0 && dur > 0.15) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 5.5;
      const depth = ctx.createGain();
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(n.vib, t + Math.min(0.35, dur * 0.5));
      lfo.connect(depth);
      depth.connect(osc.detune);
      lfo.start(t);
      lfo.stop(end);
      this.track(s, lfo, [depth]);
    }
    osc.start(t);
    osc.stop(end);
    this.track(s, osc, extra);
  }

  private playDrum(id: DrumId, level: number, t: number, maxDur: number, s: Session): void {
    const ctx = this.ctx as AudioContext;
    const d = DRUMS[id];
    const base = Math.round(d.from);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(d.short, base);
    src.loop = true;
    const dur = Math.max(0.02, Math.min(d.decay, maxDur));
    if (d.to !== d.from) {
      src.playbackRate.setValueAtTime(1, t);
      src.playbackRate.exponentialRampToValueAtTime(noiseRate(d.to) / noiseRate(base), t + dur);
    }
    const g = ctx.createGain();
    const peak = CH_LEVEL[3] * level * d.level;
    const att = d.attack ?? 0.001;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + att);
    g.gain.linearRampToValueAtTime(peak * 0.3, t + att + (dur - att) * 0.3);
    g.gain.linearRampToValueAtTime(0, t + dur);
    src.connect(g);
    g.connect(s.gain);
    const offset = Math.random() * 0.2;
    src.start(t, offset);
    src.stop(t + dur + 0.01);
    this.track(s, src, [g]);
  }

  // ------------------------------------------------------------------ sfx

  private startSfx(id: SfxId): void {
    const def = SFX[id];
    if (!def || !this.sfxBus) return;
    const ctx = this.ctx as AudioContext;
    const now = ctx.currentTime + 0.005;
    const live = this.sfxLive.get(id) ?? [];
    this.sfxLive.set(id, live);
    if (def.mono) {
      for (const old of live.splice(0)) {
        this.killSession(old, now, 0.01);
        this.sfxCount--;
      }
    } else if (live.length >= MAX_SFX_PER_ID) {
      const old = live.shift() as Session;
      this.killSession(old, now, 0.01);
      this.sfxCount--;
    }
    if (this.sfxCount >= MAX_SFX_TOTAL) return;
    const s = this.newSession(this.sfxBus, def.gain ?? 1);
    for (const v of def.voices) this.playSfxVoice(v, now + (v.at ?? 0), s);
    live.push(s);
    this.sfxCount++;
    setTimeout(() => {
      const i = live.indexOf(s);
      if (i >= 0) {
        live.splice(i, 1);
        this.sfxCount--;
        this.releaseSession(s);
      }
    }, (sfxDuration(def) + 0.1) * 1000);
  }

  private playSfxVoice(v: SfxVoice, t: number, s: Session): void {
    const ctx = this.ctx as AudioContext;
    const dur = voiceDuration(v);
    if (dur <= 0) return;
    const peak = v.vol * SFX_LEVEL;
    const noisy = v.wave === 'noise' || v.wave === 'metal';
    const extra: AudioNode[] = [];
    let src: AudioScheduledSourceNode;
    const seq = v.seq ?? null;

    if (noisy) {
      const short = v.wave === 'metal';
      const first = seq ? (seq.find(([n]) => n !== null)?.[0] ?? 0) : (v.from ?? 0);
      const base = Math.max(0, Math.min(15, Math.round(first as number)));
      const b = ctx.createBufferSource();
      b.buffer = this.noiseBuffer(short, base);
      b.loop = true;
      const rate = (idx: number): number => noiseRate(idx) / noiseRate(base);
      if (seq) {
        let ts = t;
        for (const [n, d] of seq) {
          if (n !== null) b.playbackRate.setValueAtTime(rate(n), ts);
          ts += d;
        }
      } else {
        const to = v.to ?? v.from ?? 0;
        b.playbackRate.setValueAtTime(rate(v.from ?? 0), t);
        if (to !== (v.from ?? 0)) {
          if (v.curve === 'lin') b.playbackRate.linearRampToValueAtTime(rate(to), t + dur);
          else b.playbackRate.exponentialRampToValueAtTime(rate(to), t + dur);
        }
      }
      src = b;
    } else {
      const osc = ctx.createOscillator();
      const wave =
        v.wave === 'tri' ? this.triWave : this.pulseWaves[v.wave === 'p12' ? 0 : v.wave === 'p25' ? 1 : v.wave === 'p50' ? 2 : 3];
      if (wave) osc.setPeriodicWave(wave);
      if (seq) {
        let ts = t;
        for (const [n, d] of seq) {
          if (n !== null) osc.frequency.setValueAtTime(midiToHz(n), ts);
          ts += d;
        }
      } else {
        const from = Math.max(1, v.from ?? 440);
        const to = Math.max(1, v.to ?? from);
        osc.frequency.setValueAtTime(from, t);
        if (to !== from) {
          if (v.curve === 'lin') osc.frequency.linearRampToValueAtTime(to, t + dur);
          else osc.frequency.exponentialRampToValueAtTime(to, t + dur);
        }
      }
      if (v.vib) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = v.vib[0];
        const depth = ctx.createGain();
        depth.gain.value = v.vib[1];
        lfo.connect(depth);
        depth.connect(osc.detune);
        lfo.start(t);
        lfo.stop(t + dur + 0.02);
        this.track(s, lfo, [depth]);
      }
      src = osc;
    }

    const g = ctx.createGain();
    extra.push(g);
    const gp = g.gain;
    const att = Math.min(v.attack ?? 0.003, dur * 0.5);
    gp.setValueAtTime(0, t);
    switch (v.env ?? 'exp') {
      case 'hold':
        gp.linearRampToValueAtTime(peak, t + att);
        gp.linearRampToValueAtTime(peak, t + Math.max(att, dur - 0.01));
        gp.linearRampToValueAtTime(0, t + dur);
        break;
      case 'lin':
        gp.linearRampToValueAtTime(peak, t + att);
        gp.linearRampToValueAtTime(0, t + dur);
        break;
      case 'pluck': {
        let ts = t;
        const list = seq ?? [[0, dur] as const];
        list.forEach(([n, d], i) => {
          const last = i === list.length - 1;
          if (n === null) {
            gp.linearRampToValueAtTime(0, ts + 0.004);
          } else {
            gp.linearRampToValueAtTime(peak, ts + 0.004);
            gp.linearRampToValueAtTime(peak * 0.35, ts + d * 0.4);
            gp.linearRampToValueAtTime(last ? 0 : peak * 0.12, ts + d);
          }
          ts += d;
        });
        break;
      }
      default: // exp-like: fast drop then tail
        gp.linearRampToValueAtTime(peak, t + att);
        gp.linearRampToValueAtTime(peak * 0.35, t + att + (dur - att) * 0.3);
        gp.linearRampToValueAtTime(0, t + dur);
    }
    src.connect(g);
    g.connect(s.gain);
    src.start(t);
    src.stop(t + dur + 0.02);
    this.track(s, src, extra);
  }

  // ------------------------------------------------------------------ hum

  private applyHum(): void {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    try {
      const now = ctx.currentTime;
      if (this.humOn && !this.hum) {
        const out = ctx.createGain();
        out.gain.setValueAtTime(0, now);
        out.gain.linearRampToValueAtTime(HUM_LEVEL, now + 0.3);
        out.connect(this.master);

        const o1 = ctx.createOscillator(); // stepped-triangle fundamental
        if (this.triWave) o1.setPeriodicWave(this.triWave);
        o1.frequency.value = 55;
        const g1 = ctx.createGain();
        g1.gain.value = 0.7;
        o1.connect(g1).connect(out);

        const o2 = ctx.createOscillator(); // buzzy motor harmonic, heavily filtered
        if (this.pulseWaves[0]) o2.setPeriodicWave(this.pulseWaves[0]);
        o2.frequency.value = 110.4;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 280;
        const g2 = ctx.createGain();
        g2.gain.value = 0.35;
        o2.connect(lp).connect(g2).connect(out);

        const n = ctx.createBufferSource(); // cable rumble
        n.buffer = this.noiseBuffer(false, 12);
        n.loop = true;
        const lp2 = ctx.createBiquadFilter();
        lp2.type = 'lowpass';
        lp2.frequency.value = 420;
        const g3 = ctx.createGain();
        g3.gain.value = 0.3;
        n.connect(lp2).connect(g3).connect(out);

        const lfo = ctx.createOscillator(); // slow wobble
        lfo.frequency.value = 4.7;
        const lg = ctx.createGain();
        lg.gain.value = HUM_LEVEL * 0.2;
        lfo.connect(lg).connect(out.gain);

        for (const src of [o1, o2, n, lfo]) src.start(now);
        this.hum = { out, sources: [o1, o2, n, lfo], nodes: [g1, lp, g2, lp2, g3, lg, out] };
      } else if (!this.humOn && this.hum) {
        const h = this.hum;
        this.hum = null;
        h.out.gain.cancelScheduledValues(now);
        h.out.gain.setValueAtTime(h.out.gain.value, now);
        h.out.gain.linearRampToValueAtTime(0, now + 0.25);
        for (const src of h.sources) {
          try {
            src.stop(now + 0.3);
          } catch {
            /* ignore */
          }
        }
        setTimeout(() => {
          for (const node of [...h.sources, ...h.nodes]) {
            try {
              node.disconnect();
            } catch {
              /* ignore */
            }
          }
        }, 500);
      }
    } catch {
      /* ignore */
    }
  }
}
