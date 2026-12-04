"use client";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambient: { gain: GainNode; nodes: OscillatorNode[]; lfo: OscillatorNode } | null = null;
let muted = true;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function initAudio() {
  ac();
}

export function setAudioMuted(value: boolean) {
  muted = value;
  if (master && ctx) {
    master.gain.setTargetAtTime(value ? 0 : 0.5, ctx.currentTime, 0.08);
  }
  if (value) stopAmbient();
}

export function startAmbient() {
  const c = ac();
  if (!c || !master || ambient) return;
  const gain = c.createGain();
  gain.gain.value = 0;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 220;
  const nodes: OscillatorNode[] = [];
  [55, 82.5, 110].forEach((freq, i) => {
    const o = c.createOscillator();
    o.type = i === 2 ? "triangle" : "sine";
    o.frequency.value = freq;
    o.detune.value = i * 4 - 4;
    const g = c.createGain();
    g.gain.value = i === 2 ? 0.12 : 0.3;
    o.connect(g);
    g.connect(filter);
    o.start();
    nodes.push(o);
  });
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.08;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.06;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  lfo.start();
  filter.connect(gain);
  gain.connect(master);
  gain.gain.setTargetAtTime(muted ? 0 : 0.22, c.currentTime, 1.2);
  ambient = { gain, nodes, lfo };
}

export function stopAmbient() {
  if (!ctx || !ambient) return;
  const { gain, nodes, lfo } = ambient;
  gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
  const stopAt = ctx.currentTime + 1.2;
  nodes.forEach((n) => n.stop(stopAt));
  lfo.stop(stopAt);
  ambient = null;
}

/** A short, low sting. Synthesised so the experience ships with no audio files. */
export function playSting(intensity = 1) {
  const c = ac();
  if (!c || !master || muted) return;
  const now = c.currentTime;
  const length = Math.floor(c.sampleRate * 0.7);
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const env = Math.pow(1 - i / length, 2.4);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const noise = c.createBufferSource();
  noise.buffer = buffer;
  const noiseFilter = c.createBiquadFilter();
  noiseFilter.type = "bandpass";
  noiseFilter.frequency.value = 1400;
  noiseFilter.Q.value = 0.8;
  const noiseGain = c.createGain();
  noiseGain.gain.value = 0.16 * intensity;
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(master);
  noise.start(now);

  const osc = c.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(34, now + 0.65);
  const oscGain = c.createGain();
  oscGain.gain.setValueAtTime(0.0001, now);
  oscGain.gain.exponentialRampToValueAtTime(0.18 * intensity, now + 0.02);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
  osc.connect(oscGain);
  oscGain.connect(master);
  osc.start(now);
  osc.stop(now + 0.75);
}

export function playGate() {
  const c = ac();
  if (!c || !master || muted) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(70, now);
  osc.frequency.linearRampToValueAtTime(42, now + 1.4);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.12, now + 0.1);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
  osc.connect(g);
  g.connect(master);
  osc.start(now);
  osc.stop(now + 1.6);
}
