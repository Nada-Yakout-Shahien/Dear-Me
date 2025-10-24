import { contextBridge, ipcRenderer } from 'electron';
import type { Letter, LetterFilter, Theme, BackupData } from '../shared/types/letter';

// Whitelist of allowed IPC channels
const ALLOWED_CHANNELS = {
  // Letter operations
  CREATE_LETTER: 'letter:create',
  GET_LETTERS: 'letter:get-all',
  GET_LETTER: 'letter:get-one',
  UPDATE_LETTER: 'letter:update',
  DELETE_LETTER: 'letter:delete',
  OPEN_LETTER: 'letter:open',
  EXPORT_LETTER: 'letter:export',
  
  // Encryption operations
  ENCRYPT_LETTER: 'crypto:encrypt',
  DECRYPT_LETTER: 'crypto:decrypt',
  VERIFY_PASSPHRASE: 'crypto:verify',
  
  // File operations
  SAVE_ATTACHMENT: 'file:save-attachment',
  GET_ATTACHMENT: 'file:get-attachment',
  DELETE_ATTACHMENT: 'file:delete-attachment',
  
  // Settings operations
  GET_SETTINGS: 'settings:get',
  UPDATE_SETTINGS: 'settings:update',
  GET_THEME: 'settings:get-theme',
  SET_THEME: 'settings:set-theme',
  
  // Backup operations
  CREATE_BACKUP: 'backup:create',
  RESTORE_BACKUP: 'backup:restore',
  
  // System operations
  SHOW_NOTIFICATION: 'system:notification',
  GET_VERSION: 'system:version',
  CHECK_UPDATE: 'system:check-update',
  
  // Schedule operations
  CHECK_DUE_LETTERS: 'schedule:check-due',
  
  // Dialog operations
  SHOW_SAVE_DIALOG: 'dialog:save',
  SHOW_OPEN_DIALOG: 'dialog:open',
  
  // Event channels
  OPEN_LETTER_EVENT: 'open-letter'
};

// Validate channel is in whitelist
function isAllowedChannel(channel: string): boolean {
  return Object.values(ALLOWED_CHANNELS).includes(channel);
}

// Secure API exposed to renderer
const api = {
  // Letter operations
  letter: {
    create: async (letter: Omit<Letter, 'id' | 'created_at' | 'status'>) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.CREATE_LETTER, letter);
    },
    getAll: async (filter?: LetterFilter) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.GET_LETTERS, filter);
    },
    getOne: async (id: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.GET_LETTER, id);
    },
    update: async (id: string, updates: Partial<Letter>) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.UPDATE_LETTER, id, updates);
    },
    delete: async (id: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.DELETE_LETTER, id);
    },
    open: async (id: string, passphrase?: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.OPEN_LETTER, id, passphrase);
    },
    export: async (id: string, format: 'pdf' | 'json') => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.EXPORT_LETTER, id, format);
    }
  },

  // Encryption operations
  crypto: {
    encrypt: async (data: string, passphrase: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.ENCRYPT_LETTER, data, passphrase);
    },
    decrypt: async (encryptedData: string, passphrase: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.DECRYPT_LETTER, encryptedData, passphrase);
    },
    verifyPassphrase: async (encryptedData: string, passphrase: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.VERIFY_PASSPHRASE, encryptedData, passphrase);
    }
  },

  // File operations
  file: {
    saveAttachment: async (letterId: string, file: ArrayBuffer, fileName: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.SAVE_ATTACHMENT, letterId, file, fileName);
    },
    getAttachment: async (letterId: string, attachmentId: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.GET_ATTACHMENT, letterId, attachmentId);
    },
    deleteAttachment: async (letterId: string, attachmentId: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.DELETE_ATTACHMENT, letterId, attachmentId);
    }
  },

  // Settings operations
  settings: {
    get: async () => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.GET_SETTINGS);
    },
    update: async (settings: any) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.UPDATE_SETTINGS, settings);
    },
    getTheme: async () => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.GET_THEME);
    },
    setTheme: async (theme: Theme) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.SET_THEME, theme);
    }
  },

  // Backup operations
  backup: {
    create: async () => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.CREATE_BACKUP);
    },
    restore: async (backupPath: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.RESTORE_BACKUP, backupPath);
    }
  },

  // System operations
  system: {
    showNotification: async (title: string, body: string) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.SHOW_NOTIFICATION, title, body);
    },
    getVersion: async () => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.GET_VERSION);
    },
    checkUpdate: async () => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.CHECK_UPDATE);
    }
  },

  // Schedule operations
  schedule: {
    checkDueLetters: async () => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.CHECK_DUE_LETTERS);
    }
  },

  // Dialog operations
  dialog: {
    showSave: async (options: any) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.SHOW_SAVE_DIALOG, options);
    },
    showOpen: async (options: any) => {
      return ipcRenderer.invoke(ALLOWED_CHANNELS.SHOW_OPEN_DIALOG, options);
    }
  },

  // Event listeners with channel validation
  on: (channel: string, callback: (...args: any[]) => void) => {
    if (!isAllowedChannel(channel)) {
      throw new Error(`Unauthorized channel: ${channel}`);
    }
    const subscription = (_event: Electron.IpcRendererEvent, ...args: any[]) => callback(...args);
    ipcRenderer.on(channel, subscription);
    return () => {
      ipcRenderer.removeListener(channel, subscription);
    };
  },

  off: (channel: string, callback: (...args: any[]) => void) => {
    if (!isAllowedChannel(channel)) {
      throw new Error(`Unauthorized channel: ${channel}`);
    }
    ipcRenderer.removeListener(channel, callback);
  }
};

// Expose protected API to renderer
contextBridge.exposeInMainWorld('electronAPI', api);

// Type declaration for TypeScript
export type ElectronAPI = typeof api;
