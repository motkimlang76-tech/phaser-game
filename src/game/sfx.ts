type SoundName =
  | "jump"
  | "coin"
  | "checkpoint"
  | "unlock"
  | "hit"
  | "complete"
  | "menu";

type ToneStep = {
  frequency: number;
  endFrequency?: number;
  duration: number;
  volume: number;
  type: OscillatorType;
};

let audioContext: AudioContext | null = null;
let muted = false;

const SOUND_STEPS: Record<SoundName, ToneStep[]> = {
  jump: [
    {
      frequency: 360,
      endFrequency: 520,
      duration: 0.09,
      volume: 0.05,
      type: "square",
    },
  ],
  coin: [
    {
      frequency: 720,
      endFrequency: 920,
      duration: 0.05,
      volume: 0.045,
      type: "square",
    },
    {
      frequency: 980,
      endFrequency: 1220,
      duration: 0.06,
      volume: 0.035,
      type: "square",
    },
  ],
  checkpoint: [
    {
      frequency: 560,
      endFrequency: 760,
      duration: 0.06,
      volume: 0.04,
      type: "triangle",
    },
    {
      frequency: 840,
      endFrequency: 1120,
      duration: 0.09,
      volume: 0.04,
      type: "triangle",
    },
  ],
  unlock: [
    {
      frequency: 480,
      endFrequency: 700,
      duration: 0.07,
      volume: 0.04,
      type: "triangle",
    },
    {
      frequency: 760,
      endFrequency: 1040,
      duration: 0.12,
      volume: 0.04,
      type: "triangle",
    },
  ],
  hit: [
    {
      frequency: 220,
      endFrequency: 120,
      duration: 0.14,
      volume: 0.055,
      type: "sawtooth",
    },
  ],
  complete: [
    {
      frequency: 520,
      endFrequency: 680,
      duration: 0.08,
      volume: 0.05,
      type: "triangle",
    },
    {
      frequency: 720,
      endFrequency: 920,
      duration: 0.1,
      volume: 0.045,
      type: "triangle",
    },
    {
      frequency: 980,
      endFrequency: 1280,
      duration: 0.16,
      volume: 0.04,
      type: "triangle",
    },
  ],
  menu: [
    {
      frequency: 420,
      endFrequency: 620,
      duration: 0.08,
      volume: 0.04,
      type: "triangle",
    },
  ],
};

type BrowserWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }

  const browserWindow = window as BrowserWindow;
  const AudioContextClass =
    window.AudioContext ?? browserWindow.webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  return audioContext;
}

export async function unlockAudio() {
  const context = getAudioContext();

  if (!context || context.state === "running") {
    return;
  }

  try {
    await context.resume();
  } catch {
    // Ignore resume failures. The next user interaction can try again.
  }
}

export function playSound(name: SoundName) {
  if (muted) {
    return;
  }

  const context = getAudioContext();

  if (!context) {
    return;
  }

  if (context.state !== "running") {
    void context.resume();

    if (context.state !== "running") {
      return;
    }
  }

  const now = context.currentTime + 0.005;
  let cursor = now;

  for (const step of SOUND_STEPS[name]) {
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.type = step.type;
    oscillator.frequency.setValueAtTime(step.frequency, cursor);

    if (typeof step.endFrequency === "number") {
      oscillator.frequency.linearRampToValueAtTime(
        step.endFrequency,
        cursor + step.duration,
      );
    }

    gainNode.gain.setValueAtTime(0.0001, cursor);
    gainNode.gain.linearRampToValueAtTime(step.volume, cursor + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(
      0.0001,
      cursor + step.duration,
    );

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start(cursor);
    oscillator.stop(cursor + step.duration);

    cursor += step.duration * 0.8;
  }
}

export function toggleMute() {
  muted = !muted;

  return muted;
}

export function isMuted() {
  return muted;
}
