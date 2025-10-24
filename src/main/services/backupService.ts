import { getDatabase } from '../database/init';
import { BackupData } from '../../shared/types/letter';
import { EncryptionService } from '../security/encryption';
import fs from 'fs-extra';
import path from 'path';
import { app, dialog } from 'electron';
import { v4 as uuidv4 } from 'uuid';
import archiver from 'archiver';
import extract from 'extract-zip';
import dayjs from 'dayjs';

export class BackupService {
  private db = getDatabase();
  private backupPath: string;

  constructor() {
    this.backupPath = path.join(app.getPath('userData'), 'DearMe', 'backups');
    fs.ensureDirSync(this.backupPath);
  }

  async createBackup(isAutoBackup: boolean = false): Promise<string> {
    try {
      // Create backup data structure
      const backupData: BackupData = {
        version: app.getVersion(),
        created_at: new Date().toISOString(),
        letters: this.getAllLetters(),
        attachments: this.getAllAttachments(),
        settings: this.getSettings(),
        themes: this.getThemes()
      };

      // Generate backup filename
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const backupId = uuidv4().slice(0, 8);
      const fileName = `DearMe_Backup_${timestamp}_${backupId}.zip`;
      const backupFilePath = path.join(this.backupPath, fileName);

      // Create zip archive
      const output = fs.createWriteStream(backupFilePath);
      const archive = archiver('zip', {
        zlib: { level: 9 } // Maximum compression
      });

      return new Promise((resolve, reject) => {
        output.on('close', () => {
          // Record backup in database
          this.recordBackup(backupFilePath, archive.pointer(), backupData.letters.length, isAutoBackup);
          resolve(backupFilePath);
        });

        archive.on('error', reject);
        archive.pipe(output);

        // Add backup metadata
        archive.append(JSON.stringify(backupData, null, 2), { name: 'backup.json' });

        // Add database file
        const dbPath = path.join(app.getPath('userData'), 'DearMe', 'letters.db');
        archive.file(dbPath, { name: 'database/letters.db' });

        // Add assets folder
        const assetsPath = path.join(app.getPath('userData'), 'DearMe', 'assets');
        if (fs.existsSync(assetsPath)) {
          archive.directory(assetsPath, 'assets');
        }

        archive.finalize();
      });
    } catch (error) {
      console.error('Backup creation failed:', error);
      throw new Error('Failed to create backup');
    }
  }

  async restoreBackup(backupFilePath: string, passphrase?: string): Promise<void> {
    try {
      // Create temporary extraction directory
      const tempDir = path.join(this.backupPath, 'temp_' + uuidv4());
      await fs.ensureDir(tempDir);

      try {
        // Extract backup
        await extract(backupFilePath, { dir: tempDir });

        // Read backup metadata
        const metadataPath = path.join(tempDir, 'backup.json');
        const backupData: BackupData = await fs.readJson(metadataPath);

        // Validate backup version compatibility
        if (!this.isVersionCompatible(backupData.version)) {
          throw new Error(`Backup version ${backupData.version} is not compatible with current version ${app.getVersion()}`);
        }

        // Create backup of current data before restoring
        await this.createBackup(true);

        // Stop database connection
        this.db.close();

        // Restore database
        const dbBackupPath = path.join(tempDir, 'database', 'letters.db');
        const dbPath = path.join(app.getPath('userData'), 'DearMe', 'letters.db');
        await fs.copy(dbBackupPath, dbPath, { overwrite: true });

        // Restore assets
        const assetsBackupPath = path.join(tempDir, 'assets');
        const assetsPath = path.join(app.getPath('userData'), 'DearMe', 'assets');
        if (await fs.pathExists(assetsBackupPath)) {
          await fs.copy(assetsBackupPath, assetsPath, { overwrite: true });
        }

        // Record restoration
        this.recordRestoration(backupFilePath);

        // Restart the application to reload database
        app.relaunch();
        app.exit(0);
      } finally {
        // Clean up temp directory
        await fs.remove(tempDir);
      }
    } catch (error) {
      console.error('Backup restoration failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      throw new Error('Failed to restore backup: ' + errorMessage);
    }
  }

  async exportBackup(): Promise<string> {
    // Let user choose location
    const result = await dialog.showSaveDialog({
      title: 'Export Backup',
      defaultPath: `DearMe_Export_${dayjs().format('YYYYMMDD')}.zip`,
      filters: [
        { name: 'Backup Files', extensions: ['zip'] }
      ]
    });

    if (result.canceled || !result.filePath) {
      throw new Error('Export cancelled');
    }

    // Create backup
    const backupPath = await this.createBackup();

    // Copy to user's chosen location
    await fs.copy(backupPath, result.filePath);

    return result.filePath;
  }

  async importBackup(): Promise<void> {
    // Let user choose file
    const result = await dialog.showOpenDialog({
      title: 'Import Backup',
      filters: [
        { name: 'Backup Files', extensions: ['zip'] }
      ],
      properties: ['openFile']
    });

    if (result.canceled || result.filePaths.length === 0) {
      throw new Error('Import cancelled');
    }

    await this.restoreBackup(result.filePaths[0]);
  }

  getBackupHistory(): any[] {
    const stmt = this.db.prepare(`
      SELECT * FROM backup_history 
      ORDER BY created_at DESC 
      LIMIT 50
    `);
    return stmt.all() as any[];
  }

  async deleteOldBackups(daysToKeep: number = 30): Promise<number> {
    const cutoffDate = dayjs().subtract(daysToKeep, 'days').toISOString();
    
    // Get old backups from database
    const stmt = this.db.prepare(`
      SELECT * FROM backup_history 
      WHERE created_at < ? AND is_auto_backup = 1
    `);
    const oldBackups = stmt.all(cutoffDate) as any[];

    let deletedCount = 0;
    for (const backup of oldBackups) {
      try {
        await fs.unlink(backup.backup_path);
        deletedCount++;
        
        // Remove from database
        this.db.prepare('DELETE FROM backup_history WHERE id = ?').run(backup.id);
      } catch (error) {
        console.error(`Failed to delete old backup: ${backup.backup_path}`, error);
      }
    }

    return deletedCount;
  }

  async scheduleAutoBackup(): Promise<void> {
    const settings = this.getSettings();
    
    if (!settings.auto_backup) {
      return;
    }

    let interval: number;
    switch (settings.backup_frequency) {
      case 'daily':
        interval = 24 * 60 * 60 * 1000; // 24 hours
        break;
      case 'weekly':
        interval = 7 * 24 * 60 * 60 * 1000; // 7 days
        break;
      case 'monthly':
        interval = 30 * 24 * 60 * 60 * 1000; // 30 days
        break;
      default:
        interval = 7 * 24 * 60 * 60 * 1000; // Default to weekly
    }

    setInterval(async () => {
      try {
        await this.createBackup(true);
        await this.deleteOldBackups();
        console.log('Auto-backup completed successfully');
      } catch (error) {
        console.error('Auto-backup failed:', error);
      }
    }, interval);
  }

  private getAllLetters(): any[] {
    const stmt = this.db.prepare(`
      SELECT l.*, GROUP_CONCAT(t.name) as tags
      FROM letters l
      LEFT JOIN letter_tags lt ON l.id = lt.letter_id
      LEFT JOIN tags t ON lt.tag_id = t.id
      GROUP BY l.id
    `);
    
    const letters = stmt.all() as any[];
    return letters.map(letter => ({
      ...letter,
      tags: letter.tags ? letter.tags.split(',') : []
    }));
  }

  private getAllAttachments(): any[] {
    const stmt = this.db.prepare('SELECT * FROM attachments');
    return stmt.all() as any[];
  }

  private getSettings(): any {
    const stmt = this.db.prepare('SELECT * FROM settings');
    const rows = stmt.all() as any[];
    
    const settings: any = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    
    return settings;
  }

  private getThemes(): any[] {
    const stmt = this.db.prepare('SELECT * FROM themes');
    return stmt.all() as any[];
  }

  private recordBackup(filePath: string, size: number, letterCount: number, isAutoBackup: boolean): void {
    const stmt = this.db.prepare(`
      INSERT INTO backup_history (
        id, backup_path, backup_size, letter_count, is_auto_backup
      ) VALUES (?, ?, ?, ?, ?)
    `);
    
    stmt.run(uuidv4(), filePath, size, letterCount, isAutoBackup ? 1 : 0);
  }

  private recordRestoration(backupPath: string): void {
    const stmt = this.db.prepare(`
      UPDATE backup_history 
      SET restored_at = CURRENT_TIMESTAMP 
      WHERE backup_path = ?
    `);
    
    stmt.run(backupPath);
  }

  private isVersionCompatible(backupVersion: string): boolean {
    const current = app.getVersion().split('.').map(Number);
    const backup = backupVersion.split('.').map(Number);
    
    // Major version must match
    if (current[0] !== backup[0]) {
      return false;
    }
    
    // Minor version of backup should not be newer
    if (backup[1] > current[1]) {
      return false;
    }
    
    return true;
  }

  async verifyBackup(backupPath: string): Promise<{ valid: boolean; error?: string }> {
    try {
      const tempDir = path.join(this.backupPath, 'verify_' + uuidv4());
      await fs.ensureDir(tempDir);

      try {
        // Extract backup
        await extract(backupPath, { dir: tempDir });

        // Check for required files
        const requiredFiles = ['backup.json', 'database/letters.db'];
        for (const file of requiredFiles) {
          const filePath = path.join(tempDir, file);
          if (!await fs.pathExists(filePath)) {
            return { valid: false, error: `Missing required file: ${file}` };
          }
        }

        // Validate backup.json structure
        const metadataPath = path.join(tempDir, 'backup.json');
        const backupData: BackupData = await fs.readJson(metadataPath);
        
        if (!backupData.version || !backupData.created_at || !backupData.letters) {
          return { valid: false, error: 'Invalid backup metadata structure' };
        }

        return { valid: true };
      } finally {
        await fs.remove(tempDir);
      }
    } catch (error: any) {
      return { valid: false, error: error.message };
    }
  }
}
