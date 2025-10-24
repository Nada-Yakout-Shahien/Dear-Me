// Mock Electron API for browser development
import { Letter, Theme, Settings } from '../../shared/types/letter';

const mockLetters: Letter[] = [
  {
    id: '1',
    title: 'Welcome to Dear Me',
    content: 'This is a demo letter to show you how the app works. Write your thoughts and schedule them for your future self!',
    delivery_date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    created_at: new Date().toISOString(),
    status: 'scheduled',
    is_encrypted: false,
    tags: ['demo', 'welcome']
  },
  {
    id: '2',
    title: 'Ready to Open',
    content: 'This letter is ready to be opened. Click to see the beautiful animation!',
    delivery_date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    created_at: new Date(Date.now() - 172800000).toISOString(),
    status: 'ready',
    is_encrypted: false,
    tags: ['example']
  }
];

const mockSettings: Settings = {
  theme_id: 'pastel-pink',
  font_size: 'medium',
  auto_backup: true,
  backup_frequency: 'weekly',
  notifications_enabled: true,
  sound_enabled: true,
  language: 'en',
  rtl_enabled: false,
  encryption_default: false,
  auto_lock_minutes: 30
};

const mockTheme: Theme = {
  id: 'pastel-pink',
  name: 'Pastel Pink',
  primary_color: '#FFE5E5',
  secondary_color: '#FFC4C4',
  background_color: '#FFF5F5',
  text_color: '#4A4A4A',
  accent_color: '#FF9999'
};

export const mockElectronAPI = {
  letter: {
    create: async (letter: Omit<Letter, 'id' | 'created_at' | 'status'>) => {
      const newLetter: Letter = {
        ...letter,
        id: String(Date.now()),
        created_at: new Date().toISOString(),
        status: 'scheduled'
      };
      mockLetters.push(newLetter);
      return { success: true, data: newLetter };
    },
    getAll: async () => {
      return { success: true, data: mockLetters };
    },
    getOne: async (id: string) => {
      const letter = mockLetters.find(l => l.id === id);
      return { success: !!letter, data: letter };
    },
    update: async (id: string, updates: Partial<Letter>) => {
      const index = mockLetters.findIndex(l => l.id === id);
      if (index !== -1) {
        mockLetters[index] = { ...mockLetters[index], ...updates };
        return { success: true, data: mockLetters[index] };
      }
      return { success: false, error: 'Letter not found' };
    },
    delete: async (id: string) => {
      const index = mockLetters.findIndex(l => l.id === id);
      if (index !== -1) {
        mockLetters.splice(index, 1);
        return { success: true };
      }
      return { success: false, error: 'Letter not found' };
    },
    open: async (id: string, passphrase?: string) => {
      const letter = mockLetters.find(l => l.id === id);
      if (letter) {
        letter.status = 'opened';
        letter.opened_at = new Date().toISOString();
        return { success: true, data: letter };
      }
      return { success: false, error: 'Letter not found' };
    },
    export: async (id: string, format: 'pdf' | 'json') => {
      console.log(`Mock export: ${id} as ${format}`);
      return { success: true, data: 'mock-export-path' };
    }
  },

  crypto: {
    encrypt: async (data: string, passphrase: string) => {
      console.log('Mock encrypt');
      return { 
        success: true, 
        data: {
          encrypted: btoa(data),
          iv: 'mock-iv',
          salt: 'mock-salt',
          tag: 'mock-tag',
          algorithm: 'mock',
          iterations: 1
        }
      };
    },
    decrypt: async (encryptedData: string, passphrase: string) => {
      console.log('Mock decrypt');
      return { success: true, data: 'decrypted-content' };
    },
    verifyPassphrase: async (encryptedData: string, passphrase: string) => {
      console.log('Mock verify');
      return { success: true, data: passphrase === 'test' };
    }
  },

  file: {
    saveAttachment: async () => {
      console.log('Mock save attachment');
      return { success: true, data: { id: 'mock-attachment' } };
    },
    getAttachment: async () => {
      console.log('Mock get attachment');
      return { success: true, data: null };
    },
    deleteAttachment: async () => {
      console.log('Mock delete attachment');
      return { success: true };
    }
  },

  settings: {
    get: async () => {
      return { success: true, data: mockSettings };
    },
    update: async (settings: any) => {
      Object.assign(mockSettings, settings);
      return { success: true };
    },
    getTheme: async () => {
      return { success: true, data: mockTheme };
    },
    setTheme: async (theme: Theme) => {
      Object.assign(mockTheme, theme);
      return { success: true };
    }
  },

  backup: {
    create: async () => {
      console.log('Mock backup create');
      return { success: true, data: 'mock-backup.zip' };
    },
    restore: async (backupPath: string) => {
      console.log('Mock restore from:', backupPath);
      return { success: true };
    }
  },

  system: {
    showNotification: async (title: string, body: string) => {
      console.log('Notification:', title, body);
      // Use browser notification API if available
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body });
      }
      return { success: true };
    },
    getVersion: async () => {
      return { success: true, data: '1.0.0-dev' };
    },
    checkUpdate: async () => {
      return { success: true, data: { available: false } };
    }
  },

  schedule: {
    checkDueLetters: async () => {
      const now = new Date();
      const dueLetters = mockLetters.filter(l => 
        new Date(l.delivery_date) <= now && l.status === 'scheduled'
      );
      dueLetters.forEach(l => l.status = 'ready');
      return { success: true, data: dueLetters };
    }
  },

  dialog: {
    showSave: async (options: any) => {
      console.log('Mock save dialog', options);
      return { success: true, data: { filePath: 'mock-file.txt' } };
    },
    showOpen: async (options: any) => {
      console.log('Mock open dialog', options);
      return { success: true, data: { filePaths: ['mock-file.txt'] } };
    }
  },

  on: (channel: string, callback: (...args: any[]) => void) => {
    console.log('Mock event listener:', channel);
    return () => console.log('Mock event unsubscribe:', channel);
  },

  off: (channel: string, callback: (...args: any[]) => void) => {
    console.log('Mock event off:', channel);
  }
};
