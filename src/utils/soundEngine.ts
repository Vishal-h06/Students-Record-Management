/**
 * SoundEngine — Lightweight Web Audio API synthesizer for subtle,
 * non-intrusive tactile feedback across StudentHub actions.
 * Works completely offline with zero external audio assets.
 */

const SOUND_STORAGE_KEY = 'studenthub_sound_v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean;

  constructor() {
    this.enabled = this.readInitialPreference();
  }

  private readInitialPreference(): boolean {
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      // Enabled by default unless the user explicitly muted sounds
      return saved !== 'off';
    } catch {
      return true;
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // Ignore storage restrictions
    }
    if (next) {
      this.playClick(true);
    }
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore autoplay resume errors before user gesture
      });
    }
    return this.ctx;
  }

  private scheduleTone(
    freq: number,
    durationSec: number,
    options: {
      type?: OscillatorType;
      gain?: number;
      delaySec?: number;
      endFreq?: number;
    } = {}
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const {
      type = 'sine',
      gain = 0.06,
      delaySec = 0,
      endFreq,
    } = options;

    try {
      const startTime = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, endFreq),
          startTime + durationSec
        );
      }

      gainNode.gain.setValueAtTime(0.0001, startTime);
      gainNode.gain.exponentialRampToValueAtTime(gain, startTime + 0.012);
      gainNode.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + durationSec
      );

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + durationSec + 0.015);
    } catch {
      // Ignore audio scheduling errors cleanly
    }
  }

  /** Soft tactile tap for navigation and UI toggles */
  public playClick(force = false): void {
    if (!this.enabled && !force) return;
    this.scheduleTone(540, 0.045, {
      type: 'sine',
      gain: 0.035,
      endFreq: 420,
    });
  }

  /** Warm ascending two-note chime for saves, imports, exports, and sign-in */
  public playSuccess(): void {
    if (!this.enabled) return;
    this.scheduleTone(523.25, 0.11, { type: 'sine', gain: 0.055, delaySec: 0 });
    this.scheduleTone(659.25, 0.16, {
      type: 'sine',
      gain: 0.06,
      delaySec: 0.075,
    });
  }

  /** Subtle attendance blip (crisp upward for present, softer lower for absent) */
  public playAttendance(status: 'present' | 'absent'): void {
    if (!this.enabled) return;
    if (status === 'present') {
      this.scheduleTone(587.33, 0.09, {
        type: 'triangle',
        gain: 0.05,
        endFreq: 740,
      });
    } else {
      this.scheduleTone(370, 0.1, {
        type: 'triangle',
        gain: 0.045,
        endFreq: 293.66,
      });
    }
  }

  /** Gentle descending tone for record deletion and sign-out */
  public playDelete(): void {
    if (!this.enabled) return;
    this.scheduleTone(440, 0.09, { type: 'sine', gain: 0.045, delaySec: 0 });
    this.scheduleTone(329.63, 0.14, {
      type: 'sine',
      gain: 0.04,
      delaySec: 0.065,
    });
  }

  /** Soft warning double-tap for validation or error feedback */
  public playError(): void {
    if (!this.enabled) return;
    this.scheduleTone(280, 0.09, { type: 'triangle', gain: 0.055, delaySec: 0 });
    this.scheduleTone(240, 0.12, {
      type: 'triangle',
      gain: 0.055,
      delaySec: 0.1,
    });
  }
}

export const soundEngine = new SoundEngine();
