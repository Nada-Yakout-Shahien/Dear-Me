import { getDatabase } from '../database/init';
import { EncryptionService } from '../security/encryption';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs-extra';
import path from 'path';
import { app } from 'electron';
import crypto from 'crypto';

export class AttachmentService {
  private db = getDatabase();
  private assetsPath: string;

  constructor() {
    this.assetsPath = path.join(app.getPath('userData'), 'DearMe', 'assets');
    fs.ensureDirSync(this.assetsPath);
  }

  async saveAttachment(
    letterId: string,
    fileBuffer: Buffer,
    fileName: string,
    encrypt: boolean = false,
    passphrase?: string
  ): Promise<any> {
    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (fileBuffer.length > maxSize) {
      throw new Error('File size exceeds 10MB limit');
    }

    // Validate file type (images only for now)
    const allowedTypes = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
    const ext = path.extname(fileName).toLowerCase();
    if (!allowedTypes.includes(ext)) {
      throw new Error(`File type ${ext} not allowed. Only image files are supported.`);
    }

    const attachmentId = uuidv4();
    const letterDir = path.join(this.assetsPath, letterId);
    await fs.ensureDir(letterDir);

    // Generate unique filename with hash to prevent collisions
    const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex').slice(0, 8);
    const uniqueFileName = `${attachmentId}_${fileHash}${ext}`;
    const filePath = path.join(letterDir, uniqueFileName);

    let encryptionIv = null;
    let finalBuffer = fileBuffer;

    // Encrypt if requested
    if (encrypt && passphrase) {
      const encryptionResult = await EncryptionService.encrypt(
        fileBuffer.toString('base64'),
        passphrase
      );
      
      finalBuffer = Buffer.from(JSON.stringify(encryptionResult));
      encryptionIv = encryptionResult.iv;
    }

    // Save file with secure permissions
    await fs.writeFile(filePath, finalBuffer, { mode: 0o600 });

    // Get MIME type
    const mimeType = this.getMimeType(ext);

    // Save to database
    const stmt = this.db.prepare(`
      INSERT INTO attachments (
        id, letter_id, file_name, file_path, file_size, 
        mime_type, is_encrypted, encryption_iv
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      attachmentId,
      letterId,
      fileName,
      filePath,
      fileBuffer.length,
      mimeType,
      encrypt ? 1 : 0,
      encryptionIv
    );

    return {
      id: attachmentId,
      letter_id: letterId,
      file_name: fileName,
      file_size: fileBuffer.length,
      mime_type: mimeType,
      is_encrypted: encrypt
    };
  }

  async getAttachment(letterId: string, attachmentId: string, passphrase?: string): Promise<any> {
    const stmt = this.db.prepare(`
      SELECT * FROM attachments 
      WHERE id = ? AND letter_id = ?
    `);

    const attachment = stmt.get(attachmentId, letterId) as any;
    
    if (!attachment) {
      throw new Error('Attachment not found');
    }

    // Read file
    let fileData = await fs.readFile(attachment.file_path);

    // Decrypt if encrypted
    if (attachment.is_encrypted) {
      if (!passphrase) {
        throw new Error('Passphrase required for encrypted attachment');
      }

      try {
        const encryptionData = JSON.parse(fileData.toString());
        const decrypted = await EncryptionService.decrypt(encryptionData, passphrase);
        fileData = Buffer.from(decrypted, 'base64');
      } catch (error) {
        throw new Error('Failed to decrypt attachment');
      }
    }

    return {
      ...attachment,
      data: fileData,
      is_encrypted: !!attachment.is_encrypted
    };
  }

  async deleteAttachment(letterId: string, attachmentId: string): Promise<void> {
    const stmt = this.db.prepare(`
      SELECT file_path FROM attachments 
      WHERE id = ? AND letter_id = ?
    `);

    const attachment = stmt.get(attachmentId, letterId) as any;
    
    if (attachment) {
      // Securely delete file
      await this.secureDeleteFile(attachment.file_path);

      // Remove from database
      const deleteStmt = this.db.prepare(`
        DELETE FROM attachments 
        WHERE id = ? AND letter_id = ?
      `);
      deleteStmt.run(attachmentId, letterId);
    }
  }

  async getAttachmentsByLetter(letterId: string): Promise<any[]> {
    const stmt = this.db.prepare('SELECT * FROM attachments WHERE letter_id = ?');
    const attachments = stmt.all(letterId) as any[];
    
    return attachments.map(att => ({
      ...att,
      is_encrypted: !!att.is_encrypted
    }));
  }

  async getThumbnail(attachmentId: string): Promise<Buffer | null> {
    // For future implementation: generate thumbnails for images
    // This would use a library like sharp to create small preview images
    return null;
  }

  private getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.bmp': 'image/bmp',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml'
    };

    return mimeTypes[extension.toLowerCase()] || 'application/octet-stream';
  }

  private async secureDeleteFile(filePath: string): Promise<void> {
    try {
      // Check if file exists
      if (!await fs.pathExists(filePath)) {
        return;
      }

      const stats = await fs.stat(filePath);
      const fileSize = stats.size;

      // Overwrite with random data 3 times
      for (let i = 0; i < 3; i++) {
        const randomData = crypto.randomBytes(fileSize);
        await fs.writeFile(filePath, randomData);
      }

      // Delete the file
      await fs.unlink(filePath);

      // Try to clean up empty directories
      const dir = path.dirname(filePath);
      const files = await fs.readdir(dir);
      if (files.length === 0) {
        await fs.rmdir(dir);
      }
    } catch (error) {
      console.error('Secure delete failed:', error);
      // Fallback to regular delete
      try {
        await fs.unlink(filePath);
      } catch {
        // File might not exist
      }
    }
  }

  // Cleanup orphaned attachments
  async cleanupOrphans(): Promise<number> {
    // Find attachments without corresponding letters
    const orphans = this.db.prepare(`
      SELECT a.* FROM attachments a
      LEFT JOIN letters l ON a.letter_id = l.id
      WHERE l.id IS NULL
    `).all() as any[];

    for (const orphan of orphans) {
      await this.secureDeleteFile(orphan.file_path);
      this.db.prepare('DELETE FROM attachments WHERE id = ?').run(orphan.id);
    }

    return orphans.length;
  }

  // Get storage statistics
  async getStorageStats(): Promise<any> {
    const stmt = this.db.prepare('SELECT COUNT(*) as count, SUM(file_size) as total_size FROM attachments');
    const stats = stmt.get() as any;

    const letterDirs = await fs.readdir(this.assetsPath);
    let actualSize = 0;

    for (const dir of letterDirs) {
      const dirPath = path.join(this.assetsPath, dir);
      const files = await fs.readdir(dirPath);
      
      for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stat = await fs.stat(filePath);
        actualSize += stat.size;
      }
    }

    return {
      attachment_count: stats.count || 0,
      total_size_db: stats.total_size || 0,
      total_size_disk: actualSize,
      assets_path: this.assetsPath
    };
  }
}
