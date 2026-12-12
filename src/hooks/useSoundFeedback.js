import { useRef, useCallback, useState, useEffect } from 'react';
import { readStored, writeStored } from '../lib/storage';

export function useSoundFeedback() {
  const [soundEnabled, setSoundEnabled] = useState(() =>
    readStored('ts-sound', 'false') === 'true');
  const audioCtxRef = useRef(null);

  useEffect(() => {
    writeStored('ts-sound', soundEnabled);
  }, [soundEnabled]);

  useEffect(() => () => {
    audioCtxRef.current?.close?.().catch(() => {});
    audioCtxRef.current = null;
  }, []);

  const getCtx = useCallback(() => {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) throw new Error('Web Audio unavailable');
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const playKeyPress = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 800 + Math.random() * 200;
      osc.type = 'sine';
      gain.gain.value = 0.03;
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.05);
    } catch {
      // ignore audio errors
    }
  }, [soundEnabled, getCtx]);

  const playError = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 300;
      osc.type = 'square';
      gain.gain.value = 0.03;
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    } catch {
      // ignore audio errors
    }
  }, [soundEnabled, getCtx]);

  const playComplete = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = getCtx();
      [523, 659, 784].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = 'sine';
        gain.gain.value = 0.04;
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.15);
        osc.start(ctx.currentTime + i * 0.1);
        osc.stop(ctx.currentTime + i * 0.1 + 0.15);
      });
    } catch {
      // ignore audio errors
    }
  }, [soundEnabled, getCtx]);

  return { soundEnabled, setSoundEnabled, playKeyPress, playError, playComplete };
}
