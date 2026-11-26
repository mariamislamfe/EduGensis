let context: AudioContext | null = null;

/**
 * Plays a short two-note chime. Used to signal a new slide to students who
 * can't see the screen, before the slide is read out.
 */
export function playSlideCue() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;

  context ??= new AudioContext();
  const start = context.currentTime;

  [660, 880].forEach((frequency, index) => {
    const oscillator = context!.createOscillator();
    const gain = context!.createGain();
    const at = start + index * 0.12;

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.18, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);

    oscillator.connect(gain).connect(context!.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.22);
  });
}

/** Browsers keep audio suspended until a user gesture; call this from one. */
export function unlockAudio() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  context ??= new AudioContext();
  void context.resume();
}
