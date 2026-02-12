(function () {

  const KEY = "pillpal_session";

  window.Session = {
    set(user) {
      localStorage.setItem(KEY, JSON.stringify(user));
    },

    get() {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    },

    require() {
      const s = this.get();
      if (!s) {
        window.location.href = "login.html";
      }
    },

    logout() {
      localStorage.removeItem(KEY);
      window.location.href = "login.html";
    }
  };

})();
