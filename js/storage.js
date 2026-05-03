const StorageAPI = {
  get(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.error(`No se pudo leer ${key} desde localStorage`, error);
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`No se pudo guardar ${key} en localStorage`, error);
    }
  },

  remove(key) {
    localStorage.removeItem(key);
  }
};
