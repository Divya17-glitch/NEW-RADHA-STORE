"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

// A quiet, locally synthesised drone and struck overtones. No autoplay or
// audio download: the audio graph only exists after explicit user input.
function play() {
  const context = new AudioContext();
  const gain = context.createGain();
  gain.connect(context.destination);
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(0.045, context.currentTime + 1.8);
  [110, 164.81, 220, 220.24, 329.63].forEach((freq, index) => {
    const tone = context.createOscillator();
    const level = context.createGain();
    tone.frequency.value = freq;
    level.gain.value = 0.6 / (index+1);
    tone.connect(level).connect(gain);
    tone.start();
  });
  let note = 0;
  const chime = () => {
    const base = [659.25, 440, 554.37, 493.88, 329.63, 440][note++ % 6];
    const t = context.currentTime;
    [1, 2.01, 3.008].forEach((n, index) => {
      const tone = context.createOscillator();
      const level = context.createGain();
      tone.frequency.value = base*n;
      level.gain.setValueAtTime(0,t);
      level.gain.linearRampToValueAtTime(0.37/(1+index)**2,t+0.04);
      level.gain.exponentialRampToValueAtTime(0.0001,t+8);
      tone.connect(level).connect(gain);
      tone.start(t);
      tone.stop(t+8.1);
    });
  };
  chime();
  const timer = window.setInterval(chime, 3850);
  return () => {
    window.clearInterval(timer);
    gain.gain.cancelScheduledValues(context.currentTime);
    gain.gain.setTargetAtTime(0,context.currentTime,0.09);
    window.setTimeout(() => { void context.close(); }, 480);
  };
}

export function Ambience() {
  const stop = useRef<(() => void) | null>(null);
  const [active, setActive] = useState(false);
  function toggle() {
    if (!stop.current) stop.current = play();
    else { stop.current(); stop.current = null; }
    setActive(!!stop.current);
  }
  useEffect(() => () => { stop.current?.(); }, []);
  return <button className="ambience" onClick={toggle} aria-label="Ambient sound" aria-pressed={active}>
    <span>{active ? <Volume2 /> : <VolumeX />}</span>Sound {active ? "on" : "off"}
  </button>;
}
