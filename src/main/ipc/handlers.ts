import { ipcMain, IpcMainInvokeEvent, BrowserWindow, dialog, Notification } from 'electron';
import { getDatabase } from '../database/init';
import { LetterService } from '../services/letterService';
import { EncryptionService } from '../security/encryption';
import { BackupService } from '../services/backupService';
import { SettingsService } from '../services/settingsService';
import { AttachmentService } from '../services/attachmentService';
import { Letter, LetterFilter, Theme, APIResponse } from '../../shared/types/letter';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { app } from 'electron';

// Request validation middleware
function validateRequest<T extends any[]>(handler: (event: IpcMainInvokeEvent, ...args: T) => Promise<any>) {
  return async (event: IpcMainInvokeEvent, ...args: T) => {
    try {
      // Validate that request comes from our app
      if (!event.sender || event.sender.getURL().indexOf('localhost:3002') === -1 && event.sender.getURL().indexOf('file://') === -1) {
        throw new Error('Unauthorized request source');
      }
      
      // Sanitize input arguments
      const sanitizedArgs = args.map(arg => {
        if (typeof arg === 'string') {
          // Basic XSS prevention
          return arg.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        }
        return arg;
      });
      
      return await handler(event, ...sanitizedArgs as T);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      console.error('IPC Handler Error:', errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    }
  };
}

export function setupIpcHandlers(mainWindow: BrowserWindow) {
  const letterService = new LetterService();
  const backupService = new BackupService();
  const settingsService = new SettingsService();
  const attachmentService = new AttachmentService();

  // Letter operations
  ipcMain.handle('letter:create', validateRequest(async (event, letterData: Omit<Letter, 'id' | 'created_at' | 'status'>) => {
    try {
      const letter: Letter = {
        ...letterData,
        id: uuidv4(),
        created_at: new Date().toISOString(),
        status: 'scheduled'
      };

      // Encrypt if requested
      if (letter.is_encrypted && letterData.content) {
        const passphrase = await dialog.showMessageBox(mainWindow, {
          type: 'question',
          buttons: ['Cancel', 'Continue'],
          defaultId: 1,
          title: 'Set Encryption Passphrase',
          message: 'Please remember your passphrase. It cannot be recovered if lost.',
          detail: 'Enter a strong passphrase to encrypt this letter.'
        });

        if (passphrase.response === 0) {
          return { success: false, error: 'Encryption cancelled' };
        }

        // In production, get passphrase from secure input dialog
        const encryptionResult = await EncryptionService.encrypt(
          letter.content,
          'user-passphrase' // This should come from a secure input
        );

        letter.encrypted_content = JSON.stringify(encryptionResult);
        letter.content = ''; // Clear plaintext
      }

      const result = letterService.create(letter);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('letter:get-all', validateRequest(async (event, filter?: LetterFilter) => {
    try {
      const letters = letterService.getAll(filter);
      return { success: true, data: letters };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('letter:get-one', validateRequest(async (event, id: string) => {
    try {
      const letter = letterService.getById(id);
      return { success: true, data: letter };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('letter:update', validateRequest(async (event, id: string, updates: Partial<Letter>) => {
    try {
      const result = letterService.update(id, updates);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('letter:delete', validateRequest(async (event, id: string) => {
    try {
      letterService.delete(id);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('letter:open', validateRequest(async (event, id: string, passphrase?: string) => {
    try {
      const letter = letterService.getById(id);
      
      if (!letter) {
        return { success: false, error: 'Letter not found' };
      }

      // Check if letter is ready to open
      const now = new Date();
      const deliveryDate = new Date(letter.delivery_date);
      
      if (now < deliveryDate) {
        return { success: false, error: 'Letter is not ready to be opened yet' };
      }

      // Decrypt if encrypted
      if (letter.is_encrypted && letter.encrypted_content) {
        if (!passphrase) {
          return { success: false, error: 'Passphrase required for encrypted letter' };
        }

        try {
          const encryptionData = JSON.parse(letter.encrypted_content);
          const decrypted = await EncryptionService.decrypt(encryptionData, passphrase, id);
          letter.content = decrypted;
        } catch (error) {
          return { success: false, error: 'Failed to decrypt letter. Invalid passphrase.' };
        }
      }

      // Update opened status
      letterService.update(id, {
        status: 'opened',
        opened_at: new Date().toISOString()
      });

      return { success: true, data: letter };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('letter:export', validateRequest(async (event, id: string, format: 'pdf' | 'json') => {
    try {
      const result = await letterService.export(id, format);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  // Encryption operations
  ipcMain.handle('crypto:encrypt', validateRequest(async (event, data: string, passphrase: string) => {
    try {
      const encrypted = await EncryptionService.encrypt(data, passphrase);
      return { success: true, data: encrypted };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('crypto:decrypt', validateRequest(async (event, encryptedData: string, passphrase: string) => {
    try {
      const encryptionResult = JSON.parse(encryptedData);
      const decrypted = await EncryptionService.decrypt(encryptionResult, passphrase);
      return { success: true, data: decrypted };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('crypto:verify', validateRequest(async (event, encryptedData: string, passphrase: string) => {
    try {
      const encryptionResult = JSON.parse(encryptedData);
      const valid = await EncryptionService.verifyPassphrase(encryptionResult, passphrase);
      return { success: true, data: valid };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  // File operations
  ipcMain.handle('file:save-attachment', validateRequest(async (event, letterId: string, fileBuffer: ArrayBuffer, fileName: string) => {
    try {
      const result = await attachmentService.saveAttachment(letterId, Buffer.from(fileBuffer), fileName);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('file:get-attachment', validateRequest(async (event, letterId: string, attachmentId: string) => {
    try {
      const attachment = await attachmentService.getAttachment(letterId, attachmentId);
      return { success: true, data: attachment };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('file:delete-attachment', validateRequest(async (event, letterId: string, attachmentId: string) => {
    try {
      await attachmentService.deleteAttachment(letterId, attachmentId);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  // Settings operations
  ipcMain.handle('settings:get', validateRequest(async (event) => {
    try {
      const settings = settingsService.getAll();
      return { success: true, data: settings };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('settings:update', validateRequest(async (event, settings: any) => {
    try {
      settingsService.update(settings);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('settings:get-theme', validateRequest(async (event) => {
    try {
      const theme = settingsService.getTheme();
      return { success: true, data: theme };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('settings:set-theme', validateRequest(async (event, theme: Theme) => {
    try {
      settingsService.setTheme(theme);
      mainWindow.webContents.send('theme-changed', theme);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  // Backup operations
  ipcMain.handle('backup:create', validateRequest(async (event) => {
    try {
      const result = await backupService.createBackup();
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('backup:restore', validateRequest(async (event, backupPath: string) => {
    try {
      await backupService.restoreBackup(backupPath);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  // System operations
  ipcMain.handle('system:notification', validateRequest(async (event, title: string, body: string) => {
    try {
      if (Notification.isSupported()) {
        new Notification({ title, body }).show();
      }
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('system:version', validateRequest(async (event) => {
    return { success: true, data: app.getVersion() };
  }));

  ipcMain.handle('system:check-update', validateRequest(async (event) => {
    // Auto-updater logic would go here
    return { success: true, data: { available: false } };
  }));

  // Schedule operations
  ipcMain.handle('schedule:check-due', validateRequest(async (event) => {
    try {
      const dueLetters = letterService.checkDueLetters();
      
      // Send notifications for due letters
      for (const letter of dueLetters) {
        if (Notification.isSupported()) {
          new Notification({
            title: 'Letter Ready to Open!',
            body: `Your letter "${letter.title}" is now ready to be opened.`
          }).show();
        }
        
        // Update letter status
        letterService.update(letter.id, { status: 'ready' });
      }
      
      return { success: true, data: dueLetters };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  // Dialog operations
  ipcMain.handle('dialog:save', validateRequest(async (event, options: any) => {
    try {
      const result = await dialog.showSaveDialog(mainWindow, options);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));

  ipcMain.handle('dialog:open', validateRequest(async (event, options: any) => {
    try {
      const result = await dialog.showOpenDialog(mainWindow, options);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }));
}

// Install uuid package handler
ipcMain.handle('install:uuid', async () => {
  const { exec } = require('child_process');
  return new Promise((resolve, reject) => {
    exec('npm install uuid @types/uuid', (error: any, stdout: string, stderr: string) => {
      if (error) {
        reject(error);
      } else {
        resolve({ stdout, stderr });
      }
    });
  });
});
