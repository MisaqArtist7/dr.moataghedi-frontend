const SOUND_MUTED_KEY = "dr_moataghedi_notif_sound_muted";

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  return sharedAudioContext;
}

export function isNotificationSoundMuted(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(SOUND_MUTED_KEY) === "1";
}

export function setNotificationSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SOUND_MUTED_KEY, muted ? "1" : "0");
}

/**
 * Unlocks Web Audio on the first user gesture so subsequent polling notifications
 * can play audio cleanly without being blocked by browser autoplay policies.
 */
export function unlockNotificationAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume().catch(() => {
      // Ignore autoplay errors until next gesture
    });
  }
}

/**
 * Plays a soft, pleasant two-tone clinic notification chime (C6 -> E6).
 */
export function playNotificationSound(force = false): void {
  if (!force && isNotificationSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const triggerChime = () => {
    const now = ctx.currentTime;
    const notes = [
      { freq: 880, start: 0, duration: 0.18, peak: 0.14 }, // A5
      { freq: 1174.66, start: 0.11, duration: 0.28, peak: 0.16 }, // D6
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(
        note.peak,
        now + note.start + 0.02
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.02);
    }
  };

  if (ctx.state === "suspended") {
    void ctx
      .resume()
      .then(triggerChime)
      .catch(() => {
        // Autoplay blocked until first user interaction
      });
  } else {
    triggerChime();
  }
}
