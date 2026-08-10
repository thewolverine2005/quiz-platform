/* ==========================================================================
   ADMIN AUTHENTICATION & SECURITY MODULE
   ========================================================================== */

class AdminAuth {
  constructor() {
    this.STORAGE_KEY = 'quiz_admin_logged_in';
    this.USER_KEY = 'quiz_admin_username';
    this.ATTEMPTS_KEY = 'quiz_login_attempts';
    this.LOCKOUT_KEY = 'quiz_login_lockout_until';
    this.MAX_ATTEMPTS = 5;
    this.LOCKOUT_DURATION_MS = 15000; // 15 seconds lockout
  }

  // HTML Entity Sanitizer to prevent XSS / Script Injection attacks
  static sanitize(str) {
    if (!str || typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  isLockedOut() {
    const lockoutUntil = parseInt(localStorage.getItem(this.LOCKOUT_KEY) || '0');
    if (Date.now() < lockoutUntil) {
      const remainingSec = Math.ceil((lockoutUntil - Date.now()) / 1000);
      return { locked: true, remainingSec: remainingSec };
    }
    return { locked: false };
  }

  recordFailedAttempt() {
    let attempts = parseInt(localStorage.getItem(this.ATTEMPTS_KEY) || '0') + 1;
    localStorage.setItem(this.ATTEMPTS_KEY, attempts.toString());

    if (attempts >= this.MAX_ATTEMPTS) {
      const lockoutUntil = Date.now() + this.LOCKOUT_DURATION_MS;
      localStorage.setItem(this.LOCKOUT_KEY, lockoutUntil.toString());
      localStorage.setItem(this.ATTEMPTS_KEY, '0');
      return { locked: true, remainingSec: 15 };
    }
    return { locked: false, remainingAttempts: this.MAX_ATTEMPTS - attempts };
  }

  resetAttempts() {
    localStorage.removeItem(this.ATTEMPTS_KEY);
    localStorage.removeItem(this.LOCKOUT_KEY);
  }

  isLoggedIn() {
    return sessionStorage.getItem(this.STORAGE_KEY) === 'true';
  }

  login(username, password) {
    const lockoutCheck = this.isLockedOut();
    if (lockoutCheck.locked) {
      return {
        success: false,
        error: `⛔ Too many failed login attempts! Locked for ${lockoutCheck.remainingSec}s due to rate limiting.`
      };
    }

    const cleanUser = AdminAuth.sanitize(username.trim());
    const validUser = CONFIG.ADMIN_USERNAME || 'admin_master';
    const validPass = CONFIG.ADMIN_PASSWORD || CONFIG.ADMIN_RAW_PASSWORD || 'SecureQuiz2026!';

    if (cleanUser === validUser && password === validPass) {
      this.resetAttempts();
      sessionStorage.setItem(this.STORAGE_KEY, 'true');
      sessionStorage.setItem(this.USER_KEY, cleanUser);
      return { success: true };
    }

    const failStatus = this.recordFailedAttempt();
    if (failStatus.locked) {
      return {
        success: false,
        error: `⛔ Security Lockout Triggered! 5 failed attempts. Please wait 15 seconds.`
      };
    }

    return {
      success: false,
      error: `Invalid Username or Password! (${failStatus.remainingAttempts} attempts remaining before temporary lockout)`
    };
  }

  logout() {
    sessionStorage.removeItem(this.STORAGE_KEY);
    sessionStorage.removeItem(this.USER_KEY);
    window.location.href = 'admin-login.html';
  }

  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = 'admin-login.html';
    }
  }
}

const adminAuth = new AdminAuth();
