// src/lib/audio-feedback.ts
/**
 * Sesli Geri Bildirim Sistemi
 * Apple/iOS tarzı mikro ses geri bildirimleri
 */

export class AudioFeedback {
  private static sounds = {
    success: '/sounds/success.mp3',
    click: '/sounds/click.mp3',
    error: '/sounds/error.mp3',
    add: '/sounds/add.mp3',
    remove: '/sounds/remove.mp3',
  };

  static playSuccess() {
    const audio = new Audio(this.sounds.success);
    audio.volume = 0.3;
    audio.play().catch(() => {});
  }

  static playClick() {
    const audio = new Audio(this.sounds.click);
    audio.volume = 0.2;
    audio.play().catch(() => {});
  }

  static playError() {
    const audio = new Audio(this.sounds.error);
    audio.volume = 0.4;
    audio.play().catch(() => {});
  }

  static playAdd() {
    const audio = new Audio(this.sounds.add);
    audio.volume = 0.25;
    audio.play().catch(() => {});
  }

  static playRemove() {
    const audio = new Audio(this.sounds.remove);
    audio.volume = 0.25;
    audio.play().catch(() => {});
  }

  // Custom sound
  static play(sound: keyof typeof this.sounds, volume = 0.3) {
    const audio = new Audio(this.sounds[sound]);
    audio.volume = volume;
    audio.play().catch(() => {});
  }
}

/**
 * Audio feedback wrapper for click handlers
 */
export const withAudioFeedback = (
  onClick: () => void,
  sound: 'click' | 'success' | 'error' | 'add' | 'remove' = 'click'
) => {
  return () => {
    switch (sound) {
      case 'click':
        AudioFeedback.playClick();
        break;
      case 'success':
        AudioFeedback.playSuccess();
        break;
      case 'error':
        AudioFeedback.playError();
        break;
      case 'add':
        AudioFeedback.playAdd();
        break;
      case 'remove':
        AudioFeedback.playRemove();
        break;
    }
    onClick();
  };
};

/**
 * Playwright compatible sound synthesis (for demo without audio files)
 */
export class SynthAudioFeedback {
  private static audioContext: AudioContext | null = null;

  private static getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  static playTone(frequency: number, duration: number, type: OscillatorType = 'sine') {
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = type;

      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch {
      // Silent fail if audio not supported
    }
  }

  static playClick() {
    this.playTone(800, 0.05, 'sine');
  }

  static playSuccess() {
    this.playTone(523, 0.1, 'sine');
    setTimeout(() => this.playTone(659, 0.1, 'sine'), 50);
    setTimeout(() => this.playTone(784, 0.15, 'sine'), 100);
  }

  static playError() {
    this.playTone(200, 0.2, 'square');
  }

  static playAdd() {
    this.playTone(440, 0.08, 'sine');
    setTimeout(() => this.playTone(660, 0.1, 'sine'), 40);
  }

  static playRemove() {
    this.playTone(440, 0.08, 'sine');
    setTimeout(() => this.playTone(330, 0.1, 'sine'), 40);
  }
}
