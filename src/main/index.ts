import { app, BrowserWindow, shell, protocol, session, Event, WebContents, Certificate } from 'electron';
import * as path from 'path';
import { initializeDatabase } from './database/init';
import { setupIpcHandlers } from './ipc/handlers';
import { setupSecurityHeaders } from './security/headers';
import { setupAutoUpdater } from './utils/updater';
import { scheduleLetterCheck } from './utils/scheduler';

const isDevelopment = process.env.NODE_ENV !== 'production';

let mainWindow: BrowserWindow | null = null;

// Security: Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

// Security hardening
app.commandLine.appendSwitch('disable-features', 'OutOfBlinkCors');
app.commandLine.appendSwitch('disable-site-isolation-trials');

// Protocol security
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'dearme',
    privileges: {
      secure: true,
      standard: true,
      supportFetchAPI: true,
      corsEnabled: false
    }
  }
]);

async function createWindow() {
  // Create browser window with security settings
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Dear Me',
    icon: process.platform === 'win32' 
      ? path.join(__dirname, '../../assets/icon.ico')
      : process.platform === 'darwin'
      ? path.join(__dirname, '../../assets/icon.icns')
      : path.join(__dirname, '../../assets/icon.png'),
    webPreferences: {
      // Security critical settings
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      preload: path.join(__dirname, 'preload.js'),
      // Disable features
      experimentalFeatures: false,
      enableBlinkFeatures: '',
      disableBlinkFeatures: 'Auxclick',
    },
    show: false,
    backgroundColor: '#FEFCFF', // Soft white from new design system
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    frame: process.platform !== 'darwin'
  });

  // Security: Set up CSP and other headers
  setupSecurityHeaders(mainWindow);

  // Setup IPC handlers with validation
  setupIpcHandlers(mainWindow);

  // Prevent new window creation
  mainWindow.webContents.setWindowOpenHandler(({ url }: { url: string }) => {
    // Only allow opening external links in default browser
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Security: Prevent navigation to external URLs
  mainWindow.webContents.on('will-navigate', (event: Event, url: string) => {
    const parsedUrl = new URL(url);
    if (!isDevelopment && parsedUrl.protocol !== 'file:' && parsedUrl.protocol !== 'dearme:') {
      event.preventDefault();
    }
  });

  // Remove menu bar in production
  if (!isDevelopment) {
    mainWindow.removeMenu();
  }

  // Load the app
  if (isDevelopment) {
    // In development, load from Vite dev server
    const port = process.env.VITE_PORT || 3002;
    mainWindow.loadURL(`http://localhost:${port}`);
    // Don't open DevTools automatically, use F12 or Ctrl+Shift+I instead
    // mainWindow.webContents.openDevTools({ mode: 'right' });
  } else {
    // In production, load the built files
    mainWindow.loadFile(path.join(__dirname, '../../renderer/index.html'));
  }
  
  // Add keyboard shortcut for DevTools
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F12' || (input.control && input.shift && input.key === 'I')) {
      if (mainWindow?.webContents.isDevToolsOpened()) {
        mainWindow?.webContents.closeDevTools();
      } else {
        mainWindow?.webContents.openDevTools({ mode: 'right' });
      }
      event.preventDefault();
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Prevent webview tag
  mainWindow.webContents.on('will-attach-webview', (event: Event) => {
    event.preventDefault();
  });
}

// App event handlers
app.whenReady().then(async () => {
  // Security: Set up secure session
  session.defaultSession.setPermissionRequestHandler((webContents: WebContents, permission: string, callback: (granted: boolean) => void) => {
    // Deny all permission requests by default
    callback(false);
  });

  // Initialize database
  await initializeDatabase();

  // Create window
  await createWindow();

  // Set up auto-updater
  if (!isDevelopment) {
    setupAutoUpdater();
  }

  // Start letter scheduler
  scheduleLetterCheck();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Security: Clear sensitive data on quit
app.on('before-quit', () => {
  // Clear any sensitive session data
  session.defaultSession.clearStorageData();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Security: Prevent certificate errors in production
app.on('certificate-error', (event: Event, webContents: WebContents, url: string, error: string, certificate: Certificate, callback: (isTrusted: boolean) => void) => {
  if (isDevelopment) {
    // In development, ignore certificate errors
    event.preventDefault();
    callback(true);
  } else {
    // In production, use default certificate verification
    callback(false);
  }
});

// Handle protocol for deep linking
app.on('open-url', (event: Event, url: string) => {
  event.preventDefault();
  // Handle dearme:// protocol
  if (url.startsWith('dearme://')) {
    // Parse and handle the deep link
    if (mainWindow) {
      mainWindow.webContents.send('deep-link', url);
    }
  }
});

// Prevent GPU process from crashing
app.disableHardwareAcceleration();

module.exports = { mainWindow };
