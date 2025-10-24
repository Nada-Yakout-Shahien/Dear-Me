import { autoUpdater } from 'electron-updater';
import { app, dialog, BrowserWindow } from 'electron';
import log from 'electron-log';

export function setupAutoUpdater(): void {
  // Configure logging
  log.transports.file.level = 'info';
  autoUpdater.logger = log;
  
  // Configure update server
  autoUpdater.setFeedURL({
    provider: 'github',
    owner: 'dearme',
    repo: 'dear-me-app'
  });

  // Disable auto download - we'll prompt the user first
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  // Check for updates on startup
  autoUpdater.checkForUpdatesAndNotify();

  // Check for updates every 4 hours
  setInterval(() => {
    autoUpdater.checkForUpdatesAndNotify();
  }, 4 * 60 * 60 * 1000);

  // Update event handlers
  autoUpdater.on('checking-for-update', () => {
    log.info('Checking for updates...');
  });

  autoUpdater.on('update-available', (info) => {
    log.info('Update available:', info.version);
    
    dialog.showMessageBox(BrowserWindow.getFocusedWindow()!, {
      type: 'info',
      title: 'Update Available',
      message: `A new version (${info.version}) of Dear Me is available!`,
      detail: 'Would you like to download and install it now?',
      buttons: ['Download', 'Later'],
      defaultId: 0,
      cancelId: 1
    }).then((result) => {
      if (result.response === 0) {
        autoUpdater.downloadUpdate();
      }
    });
  });

  autoUpdater.on('update-not-available', () => {
    log.info('Update not available');
  });

  autoUpdater.on('error', (err) => {
    log.error('Error in auto-updater:', err);
  });

  autoUpdater.on('download-progress', (progressObj) => {
    let logMessage = 'Download speed: ' + progressObj.bytesPerSecond;
    logMessage = logMessage + ' - Downloaded ' + progressObj.percent + '%';
    logMessage = logMessage + ' (' + progressObj.transferred + '/' + progressObj.total + ')';
    log.info(logMessage);

    // Send progress to renderer
    const windows = BrowserWindow.getAllWindows();
    if (windows.length > 0) {
      windows[0].webContents.send('update-download-progress', progressObj);
    }
  });

  autoUpdater.on('update-downloaded', (info) => {
    log.info('Update downloaded');
    
    dialog.showMessageBox(BrowserWindow.getFocusedWindow()!, {
      type: 'info',
      title: 'Update Ready',
      message: 'Update downloaded',
      detail: 'The update has been downloaded. The application will restart to apply the update.',
      buttons: ['Restart Now', 'Later'],
      defaultId: 0,
      cancelId: 1
    }).then((result) => {
      if (result.response === 0) {
        autoUpdater.quitAndInstall();
      }
    });
  });
}

export async function checkForUpdates(): Promise<any> {
  try {
    return await autoUpdater.checkForUpdates();
  } catch (error) {
    log.error('Failed to check for updates:', error);
    return null;
  }
}

export function getUpdateConfig(): any {
  return {
    currentVersion: app.getVersion(),
    autoDownload: autoUpdater.autoDownload,
    autoInstallOnAppQuit: autoUpdater.autoInstallOnAppQuit,
    allowPrerelease: autoUpdater.allowPrerelease,
    allowDowngrade: autoUpdater.allowDowngrade
  };
}

export function setUpdateConfig(config: any): void {
  if (config.autoDownload !== undefined) {
    autoUpdater.autoDownload = config.autoDownload;
  }
  if (config.autoInstallOnAppQuit !== undefined) {
    autoUpdater.autoInstallOnAppQuit = config.autoInstallOnAppQuit;
  }
  if (config.allowPrerelease !== undefined) {
    autoUpdater.allowPrerelease = config.allowPrerelease;
  }
  if (config.allowDowngrade !== undefined) {
    autoUpdater.allowDowngrade = config.allowDowngrade;
  }
}
