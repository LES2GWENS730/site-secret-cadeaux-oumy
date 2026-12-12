import { useCallback, useEffect, useRef, useState } from "react";

type GeneratedAudio = { context: AudioContext; oscillators: OscillatorNode[]; master: GainNode };

export function useAmbientAudio() {
  const generated = useRef<GeneratedAudio | null>(null);
  const fileAudio = useRef<HTMLAudioElement | null>(null);
  const fileUrl = useRef<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [track, setTrack] = useState("Ambiance originale · Sérénade stellaire");

  const stopGenerated = useCallback(() => {
    const current = generated.current;
    if (!current) return;
    current.oscillators.forEach((oscillator) => {
      try { oscillator.stop(); } catch { /* Déjà arrêté. */ }
      oscillator.disconnect();
    });
    current.master.disconnect();
    void current.context.close();
    generated.current = null;
  }, []);

  const play = useCallback(async () => {
    if (fileAudio.current) {
      await fileAudio.current.play();
      setPlaying(true);
      return;
    }

    if (!generated.current) {
      const context = new AudioContext();
      const master = context.createGain();
      master.gain.value = volume * 0.12;
      master.connect(context.destination);
      const oscillators: OscillatorNode[] = [];
      const chord = [174.61, 220, 261.63, 329.63, 164.81, 196, 246.94, 293.66];
      chord.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const voice = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        voice.gain.value = index < 4 ? 0.075 : 0.045;
        oscillator.connect(voice);
        voice.connect(master);
        oscillator.start();
        oscillators.push(oscillator);
      });
      generated.current = { context, oscillators, master };
    }

    await generated.current.context.resume();
    setPlaying(true);
  }, [volume]);

  const pause = useCallback(() => {
    if (fileAudio.current) fileAudio.current.pause();
    if (generated.current) void generated.current.context.suspend();
    setPlaying(false);
  }, []);

  const toggle = useCallback(() => {
    if (playing) pause();
    else void play().catch(() => setPlaying(false));
  }, [pause, play, playing]);

  const changeVolume = useCallback((nextVolume: number) => {
    const safeVolume = Math.min(1, Math.max(0, nextVolume));
    setVolume(safeVolume);
    if (generated.current) {
      generated.current.master.gain.setTargetAtTime(safeVolume * 0.12, generated.current.context.currentTime, 0.12);
    }
    if (fileAudio.current) fileAudio.current.volume = safeVolume;
  }, []);

  const loadFile = useCallback((file: File) => {
    if (!file.type.startsWith("audio/")) return;
    fileAudio.current?.pause();
    stopGenerated();
    if (fileUrl.current) URL.revokeObjectURL(fileUrl.current);
    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = volume;
    audio.addEventListener("ended", () => setPlaying(false));
    fileUrl.current = url;
    fileAudio.current = audio;
    setTrack(file.name);
    void audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [stopGenerated, volume]);

  useEffect(() => () => {
    fileAudio.current?.pause();
    stopGenerated();
    if (fileUrl.current) URL.revokeObjectURL(fileUrl.current);
  }, [stopGenerated]);

  return { playing, volume, track, toggle, changeVolume, loadFile };
}
