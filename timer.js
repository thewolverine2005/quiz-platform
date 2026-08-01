/* ==========================================================================
   PRECISION COUNTDOWN TIMER MODULE
   ========================================================================== */

class QuizTimer {
  constructor() {
    this.intervalId = null;
    this.remainingSeconds = 0;
    this.totalSeconds = 30;
    this.onTickCb = null;
    this.onCompleteCb = null;
    this.audioContext = null;
  }

  playTickSound(pitch = 600, duration = 0.05) {
    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      osc.type = 'sine';
      osc.frequency.value = pitch;
      gain.gain.setValueAtTime(0.08, this.audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      osc.start();
      osc.stop(this.audioContext.currentTime + duration);
    } catch (e) {
      // Ignore audio errors
    }
  }

  start(totalSeconds, onTick, onComplete) {
    this.stop();
    this.totalSeconds = totalSeconds;
    this.remainingSeconds = totalSeconds;
    this.onTickCb = onTick;
    this.onCompleteCb = onComplete;

    if (this.onTickCb) this.onTickCb(this.remainingSeconds, this.totalSeconds);

    this.intervalId = setInterval(() => {
      this.remainingSeconds--;

      if (this.remainingSeconds <= 5 && this.remainingSeconds > 0) {
        this.playTickSound(880, 0.08);
      } else if (this.remainingSeconds > 0) {
        this.playTickSound(440, 0.03);
      }

      if (this.onTickCb) {
        this.onTickCb(this.remainingSeconds, this.totalSeconds);
      }

      if (this.remainingSeconds <= 0) {
        this.stop();
        this.playTickSound(220, 0.3);
        if (this.onCompleteCb) this.onCompleteCb();
      }
    }, 1000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

const quizTimer = new QuizTimer();
