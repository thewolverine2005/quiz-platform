/* ==========================================================================
   ADMIN AUTHENTICATION MODULE
   ========================================================================== */

class AdminAuth {
  constructor() {
    this.STORAGE_KEY = 'quiz_admin_logged_in';
    this.USER_KEY = 'quiz_admin_username';
  }

  isLoggedIn() {
    return sessionStorage.getItem(this.STORAGE_KEY) === 'true';
  }

  login(username, password) {
    if (username === CONFIG.ADMIN_USERNAME && password === CONFIG.ADMIN_PASSWORD) {
      sessionStorage.setItem(this.STORAGE_KEY, 'true');
      sessionStorage.setItem(this.USER_KEY, username);
      return { success: true };
    }
    return { success: false, error: 'Invalid Username or Password! Please try again.' };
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
