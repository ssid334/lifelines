const Storage = {
  KEY: 'lifeline_events',

  load() {
    try {
      const data = localStorage.getItem(this.KEY);
      if (!data) return [];
      const events = JSON.parse(data);
      return Array.isArray(events) ? events : [];
    } catch {
      return [];
    }
  },

  save(events) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(events));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  },

  exportJSON(events) {
    const blob = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lifeline-export.json';
    a.click();
    URL.revokeObjectURL(url);
  },

  importJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const events = JSON.parse(e.target.result);
          resolve(Array.isArray(events) ? events : []);
        } catch {
          reject(new Error('Invalid JSON file'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }
};
