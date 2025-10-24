// Jest setup file
import '@testing-library/jest-dom';

// Mock electron
jest.mock('electron', () => ({
  app: {
    getPath: jest.fn(() => '/mock/path'),
    getVersion: jest.fn(() => '1.0.0'),
    quit: jest.fn(),
    relaunch: jest.fn(),
    exit: jest.fn(),
  },
  BrowserWindow: jest.fn(),
  ipcMain: {
    handle: jest.fn(),
    on: jest.fn(),
  },
  ipcRenderer: {
    invoke: jest.fn(),
    on: jest.fn(),
    send: jest.fn(),
  },
  contextBridge: {
    exposeInMainWorld: jest.fn(),
  },
  dialog: {
    showMessageBox: jest.fn(),
    showSaveDialog: jest.fn(),
    showOpenDialog: jest.fn(),
  },
  Notification: jest.fn(),
  shell: {
    openExternal: jest.fn(),
  },
  session: {
    defaultSession: {
      setPermissionRequestHandler: jest.fn(),
      clearStorageData: jest.fn(),
    },
  },
}));

// Mock keytar
jest.mock('keytar', () => ({
  setPassword: jest.fn(),
  getPassword: jest.fn(),
  deletePassword: jest.fn(),
}));

// Mock better-sqlite3
jest.mock('better-sqlite3', () => {
  return jest.fn().mockImplementation(() => ({
    prepare: jest.fn(() => ({
      run: jest.fn(),
      get: jest.fn(),
      all: jest.fn(() => []),
    })),
    exec: jest.fn(),
    pragma: jest.fn(),
    close: jest.fn(),
    transaction: jest.fn(fn => fn),
  }));
});

// Mock fs-extra
jest.mock('fs-extra', () => ({
  ensureDir: jest.fn(),
  ensureDirSync: jest.fn(),
  writeFile: jest.fn(),
  readFile: jest.fn(),
  unlink: jest.fn(),
  unlinkSync: jest.fn(),
  stat: jest.fn(),
  pathExists: jest.fn(),
  copy: jest.fn(),
  remove: jest.fn(),
  readJson: jest.fn(),
  writeJson: jest.fn(),
}));

// Global test utilities
global.mockElectronAPI = {
  letter: {
    create: jest.fn(),
    getAll: jest.fn(),
    getOne: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    open: jest.fn(),
    export: jest.fn(),
  },
  crypto: {
    encrypt: jest.fn(),
    decrypt: jest.fn(),
    verifyPassphrase: jest.fn(),
  },
  file: {
    saveAttachment: jest.fn(),
    getAttachment: jest.fn(),
    deleteAttachment: jest.fn(),
  },
  settings: {
    get: jest.fn(),
    update: jest.fn(),
    getTheme: jest.fn(),
    setTheme: jest.fn(),
  },
  backup: {
    create: jest.fn(),
    restore: jest.fn(),
  },
  system: {
    showNotification: jest.fn(),
    getVersion: jest.fn(),
    checkUpdate: jest.fn(),
  },
  schedule: {
    checkDueLetters: jest.fn(),
  },
  dialog: {
    showSave: jest.fn(),
    showOpen: jest.fn(),
  },
  on: jest.fn(),
  off: jest.fn(),
};

// Add to window object for React components
(global as any).window = {
  electronAPI: global.mockElectronAPI,
};

// Mock console methods for cleaner test output
global.console = {
  ...console,
  error: jest.fn(),
  warn: jest.fn(),
  log: jest.fn(),
};
