'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

interface SoundContextValue {
  enabled: boolean;
  toggleSound: () => void;
  playIceClink: () => void;
  playHotPour: () => void;
  playTap: () => void;
}

const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  toggleSound: () => {},
  playIceClink: () => {},
  playHotPour: () => {},
  playTap: () => {},
});

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const ambientSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    try {
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        ctxRef.current = new AudioCtx();
      }
      if (ctxRef.current.state === 'suspended') {
        void ctxRef.current.resume().catch(() => {});
      }
      return ctxRef.current;
    } catch {
      return null;
    }
  }, []);

  const setAmbientState = useCallback(
    (on: boolean) => {
      const ctx = ensureAudioContext();
      if (!ctx) return;

      try {
        if (on) {
          if (!ambientSourceRef.current) {
            // Soft brown-noise espresso steam / warm cafe room hum
            const bufferSize = ctx.sampleRate * 3;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let lastOut = 0;
            for (let i = 0; i < bufferSize; i++) {
              const white = Math.random() * 2 - 1;
              data[i] = (lastOut + 0.018 * white) / 1.018;
              lastOut = data[i];
              data[i] *= 2.1;
            }

            const src = ctx.createBufferSource();
            src.buffer = buffer;
            src.loop = true;

            const lowpass = ctx.createBiquadFilter();
            lowpass.type = 'lowpass';
            lowpass.frequency.value = 310;
            lowpass.Q.value = 0.7;

            const highpass = ctx.createBiquadFilter();
            highpass.type = 'highpass';
            highpass.frequency.value = 65;

            const gain = ctx.createGain();
            gain.gain.value = 0.0001;

            src.connect(highpass);
            highpass.connect(lowpass);
            lowpass.connect(gain);
            gain.connect(ctx.destination);
            src.start();

            ambientSourceRef.current = src;
            ambientGainRef.current = gain;
          }

          const gain = ambientGainRef.current;
          if (gain) {
            const now = ctx.currentTime;
            gain.gain.cancelScheduledValues(now);
            gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
            gain.gain.linearRampToValueAtTime(0.042, now + 0.65);
          }
        } else if (ambientGainRef.current) {
          const now = ctx.currentTime;
          ambientGainRef.current.gain.cancelScheduledValues(now);
          ambientGainRef.current.gain.setValueAtTime(
            Math.max(ambientGainRef.current.gain.value, 0.0001),
            now
          );
          ambientGainRef.current.gain.linearRampToValueAtTime(0.0001, now + 0.35);
        }
      } catch {
        // Ignore audio errors on restricted devices
      }
    },
    [ensureAudioContext]
  );

  const playIceClink = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const partials = [
        { freq: 1740, amp: 0.045, delay: 0, dur: 0.16 },
        { freq: 2580, amp: 0.028, delay: 0.032, dur: 0.14 },
        { freq: 3420, amp: 0.014, delay: 0.055, dur: 0.11 },
      ];

      for (const p of partials) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, now + p.delay);
        osc.frequency.exponentialRampToValueAtTime(p.freq * 0.94, now + p.delay + p.dur);

        gain.gain.setValueAtTime(0.0001, now + p.delay);
        gain.gain.linearRampToValueAtTime(p.amp, now + p.delay + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + p.delay + p.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + p.delay);
        osc.stop(now + p.delay + p.dur + 0.02);
      }
    } catch {
      // Ignore
    }
  }, [ensureAudioContext]);

  const playHotPour = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(145, now + 0.095);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch {
      // Ignore
    }
  }, [ensureAudioContext]);

  const playTap = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // Ignore
    }
  }, [ensureAudioContext]);

  const toggleSound = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    setAmbientState(next);
    if (next) {
      // Subtle confirmation chime
      setTimeout(() => {
        playIceClink();
      }, 40);
    }
  }, [playIceClink, setAmbientState]);

  useEffect(() => {
    return () => {
      try {
        ambientSourceRef.current?.stop();
        void ctxRef.current?.close();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  return (
    <SoundContext.Provider value={{ enabled, toggleSound, playIceClink, playHotPour, playTap }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
